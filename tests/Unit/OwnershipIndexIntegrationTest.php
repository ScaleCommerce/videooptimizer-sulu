<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\Tests\Unit;

use PHPUnit\Framework\TestCase;
use Prophecy\Argument;
use Prophecy\PhpUnit\ProphecyTrait;
use Scale\VideoOptimizerBundle\Api\VideoOptimizerClient;
use Scale\VideoOptimizerBundle\Api\VideoOptimizerException;
use Scale\VideoOptimizerBundle\Controller\Admin\LibraryController;
use Scale\VideoOptimizerBundle\Controller\Admin\VideoController;
use Scale\VideoOptimizerBundle\DependencyInjection\ScaleVideoOptimizerExtension;
use Scale\VideoOptimizerBundle\EventListener\OwnershipIndexRefreshListener;
use Scale\VideoOptimizerBundle\Schedule\OwnershipIndexSchedule;
use Scale\VideoOptimizerBundle\Service\EmbedRenderState;
use Scale\VideoOptimizerBundle\Service\OwnershipIndex;
use Scale\VideoOptimizerBundle\Service\SettingsManager;
use Scale\VideoOptimizerBundle\Service\VideoOptimizerEmbedResolver;
use Scale\VideoOptimizerBundle\Service\VideoOwnership;
use Symfony\Component\Cache\Adapter\ArrayAdapter;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\TerminateEvent;
use Symfony\Component\HttpKernel\HttpKernelInterface;

/**
 * The ownership index in use: video detail lookups, admin actions and wiring (#42).
 */
class OwnershipIndexIntegrationTest extends TestCase
{
    use ProphecyTrait;

    private const OWN = 'e7ab89b1-b74f-42fd-b2a9-53bfe1d492a8';
    private const PENDING = 'e7ab89b1-b74f-42fd-b2a9-53bfe1d492a9';
    private const FOREIGN = '00000000-0000-4000-8000-000000000001';
    private const LIB = '11111111-2222-4333-8444-555555555555';

    /**
     * @param list<array<string, mixed>> $videos
     */
    private function builtIndex(array $videos, bool $complete = true, ?VideoOptimizerClient $client = null): OwnershipIndex
    {
        $listing = $this->prophesize(VideoOptimizerClient::class);
        $listing->listVideosPage(null, null, 100, null, 15.0)->willReturn(['videos' => $videos, 'next_cursor' => $complete ? null : 'more', 'has_more' => !$complete, 'valid' => true]);
        $listing->listVideosPage(null, 'more', 100, null, 15.0)->willReturn(['videos' => [], 'next_cursor' => null, 'has_more' => false, 'valid' => true]);
        $index = new OwnershipIndex($client ?? $listing->reveal(), new ArrayAdapter());
        if (!$complete) {
            // Cut off after the first page: a subclass with a spent time budget.
            $index = new class($client ?? $listing->reveal(), new ArrayAdapter()) extends OwnershipIndex {
                protected function microtime(): float
                {
                    static $t = 0.0;

                    return $t += 100.0;
                }
            };
        }
        $index->build();

        return $index;
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function org(): array
    {
        return [
            ['uuid' => self::OWN, 'library_id' => self::LIB, 'status' => 'ready'],
            ['uuid' => self::PENDING, 'library_id' => self::LIB, 'status' => 'processing'],
        ];
    }

    private function ownership(OwnershipIndex $index, VideoOptimizerClient $client, ?EmbedRenderState $state = null): VideoOwnership
    {
        return new VideoOwnership($client, new ArrayAdapter(), $state, null, null, null, 30, 10, $index);
    }

    public function testAFreshCompleteSnapshotAnswersWithoutAnyApiCall(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(Argument::any())->shouldNotBeCalled();
        $client->listVideosPage(Argument::cetera())->shouldNotBeCalled();
        $ownership = $this->ownership($this->builtIndex($this->org()), $client->reveal());

        self::assertSame('ok', $ownership->check(self::OWN));
        self::assertSame('ok', $ownership->check(self::OWN, self::LIB));
        self::assertSame('missing', $ownership->check(self::OWN, '99999999-2222-4333-8444-555555555555'), 'library check as before');
        self::assertSame('missing', $ownership->check(self::FOREIGN), 'a random uuid is not found without a lookup');
        $client->checkProphecyMethodsPredictions();
    }

    public function testRandomUuidsDoNotUseTheLookupBudgetWhileTheSnapshotIsFresh(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(Argument::any())->shouldNotBeCalled();
        $state = new EmbedRenderState();
        $ownership = $this->ownership($this->builtIndex($this->org()), $client->reveal(), $state);

        for ($i = 0; $i < 100; ++$i) {
            self::assertSame('missing', $ownership->check(sprintf('00000000-0000-4000-8000-%012d', $i + 10)));
        }
        self::assertFalse($state->isTemporary(), 'not found, not a temporary state');
        self::assertFalse($state->isDegraded());
    }

    public function testAVideoThatIsNotReadyIsTheTemporaryState(): void
    {
        // A6: "not ready" in the snapshot is decided by the per-uuid lookup (a minute of memory), not by the snapshot.
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(self::PENDING)->willReturn(['status' => 'processing', 'library_id' => self::LIB])->shouldBeCalledTimes(1);
        $state = new EmbedRenderState();
        $ownership = $this->ownership($this->builtIndex($this->org()), $client->reveal(), $state);

        self::assertSame('unavailable', $ownership->check(self::PENDING));
        self::assertTrue($state->isTemporary());
    }

    public function testAnIncompleteSnapshotFallsBackToTheLookupForUnknownUuidsOnly(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(self::FOREIGN)->willThrow(new VideoOptimizerException('nf', 404))->shouldBeCalledTimes(1);
        $client->getVideo(self::OWN)->shouldNotBeCalled();
        $index = $this->builtIndex($this->org(), false);
        self::assertFalse($index->status()['complete']);
        $ownership = $this->ownership($index, $client->reveal());

        self::assertSame('ok', $ownership->check(self::OWN));
        self::assertSame('missing', $ownership->check(self::FOREIGN));
        $client->checkProphecyMethodsPredictions();
    }

    public function testWithoutASnapshotTheOldLookupWithItsBudgetStays(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(self::OWN)->willReturn(['status' => 'ready', 'library_id' => self::LIB])->shouldBeCalledTimes(1);
        $index = new OwnershipIndex($this->prophesize(VideoOptimizerClient::class)->reveal(), new ArrayAdapter());
        $ownership = $this->ownership($index, $client->reveal());

        self::assertSame('ok', $ownership->check(self::OWN));
        $client->checkProphecyMethodsPredictions();
    }

    public function testTheLookupBudgetsAreConfigurable(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(Argument::any())->willThrow(new VideoOptimizerException('nf', 404));
        $ownership = new VideoOwnership($client->reveal(), new ArrayAdapter(), null, null, null, null, 2, 1);

        self::assertTrue($ownership->takeNewLookup());
        self::assertTrue($ownership->takeNewLookup());
        self::assertFalse($ownership->takeNewLookup(), 'the site-wide budget of 2 is used up');
    }

    public function testAdminActionsKeepTheIndexCurrent(): void
    {
        $index = $this->builtIndex($this->org());
        $http = new MockHttpClient(function (string $method, string $url): MockResponse {
            if (str_contains($url, '/upload/complete')) {
                return new MockResponse(json_encode(['data' => ['uuid' => '22222222-2222-4222-8222-222222222222', 'status' => 'processing']], JSON_THROW_ON_ERROR));
            }

            return new MockResponse(json_encode(['data' => ['uuid' => self::OWN, 'library_id' => self::LIB, 'status' => 'ready']], JSON_THROW_ON_ERROR));
        });
        $settings = $this->prophesize(SettingsManager::class);
        $settings->getApiToken()->willReturn('vp_test');
        $client = new VideoOptimizerClient($http, $settings->reveal(), 'https://api.videooptimizer.eu/api/v1');
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class)->reveal();
        $videos = new VideoController($client, $resolver, $index);

        $videos->completeUpload(new Request(content: json_encode(['uuid' => '22222222-2222-4222-8222-222222222222', 'libraryId' => self::LIB], JSON_THROW_ON_ERROR)));
        self::assertSame(['state' => 'found', 'library' => self::LIB, 'ready' => false], $index->lookup('22222222-2222-4222-8222-222222222222'));

        $videos->delete(self::OWN);
        self::assertSame('missing', $index->lookup(self::OWN)['state'] ?? null);

        $videos->patch(new Request(content: '{"title":"x"}'), self::OWN);
        self::assertTrue($index->lookup(self::OWN)['ready'] ?? false, 'the patch result carries the state');

        (new LibraryController($client, $resolver, $index))->delete(self::LIB);
        self::assertSame('missing', $index->lookup(self::OWN)['state'] ?? null);
        self::assertSame('missing', $index->lookup('22222222-2222-4222-8222-222222222222')['state'] ?? null);
    }

    public function testReprocessRequestsARefreshAfterTheResponse(): void
    {
        $listing = $this->prophesize(VideoOptimizerClient::class);
        $listing->listVideosPage(null, null, 100, null, 15.0)->willReturn(['videos' => $this->org(), 'next_cursor' => null, 'has_more' => false, 'valid' => true])->shouldBeCalledTimes(2);
        $index = new OwnershipIndex($listing->reveal(), new ArrayAdapter());
        $index->build();
        $http = new MockHttpClient(fn () => new MockResponse(json_encode(['data' => []], JSON_THROW_ON_ERROR)));
        $settings = $this->prophesize(SettingsManager::class);
        $settings->getApiToken()->willReturn('vp_test');
        $client = new VideoOptimizerClient($http, $settings->reveal(), 'https://api.videooptimizer.eu/api/v1');

        (new LibraryController($client, null, $index))->reprocess(new Request(), self::LIB);
        (new OwnershipIndexRefreshListener($index))->onKernelTerminate(new TerminateEvent($this->prophesize(HttpKernelInterface::class)->reveal(), new Request(), new Response()));

        $listing->checkProphecyMethodsPredictions();
    }

    public function testTheBundleWiresTheIndexTheCommandTheListenerAndTheSettings(): void
    {
        $container = new ContainerBuilder();
        $container->setParameter('kernel.project_dir', '/srv');
        $container->setParameter('kernel.environment', 'prod');
        (new ScaleVideoOptimizerExtension())->load([['lookup_budget_site' => 50, 'lookup_budget_client' => 20, 'ownership_index_interval' => 30]], $container);

        self::assertSame(50, $container->getParameter('scale_video_optimizer.lookup_budget_site'));
        self::assertSame(20, $container->getParameter('scale_video_optimizer.lookup_budget_client'));
        self::assertSame(30, $container->getParameter('scale_video_optimizer.ownership_index_interval'));
        self::assertTrue($container->hasDefinition(OwnershipIndex::class));
        self::assertTrue($container->hasDefinition(\Scale\VideoOptimizerBundle\Command\IndexCommand::class));
        $tags = $container->getDefinition(OwnershipIndexRefreshListener::class)->getTag('kernel.event_listener');
        self::assertSame('kernel.terminate', $tags[0]['event']);
        self::assertTrue($container->hasDefinition(OwnershipIndexSchedule::class) || !interface_exists(\Symfony\Component\Scheduler\ScheduleProviderInterface::class));
    }

    public function testTheOptionalScheduleRunsTheCommandEveryInterval(): void
    {
        if (!interface_exists(\Symfony\Component\Scheduler\ScheduleProviderInterface::class)) {
            self::markTestSkipped('symfony/scheduler is not installed.');
        }

        $messages = (new OwnershipIndexSchedule(20))->getSchedule()->getRecurringMessages();

        self::assertCount(1, $messages);
        self::assertStringContainsString('20 minutes', (string) $messages[0]->getTrigger());
    }

    public function testPosterAndThumbnailChangesNeverTouchTheIndex(): void
    {
        $index = $this->builtIndex($this->org());
        $http = new MockHttpClient(fn () => new MockResponse(json_encode(['data' => ['success' => true]], JSON_THROW_ON_ERROR)));
        $settings = $this->prophesize(SettingsManager::class);
        $settings->getApiToken()->willReturn('vp_test');
        $client = new VideoOptimizerClient($http, $settings->reveal(), 'https://api.videooptimizer.eu/api/v1');
        $videos = new VideoController($client, $this->prophesize(VideoOptimizerEmbedResolver::class)->reveal(), $index);

        $videos->selectThumbnail(new Request(content: '{"thumbnailIndex":2}'), self::OWN);
        $videos->posterComplete(new Request(content: '{"key":"k"}'), self::OWN);
        $videos->posterSelect(new Request(content: '{"source":"custom"}'), self::OWN);

        self::assertTrue($index->lookup(self::OWN)['ready'] ?? false, 'a live video stays ready after a poster change');
    }

    public function testASeededVerdictBeatsAnIndexMiss(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(Argument::any())->shouldNotBeCalled();
        $ownership = $this->ownership($this->builtIndex($this->org()), $client->reveal());
        $new = '33333333-3333-4333-8333-333333333333'; // newer than the snapshot, seeded by a list page
        $ownership->remember($new, self::LIB);

        self::assertSame('ok', $ownership->check($new));
        self::assertSame('missing', $ownership->check(self::FOREIGN));
    }

    public function testAnIndexMissCapsThePageLifetimeAndTagsThePage(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $state = new EmbedRenderState();
        $store = $this->prophesize(\Sulu\Bundle\HttpCacheBundle\ReferenceStore\ReferenceStoreInterface::class);
        $store->add(self::FOREIGN, 'video_optimizer')->shouldBeCalled();
        $ownership = new VideoOwnership($client->reveal(), new ArrayAdapter(), $state, null, $store->reveal(), null, 30, 10, $this->builtIndex($this->org()));

        self::assertSame('missing', $ownership->check(self::FOREIGN));
        self::assertSame(300, $state->maxLifetime());
    }

    public function testAnEmbed404DropsTheIndexEntryAndLooksUpOnlyOncePerMarker(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getEmbed(self::OWN)->willThrow(new VideoOptimizerException('gone', 404))->shouldBeCalledTimes(1);
        $index = $this->builtIndex($this->org());
        $ownership = $this->ownership($index, $client->reveal());
        $resolver = new VideoOptimizerEmbedResolver($client->reveal(), new ArrayAdapter(), null, null, $ownership);

        $resolver->getSources(self::OWN);
        $resolver->getSources(self::OWN);

        self::assertSame('missing', $index->lookup(self::OWN)['state'] ?? null);
        self::assertSame('missing', $ownership->check(self::OWN));
        $client->checkProphecyMethodsPredictions();
    }
}
