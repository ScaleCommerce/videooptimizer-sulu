<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\Tests\Unit;

use PHPUnit\Framework\TestCase;
use Prophecy\Argument;
use Prophecy\PhpUnit\ProphecyTrait;
use Psr\Log\LoggerInterface;
use Scale\VideoOptimizerBundle\Api\VideoOptimizerClient;
use Scale\VideoOptimizerBundle\Api\VideoOptimizerException;
use Scale\VideoOptimizerBundle\Command\IndexCommand;
use Scale\VideoOptimizerBundle\Service\OwnershipIndex;
use Scale\VideoOptimizerBundle\Service\SettingsManager;
use Symfony\Component\Cache\Adapter\ArrayAdapter;
use Symfony\Component\Console\Tester\CommandTester;

class OwnershipIndexTest extends TestCase
{
    use ProphecyTrait;

    private const LIB = '11111111-2222-4333-8444-555555555555';
    private const OTHER_LIB = '99999999-2222-4333-8444-555555555555';

    private int $now = 1_800_000_000;

    private function uuid(int $n): string
    {
        return sprintf('00000000-0000-4000-8000-%012d', $n);
    }

    /**
     * @param list<int> $numbers
     *
     * @return list<array<string, mixed>>
     */
    private function videos(array $numbers, string $status = 'ready', string $library = self::LIB): array
    {
        return array_map(fn (int $n): array => ['uuid' => $this->uuid($n), 'library_id' => $library, 'status' => $status], $numbers);
    }

    private function index(VideoOptimizerClient $client, ?ArrayAdapter $cache = null, int $interval = 15, ?LoggerInterface $logger = null, ?SettingsManager $settings = null): OwnershipIndex
    {
        return new OwnershipIndex($client, $cache ?? new ArrayAdapter(), $settings, $interval, $logger, fn (): int => $this->now);
    }

    /**
     * @param array<int, array{videos: list<array<string, mixed>>, next_cursor: ?string, has_more: bool}> $pages
     */
    private function clientWithPages(array $pages): VideoOptimizerClient
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $cursor = null;
        foreach ($pages as $i => $page) {
            $client->listVideosPage(null, $cursor, 100, null, 15.0)->willReturn($page)->shouldBeCalledTimes(1);
            $cursor = $page['next_cursor'];
        }

        return $client->reveal();
    }

    public function testBuildPagesThroughTheListAndAnswersLookupsWithoutAnotherCall(): void
    {
        $client = $this->clientWithPages([
            ['videos' => $this->videos([1, 2]), 'next_cursor' => 'c1', 'has_more' => true, 'valid' => true],
            ['videos' => array_merge($this->videos([3], 'processing'), $this->videos([4], 'ready', self::OTHER_LIB)), 'next_cursor' => null, 'has_more' => false, 'valid' => true],
        ]);
        $index = $this->index($client);

        $result = $index->build();

        self::assertTrue($result['ok']);
        self::assertTrue($result['complete']);
        self::assertSame(4, $result['count']);
        self::assertSame(2, $result['pages']);
        self::assertSame(['state' => 'found', 'library' => self::LIB, 'ready' => true], $index->lookup($this->uuid(1)));
        self::assertSame(['state' => 'found', 'library' => self::LIB, 'ready' => false], $index->lookup($this->uuid(3)));
        self::assertSame(['state' => 'found', 'library' => self::OTHER_LIB, 'ready' => true], $index->lookup(strtoupper($this->uuid(4))));
        self::assertSame('missing', $index->lookup($this->uuid(99))['state'] ?? null);
    }

    public function testATruncatedBuildConfirmsButNeverRulesOut(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        // Endless list: every page has more; the page budget cuts the build off.
        $client->listVideosPage(null, Argument::any(), 100, null, 15.0)->willReturn(['videos' => $this->videos([1]), 'next_cursor' => 'next', 'has_more' => true, 'valid' => true])->shouldBeCalledTimes(OwnershipIndex::MAX_PAGES);
        $logger = $this->prophesize(LoggerInterface::class);
        $logger->warning(Argument::containingString('cut off'), Argument::any())->shouldBeCalledTimes(1);
        $index = $this->index($client->reveal(), null, 15, $logger->reveal());

        $result = $index->build();

        self::assertTrue($result['ok']);
        self::assertFalse($result['complete']);
        self::assertSame('found', $index->lookup($this->uuid(1))['state'] ?? null);
        self::assertNull($index->lookup($this->uuid(2)), 'an unknown uuid of an incomplete snapshot falls back to the API');
    }

    public function testAFailedBuildKeepsThePreviousSnapshot(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->listVideosPage(null, null, 100, null, 15.0)->willReturn(['videos' => $this->videos([1]), 'next_cursor' => null, 'has_more' => false, 'valid' => true], null);
        $cache = new ArrayAdapter();
        $index = $this->index($client->reveal(), $cache);
        $index->build();
        $client->listVideosPage(null, null, 100, null, 15.0)->willThrow(new VideoOptimizerException('down', 503));

        $result = $index->build();

        self::assertFalse($result['ok']);
        self::assertSame('found', $index->lookup($this->uuid(1))['state'] ?? null);
    }

    public function testASnapshotOlderThanTwiceTheIntervalCountsAsMissing(): void
    {
        $client = $this->clientWithPages([['videos' => $this->videos([1]), 'next_cursor' => null, 'has_more' => false, 'valid' => true]]);
        $index = $this->index($client);
        $index->build();

        $this->now += 29 * 60;
        self::assertSame('found', $index->lookup($this->uuid(1))['state'] ?? null, 'still fresh just below 2 x 15 minutes');
        $this->now += 2 * 60;
        self::assertNull($index->lookup($this->uuid(1)), 'stale: fallback to the per-uuid lookup');
        self::assertFalse($index->status()['fresh']);
    }

    public function testNoSnapshotMeansFallback(): void
    {
        $index = $this->index($this->prophesize(VideoOptimizerClient::class)->reveal());

        self::assertNull($index->lookup($this->uuid(1)));
        self::assertFalse($index->status()['exists']);
    }

    public function testSnapshotsAreScopedByToken(): void
    {
        $cache = new ArrayAdapter();
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->listVideosPage(null, null, 100, null, 15.0)->willReturn(['videos' => $this->videos([1]), 'next_cursor' => null, 'has_more' => false, 'valid' => true]);
        $settings = $this->prophesize(SettingsManager::class);
        $settings->getApiToken()->willReturn('vp_one');
        $this->index($client->reveal(), $cache, 15, null, $settings->reveal())->build();

        $other = $this->prophesize(SettingsManager::class);
        $other->getApiToken()->willReturn('vp_two');

        self::assertNull($this->index($client->reveal(), $cache, 15, null, $other->reveal())->lookup($this->uuid(1)));
    }

    public function testOnlyOneBuildRunsAtATime(): void
    {
        $cache = new ArrayAdapter();
        $client = $this->prophesize(VideoOptimizerClient::class);
        $second = null;
        $index = $this->index($client->reveal(), $cache);
        $client->listVideosPage(null, null, 100, null, 15.0)->will(function () use ($index, &$second): array {
            $second = $index->build(); // a concurrent build while the first one runs

            return ['videos' => [], 'next_cursor' => null, 'has_more' => false, 'valid' => true];
        });

        $first = $index->build();

        self::assertTrue($first['ok']);
        self::assertNotNull($second);
        self::assertTrue($second['locked']);
        self::assertTrue($index->build()['ok'], 'the lock is released after the build');
    }

    public function testIncrementalUpdatesWithoutARebuild(): void
    {
        $client = $this->clientWithPages([['videos' => array_merge($this->videos([1, 2]), $this->videos([3], 'ready', self::OTHER_LIB)), 'next_cursor' => null, 'has_more' => false, 'valid' => true]]);
        $index = $this->index($client);
        $index->build();

        $index->upsert($this->uuid(5), self::LIB, true);
        $index->upsertFromVideo(['uuid' => $this->uuid(1), 'library_id' => self::LIB, 'status' => 'failed']);
        $index->remove($this->uuid(2));
        $index->removeLibrary(self::OTHER_LIB);

        self::assertSame('found', $index->lookup($this->uuid(5))['state'] ?? null);
        self::assertFalse($index->lookup($this->uuid(1))['ready'] ?? true);
        self::assertSame('missing', $index->lookup($this->uuid(2))['state'] ?? null);
        self::assertSame('missing', $index->lookup($this->uuid(3))['state'] ?? null);
    }

    public function testRefreshVideoFetchesOrRemovesOnA404(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->listVideosPage(null, null, 100, null, 15.0)->willReturn(['videos' => $this->videos([1]), 'next_cursor' => null, 'has_more' => false, 'valid' => true]);
        $client->getVideo($this->uuid(2))->willReturn(['library_id' => self::LIB, 'status' => 'ready']);
        $client->getVideo($this->uuid(1))->willThrow(new VideoOptimizerException('gone', 404));
        $index = $this->index($client->reveal());
        $index->build();

        $index->refreshVideo($this->uuid(2));
        $index->refreshVideo($this->uuid(1));

        self::assertTrue($index->lookup($this->uuid(2))['ready'] ?? false);
        self::assertSame('missing', $index->lookup($this->uuid(1))['state'] ?? null);
    }

    public function testUpdatesWithoutASnapshotAreIgnored(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(Argument::any())->shouldNotBeCalled();
        $index = $this->index($client->reveal());

        $index->upsert($this->uuid(1), self::LIB, true);
        $index->refreshVideo($this->uuid(1));

        self::assertFalse($index->status()['exists']);
    }

    public function testRefreshAfterTheResponseRunsOncePerIntervalAndOnlyWhenRequested(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->listVideosPage(null, null, 100, null, 15.0)->willReturn(['videos' => [], 'next_cursor' => null, 'has_more' => false, 'valid' => true])->shouldBeCalledTimes(2);
        $cache = new ArrayAdapter();
        $index = $this->index($client->reveal(), $cache);

        $index->refreshIfRequested(); // nobody asked: nothing happens
        $index->lookup($this->uuid(1)); // no snapshot: a refresh is wanted
        $index->refreshIfRequested();
        self::assertTrue($index->status()['exists']);

        // a failing or racing second request inside the interval does not rebuild again
        $index->requestRefresh();
        $index->refreshIfRequested();

        // a forced refresh (library reprocess) always runs
        $index->requestRefresh(true);
        $index->refreshIfRequested();
    }

    public function testADueSnapshotAsksForARefreshButIsStillUsed(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->listVideosPage(null, null, 100, null, 15.0)->willReturn(['videos' => $this->videos([1]), 'next_cursor' => null, 'has_more' => false, 'valid' => true])->shouldBeCalledTimes(2);
        $cache = new ArrayAdapter();
        $index = $this->index($client->reveal(), $cache);
        $index->build();
        $this->now += 18 * 60; // past the interval and the grace for a cron job

        self::assertSame('found', $index->lookup($this->uuid(1))['state'] ?? null);
        $index->refreshIfRequested();

        self::assertSame($this->now, $this->builtAt($index));
    }

    public function testNoRefreshWithoutAToken(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->listVideosPage(Argument::cetera())->shouldNotBeCalled();
        $settings = $this->prophesize(SettingsManager::class);
        $settings->getApiToken()->willReturn(null);
        $index = $this->index($client->reveal(), null, 15, null, $settings->reveal());

        $index->lookup($this->uuid(1));
        $index->refreshIfRequested();
    }

    private function builtAt(OwnershipIndex $index): ?int
    {
        return $index->status()['built_at'];
    }

    public function testTheCommandBuildsAndReportsStatus(): void
    {
        $client = $this->clientWithPages([['videos' => $this->videos([1, 2]), 'next_cursor' => null, 'has_more' => false, 'valid' => true]]);
        $tester = new CommandTester(new IndexCommand($this->index($client)));

        $tester->execute(['--status' => true]);
        self::assertStringContainsString('No ownership index yet', $tester->getDisplay());

        self::assertSame(0, $tester->execute([]));
        self::assertStringContainsString('Indexed 2 videos in 1 API call', $tester->getDisplay());

        $tester->execute(['--status' => true]);
        self::assertStringContainsString('Complete', $tester->getDisplay());
        self::assertMatchesRegularExpression('/Videos\s+2/', $tester->getDisplay());
    }

    public function testTheCommandFailsWhenTheBuildFails(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->listVideosPage(null, null, 100, null, 15.0)->willThrow(new VideoOptimizerException('down', 503));
        $tester = new CommandTester(new IndexCommand($this->index($client->reveal())));

        self::assertSame(1, $tester->execute([]));
    }

    public function testTenThousandVideosStayWellBelowTwoMegabytes(): void
    {
        $videos = [];
        for ($i = 0; $i < 10000; ++$i) {
            $videos[] = ['uuid' => sprintf('%08x-0000-4000-8000-%012d', $i, $i), 'library_id' => self::LIB, 'status' => 'ready'];
        }
        $cache = new ArrayAdapter(storeSerialized: true);
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->listVideosPage(null, null, 100, null, 15.0)->willReturn(['videos' => $videos, 'next_cursor' => null, 'has_more' => false, 'valid' => true]);
        $this->index($client->reveal(), $cache)->build();

        $item = $cache->getItem('vo_idx_v1_' . substr(sha1(''), 0, 12));
        self::assertLessThan(1_500_000, \strlen(serialize($item->get())));
    }

    public function testAMalformedPageAbortsTheBuildAndKeepsTheSnapshot(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $good = ['videos' => $this->videos([1]), 'next_cursor' => null, 'has_more' => false, 'valid' => true];
        $client->listVideosPage(null, null, 100, null, 15.0)->willReturn($good, ['videos' => [], 'next_cursor' => null, 'has_more' => false, 'valid' => false]);
        $index = $this->index($client->reveal());
        $index->build();

        $result = $index->build();

        self::assertFalse($result['ok']);
        self::assertSame('found', $index->lookup($this->uuid(1))['state'] ?? null, 'no empty complete snapshot from a malformed 2xx body');
    }

    public function testAWebhookDuringABuildSurvivesIt(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $index = $this->index($client->reveal());
        $client->listVideosPage(null, null, 100, null, 15.0)->will(function () use ($index): array {
            // The listing was read before this change: the page predates the video.ready of uuid 7.
            $index->upsert('00000000-0000-4000-8000-000000000007', self::LIB, true);

            return ['videos' => [], 'next_cursor' => null, 'has_more' => false, 'valid' => true];
        });

        $index->build();

        self::assertSame('found', $index->lookup($this->uuid(7))['state'] ?? null);
    }

    public function testADeleteDuringABuildStaysDeleted(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $index = $this->index($client->reveal());
        $client->listVideosPage(null, null, 100, null, 15.0)->will(function () use ($index): array {
            $index->remove('00000000-0000-4000-8000-000000000001');

            return ['videos' => [['uuid' => '00000000-0000-4000-8000-000000000001', 'library_id' => self::LIB, 'status' => 'ready']], 'next_cursor' => null, 'has_more' => false, 'valid' => true];
        });

        $index->build();

        self::assertSame('missing', $index->lookup($this->uuid(1))['state'] ?? null);
    }

    public function testOnlyFullVideosUpdateTheIndex(): void
    {
        $client = $this->clientWithPages([['videos' => $this->videos([1]), 'next_cursor' => null, 'has_more' => false, 'valid' => true]]);
        $index = $this->index($client);
        $index->build();

        $index->upsertFromVideo(['uuid' => $this->uuid(1), 'success' => true]); // a poster endpoint's answer

        self::assertTrue($index->lookup($this->uuid(1))['ready'] ?? false);
    }

    public function testParallelChangesDoNotOverwriteEachOther(): void
    {
        $client = $this->clientWithPages([['videos' => [], 'next_cursor' => null, 'has_more' => false, 'valid' => true]]);
        $index = $this->index($client);
        $index->build();

        $index->upsert($this->uuid(1), self::LIB, true);
        $other = $index; // a second request: its own memo is empty, the deltas are per uuid
        $other->reset();
        $other->upsert($this->uuid(2), self::LIB, true);
        $other->reset();

        self::assertSame('found', $index->lookup($this->uuid(1))['state'] ?? null);
        self::assertSame('found', $index->lookup($this->uuid(2))['state'] ?? null);
    }

    public function testAnotherBuildsLockIsNotReleased(): void
    {
        $cache = new ArrayAdapter();
        $client = $this->prophesize(VideoOptimizerClient::class);
        $index = $this->index($client->reveal(), $cache);
        $client->listVideosPage(null, null, 100, null, 15.0)->will(function () use ($cache): array {
            // The lock expired and another build took it over while this one was running.
            $item = $cache->getItem('vo_idx_lock_' . substr(sha1(''), 0, 12));
            $cache->save($item->set('someone-else'));

            return ['videos' => [], 'next_cursor' => null, 'has_more' => false, 'valid' => true];
        });

        $index->build();

        self::assertTrue($cache->getItem('vo_idx_lock_' . substr(sha1(''), 0, 12))->isHit());
    }

    public function testAFailedStoreOfTheSnapshotFailsTheBuildAndNeverMakesAnOldOneFresh(): void
    {
        $cache = new class extends ArrayAdapter {
            public bool $failSnapshot = false;

            public function save(\Psr\Cache\CacheItemInterface $item): bool
            {
                return $this->failSnapshot && str_starts_with($item->getKey(), 'vo_idx_v1_') ? false : parent::save($item);
            }
        };
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->listVideosPage(null, null, 100, null, 15.0)->willReturn(
            ['videos' => $this->videos([1]), 'next_cursor' => null, 'has_more' => false, 'valid' => true],
            ['videos' => $this->videos([2]), 'next_cursor' => null, 'has_more' => false, 'valid' => true],
        );
        $index = $this->index($client->reveal(), $cache);
        self::assertTrue($index->build()['ok']);
        $index->remove($this->uuid(1)); // a delta that must survive the failed build

        $cache->failSnapshot = true;
        $this->now += 60;
        $result = $index->build();
        $fresh = $this->index($client->reveal(), $cache);

        self::assertFalse($result['ok']);
        self::assertSame('missing', $fresh->lookup($this->uuid(1))['state'] ?? null, 'the delta was not pruned');
        self::assertSame($this->now - 60, $fresh->status()['built_at'], 'the meta still names the old build');

        $tester = new CommandTester(new IndexCommand($this->index($client->reveal(), $cache)));
        $client->listVideosPage(null, null, 100, null, 15.0)->willReturn(['videos' => [], 'next_cursor' => null, 'has_more' => false, 'valid' => true]);
        self::assertSame(1, $tester->execute([]));
    }

    public function testASnapshotThatTheMetaDoesNotVouchForIsIgnored(): void
    {
        $cache = new ArrayAdapter();
        $client = $this->clientWithPages([['videos' => $this->videos([1]), 'next_cursor' => null, 'has_more' => false, 'valid' => true]]);
        $this->index($client, $cache)->build();
        $metaKey = 'vo_idx_meta_' . substr(sha1(''), 0, 12);
        $meta = $cache->getItem($metaKey);
        $cache->save($meta->set(['built_at' => $this->now - 5, 'complete' => true, 'count' => 1]));

        self::assertNull($this->index($client, $cache)->lookup($this->uuid(1)));
    }

    public function testRemovingALibraryWritesTheDeltaListOnce(): void
    {
        $videos = [];
        for ($i = 1; $i <= 50; ++$i) {
            $videos[] = ['uuid' => $this->uuid($i), 'library_id' => self::LIB, 'status' => 'ready'];
        }
        $cache = new class extends ArrayAdapter {
            public int $listWrites = 0;

            public function save(\Psr\Cache\CacheItemInterface $item): bool
            {
                if (str_starts_with($item->getKey(), 'vo_idx_dl_')) {
                    ++$this->listWrites;
                }

                return parent::save($item);
            }
        };
        $client = $this->clientWithPages([['videos' => $videos, 'next_cursor' => null, 'has_more' => false, 'valid' => true]]);
        $index = $this->index($client, $cache);
        $index->build();
        $cache->listWrites = 0;

        $dropped = $index->removeLibrary(self::LIB);

        self::assertCount(50, $dropped);
        self::assertSame(1, $cache->listWrites);
    }
}
