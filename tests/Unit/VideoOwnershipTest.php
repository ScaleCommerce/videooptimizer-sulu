<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\Tests\Unit;

use PHPUnit\Framework\TestCase;
use Prophecy\PhpUnit\ProphecyTrait;
use Scale\VideoOptimizerBundle\Api\VideoOptimizerClient;
use Scale\VideoOptimizerBundle\Api\VideoOptimizerException;
use Scale\VideoOptimizerBundle\Service\EmbedRenderState;
use Scale\VideoOptimizerBundle\Service\SettingsManager;
use Scale\VideoOptimizerBundle\Service\VideoOwnership;
use Symfony\Component\Cache\Adapter\ArrayAdapter;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;

class VideoOwnershipTest extends TestCase
{
    use ProphecyTrait;

    private const UUID = 'e7ab89b1-b74f-42fd-b2a9-53bfe1d492a8';
    private const LIBRARY = '11111111-2222-4333-8444-555555555555';

    public function testAReadyVideoOfTheOrganizationIsOkAndRemembered(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(self::UUID)->willReturn(['status' => 'ready', 'library_id' => self::LIBRARY])->shouldBeCalledTimes(1);
        $ownership = new VideoOwnership($client->reveal(), new ArrayAdapter());

        self::assertSame('ok', $ownership->check(self::UUID));
        self::assertSame('ok', $ownership->check(strtoupper(self::UUID)));
    }

    public function testAForeignOrUnknownVideoIsMissingAndRememberedForAWhile(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(self::UUID)->willThrow(new VideoOptimizerException('not found', 404))->shouldBeCalledTimes(1);
        $ownership = new VideoOwnership($client->reveal(), new ArrayAdapter());

        self::assertSame('missing', $ownership->check(self::UUID));
        self::assertSame('missing', $ownership->check(self::UUID));
    }

    public function testAVideoThatIsNotReadyIsTemporaryAndTheirPageShortLivedAndTagged(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(self::UUID)->willReturn(['status' => 'processing', 'library_id' => self::LIBRARY]);
        $state = new EmbedRenderState();
        $store = $this->prophesize(\Sulu\Bundle\HttpCacheBundle\ReferenceStore\ReferenceStoreInterface::class);
        $store->add(self::UUID, 'video_optimizer')->shouldBeCalled();

        $result = (new VideoOwnership($client->reveal(), new ArrayAdapter(), $state, null, $store->reveal()))->check(self::UUID);

        self::assertSame('unavailable', $result);
        self::assertTrue($state->isDegraded(), 'The page is cached for 60 s at most.');
    }

    public function testAnExhaustedRateLimitIsUnavailableAndDegradesThePageNeverMissing(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(\Prophecy\Argument::any())->willThrow(new VideoOptimizerException('not found', 404));
        $state = new EmbedRenderState();
        $ownership = new VideoOwnership($client->reveal(), new ArrayAdapter(), $state);
        for ($i = 0; $i < VideoOwnership::MAX_NEW_PER_MINUTE; ++$i) {
            $ownership->check(sprintf('00000000-0000-4000-8000-%012d', $i));
        }
        $state->reset();

        self::assertSame('unavailable', $ownership->check(self::UUID));
        self::assertTrue($state->isDegraded());
    }

    public function testVerdictsAreScopedToTheTokenAndForgottenOnDemand(): void
    {
        $cache = new ArrayAdapter();
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(self::UUID)->willReturn(['status' => 'ready', 'library_id' => self::LIBRARY])->shouldBeCalledTimes(3);
        $settings = $this->prophesize(SettingsManager::class);
        $settings->getApiToken()->willReturn('vp_one', 'vp_one', 'vp_two', 'vp_two', 'vp_two', 'vp_two');

        $ownership = new VideoOwnership($client->reveal(), $cache, null, $settings->reveal());

        self::assertSame('ok', $ownership->check(self::UUID)); // call 1 (token one)
        self::assertSame('ok', $ownership->check(self::UUID)); // cached
        self::assertSame('ok', $ownership->check(self::UUID)); // token two: looked up again
        $ownership->forget(self::UUID);
        self::assertSame('ok', $ownership->check(self::UUID)); // forgotten: looked up again
    }

    public function testAWebhookOrAdminChangeDropsTheVerdict(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(self::UUID)->willReturn(['status' => 'ready', 'library_id' => self::LIBRARY])->shouldBeCalledTimes(2);
        $cache = new ArrayAdapter();
        $ownership = new VideoOwnership($client->reveal(), $cache);
        $resolver = new \Scale\VideoOptimizerBundle\Service\VideoOptimizerEmbedResolver($client->reveal(), $cache, null, null, $ownership);

        $ownership->check(self::UUID);
        $resolver->forget(self::UUID); // what the webhook and the admin proxy call
        $ownership->check(self::UUID);
    }

    public function testUnavailableAndNotReadyVideosMarkThePageTemporary(): void
    {
        foreach ([new VideoOptimizerException('down', 503), ['status' => 'processing', 'library_id' => self::LIBRARY]] as $answer) {
            $client = $this->prophesize(VideoOptimizerClient::class);
            $call = $client->getVideo(self::UUID);
            $answer instanceof \Throwable ? $call->willThrow($answer) : $call->willReturn($answer);
            $state = new EmbedRenderState();

            (new VideoOwnership($client->reveal(), new ArrayAdapter(), $state))->check(self::UUID);

            self::assertTrue($state->isTemporary());
        }
    }

    public function testAMissingVideoIsNotTemporary(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(self::UUID)->willThrow(new VideoOptimizerException('nope', 404));
        $state = new EmbedRenderState();

        (new VideoOwnership($client->reveal(), new ArrayAdapter(), $state))->check(self::UUID);

        self::assertFalse($state->isTemporary());
    }

    public function testListedReadyVideosAreRememberedSoTheDetailLinkCostsNoLookup(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(\Prophecy\Argument::any())->shouldNotBeCalled();
        $cache = new ArrayAdapter();
        $ownership = new VideoOwnership($client->reveal(), $cache);
        $ownership->remember(self::UUID, strtoupper(self::LIBRARY));

        self::assertSame('ok', $ownership->check(self::UUID));
        self::assertSame('ok', $ownership->check(self::UUID, self::LIBRARY));
        self::assertSame('missing', $ownership->check(self::UUID, '99999999-2222-4333-8444-555555555555'));
        $ownership->remember('not-a-uuid', null); // ignored
    }

    public function testTheListProviderSeedsTheVerdictsOfReadyVideosOnly(): void
    {
        $other = '33333333-2222-4333-8444-555555555555';
        $api = $this->prophesize(VideoOptimizerClient::class);
        $api->listVideosPage(\Prophecy\Argument::cetera())->willReturn(['videos' => [
            ['uuid' => self::UUID, 'status' => 'ready', 'library_id' => self::LIBRARY],
            ['uuid' => $other, 'status' => 'processing', 'library_id' => self::LIBRARY],
        ], 'next_cursor' => null, 'has_more' => false]);
        $ownership = $this->prophesize(VideoOwnership::class);
        $ownership->remember(self::UUID, self::LIBRARY)->shouldBeCalledTimes(1);
        $ownership->remember($other, \Prophecy\Argument::any())->shouldNotBeCalled();

        (new \Scale\VideoOptimizerBundle\Service\VideoListProvider($api->reveal(), new ArrayAdapter(), null, $ownership->reveal()))->page(null, null, null);
    }

    public function testTheLibraryOfTheBlockMustContainTheVideo(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(self::UUID)->willReturn(['status' => 'ready', 'library_id' => self::LIBRARY])->shouldBeCalledTimes(1);
        $ownership = new VideoOwnership($client->reveal(), new ArrayAdapter());

        self::assertSame('ok', $ownership->check(self::UUID, strtoupper(self::LIBRARY)));
        self::assertSame('missing', $ownership->check(self::UUID, '99999999-2222-4333-8444-555555555555'));
        self::assertSame('missing', $ownership->check(self::UUID, 'typo'), 'A mistyped library never widens the check.');
    }

    public function testAnInvalidUuidNeverReachesTheApi(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(\Prophecy\Argument::any())->shouldNotBeCalled();

        self::assertSame('missing', (new VideoOwnership($client->reveal(), new ArrayAdapter()))->check('../../x'));
    }

    public function testAnOutageIsUnavailableNotCachedAndDegradesThePage(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(self::UUID)->willThrow(new VideoOptimizerException('down', 503))->shouldBeCalledTimes(2);
        $state = new EmbedRenderState();
        $ownership = new VideoOwnership($client->reveal(), new ArrayAdapter(), $state);

        self::assertSame('unavailable', $ownership->check(self::UUID));
        self::assertSame('unavailable', $ownership->check(self::UUID));
        self::assertTrue($state->isDegraded());
    }

    public function testAQueryDrivenLookupNeverTripsTheEmbedFailFastFlag(): void
    {
        // The flag of VideoOptimizerEmbedResolver would blank every video of the site for a minute: a visitor
        // must not be able to set it with a crafted ?vo_video= or ?vo_cursor=.
        $cache = new ArrayAdapter();
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(self::UUID)->willThrow(new VideoOptimizerException('down', 503));
        $client->listVideosPage(\Prophecy\Argument::cetera())->willThrow(new VideoOptimizerException('rate limit', 429));

        (new VideoOwnership($client->reveal(), $cache))->check(self::UUID);
        (new \Scale\VideoOptimizerBundle\Service\VideoListProvider($client->reveal(), $cache))->page(null, null, 'abc');

        self::assertFalse($cache->hasItem('vo_embed_api_down'));
    }

    public function testRejectedTokensAreUnavailableToo(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(self::UUID)->willThrow(new VideoOptimizerException('forbidden', 403));

        self::assertSame('unavailable', (new VideoOwnership($client->reveal(), new ArrayAdapter()))->check(self::UUID));
    }

    public function testUncachedLookupsAreLimitedSiteWide(): void
    {
        $calls = 0;
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(\Prophecy\Argument::any())->will(function () use (&$calls): array {
            ++$calls;
            throw new VideoOptimizerException('not found', 404);
        });
        $ownership = new VideoOwnership($client->reveal(), new ArrayAdapter());

        $results = [];
        for ($i = 0; $i < VideoOwnership::MAX_NEW_PER_MINUTE + 5; ++$i) {
            $results[] = $ownership->check(sprintf('00000000-0000-4000-8000-%012d', $i));
        }

        self::assertSame(30, VideoOwnership::MAX_NEW_PER_MINUTE);
        self::assertSame(VideoOwnership::MAX_NEW_PER_MINUTE, $calls);
        self::assertSame(['missing'], array_values(array_unique(array_slice($results, 0, VideoOwnership::MAX_NEW_PER_MINUTE))));
        self::assertSame(['unavailable'], array_values(array_unique(array_slice($results, VideoOwnership::MAX_NEW_PER_MINUTE))), 'Beyond the budget: no API call, and not a cacheable "missing".');
    }

    public function testCachedVerdictsDoNotUseTheBudget(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(self::UUID)->willReturn(['status' => 'ready', 'library_id' => self::LIBRARY]);
        $ownership = new VideoOwnership($client->reveal(), new ArrayAdapter());

        for ($i = 0; $i < 100; ++$i) {
            self::assertSame('ok', $ownership->check(self::UUID));
        }
    }

    private function stack(string $ip): RequestStack
    {
        $stack = new RequestStack();
        $stack->push(Request::create('/', 'GET', [], [], [], ['REMOTE_ADDR' => $ip]));

        return $stack;
    }

    private function notFoundClient(int &$calls): VideoOptimizerClient
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(\Prophecy\Argument::any())->will(function () use (&$calls): array {
            ++$calls;
            throw new VideoOptimizerException('not found', 404);
        });

        return $client->reveal();
    }

    public function testOneClientMayTakeOnlyItsShareOfTheLookupBudget(): void
    {
        $calls = 0;
        $cache = new ArrayAdapter();
        $client = $this->notFoundClient($calls);
        $greedy = new VideoOwnership($client, $cache, null, null, null, $this->stack('203.0.113.7'));
        $other = new VideoOwnership($client, $cache, null, null, null, $this->stack('203.0.113.8'));

        $results = [];
        for ($i = 0; $i < 15; ++$i) {
            $results[] = $greedy->check(sprintf('00000000-0000-4000-8000-%012d', $i));
        }

        self::assertSame(10, VideoOwnership::MAX_NEW_PER_CLIENT_PER_MINUTE);
        self::assertSame(10, $calls);
        self::assertSame(['unavailable'], array_values(array_unique(array_slice($results, 10))));
        // The greedy client's refused requests did not use the pool: another client still gets its 10 lookups.
        $before = $calls;
        for ($i = 0; $i < 10; ++$i) {
            self::assertSame('missing', $other->check(sprintf('00000000-0000-4000-9000-%012d', $i)));
        }
        self::assertSame($before + 10, $calls);
    }

    public function testClientsShareTheSiteWidePoolAndRefusedClientsDoNotConsumeIt(): void
    {
        $calls = 0;
        $cache = new ArrayAdapter();
        $client = $this->notFoundClient($calls);
        $n = 0;
        foreach (['203.0.113.1', '203.0.113.2', '203.0.113.3'] as $ip) {
            $ownership = new VideoOwnership($client, $cache, null, null, null, $this->stack($ip));
            for ($i = 0; $i < 12; ++$i) {
                $ownership->check(sprintf('00000000-0000-4000-8000-%012d', $n++));
            }
        }

        // 10 + 10 + 10: refused requests beyond a client's share never touched the pool.
        self::assertSame(VideoOwnership::MAX_NEW_PER_MINUTE, $calls);
        $fourth = new VideoOwnership($client, $cache, null, null, null, $this->stack('203.0.113.4'));
        self::assertSame('unavailable', $fourth->check('00000000-0000-4000-8000-ffffffffffff'));
        self::assertSame(VideoOwnership::MAX_NEW_PER_MINUTE, $calls, 'Pool is empty: no further API call.');
    }

    public function testIpv6ClientsAreCountedByTheirSlash64(): void
    {
        $calls = 0;
        $cache = new ArrayAdapter();
        $client = $this->notFoundClient($calls);
        for ($i = 0; $i < 14; ++$i) {
            $ip = sprintf('2001:db8:1:2:%x::%x', $i + 1, $i + 1); // same /64, different interface ids
            (new VideoOwnership($client, $cache, null, null, null, $this->stack($ip)))->check(sprintf('00000000-0000-4000-8000-%012d', $i));
        }

        self::assertSame(10, $calls);
    }

    public function testListCursorsShareTheLookupBudget(): void
    {
        $calls = 0;
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->listVideosPage(\Prophecy\Argument::cetera())->will(function () use (&$calls): array {
            ++$calls;

            return ['videos' => [], 'next_cursor' => null, 'has_more' => false];
        });
        $cache = new ArrayAdapter();
        $state = new EmbedRenderState();
        $ownership = new VideoOwnership($client->reveal(), $cache, $state, null, null, $this->stack('203.0.113.9'));
        $provider = new \Scale\VideoOptimizerBundle\Service\VideoListProvider($client->reveal(), $cache, $state, $ownership);

        $errors = 0;
        for ($i = 0; $i < 14; ++$i) {
            $errors += $provider->page(null, null, 'cursor' . $i)['error'] ? 1 : 0;
        }
        self::assertSame(10, $calls);
        self::assertSame(4, $errors);
        $first = $provider->page(null, null, null);
        self::assertFalse($first['error'], 'The first page needs no budget.');
    }

    public function testListCursorsOverBudgetDoNotCallTheApi(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->listVideosPage(\Prophecy\Argument::cetera())->shouldNotBeCalled();
        $ownership = $this->prophesize(VideoOwnership::class);
        $ownership->takeNewLookup()->willReturn(false);
        $state = new EmbedRenderState();

        $page = (new \Scale\VideoOptimizerBundle\Service\VideoListProvider($client->reveal(), new ArrayAdapter(), $state, $ownership->reveal()))->page(null, null, 'abc');

        self::assertTrue($page['error']);
        self::assertTrue($state->isDegraded());
        self::assertTrue($state->isTemporary(), 'A follow-up page that cannot be shown answers 503.');
    }

    public function testTheFirstListPageOutageStaysDegradedButNotTemporary(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->listVideosPage(\Prophecy\Argument::cetera())->willThrow(new VideoOptimizerException('down', 503));
        $state = new EmbedRenderState();

        (new \Scale\VideoOptimizerBundle\Service\VideoListProvider($client->reveal(), new ArrayAdapter(), $state))->page(null, null, null);

        self::assertTrue($state->isDegraded());
        self::assertFalse($state->isTemporary());
    }

    public function testIpv4MappedIpv6ClientsAreCountedPerIpv4Address(): void
    {
        $calls = 0;
        $cache = new ArrayAdapter();
        $client = $this->notFoundClient($calls);
        foreach (['::ffff:203.0.113.7', '::ffff:203.0.113.8'] as $k => $ip) {
            $ownership = new VideoOwnership($client, $cache, null, null, null, $this->stack($ip));
            for ($i = 0; $i < 10; ++$i) {
                $ownership->check(sprintf('00000000-0000-4000-8%03d-%012d', $k, $i));
            }
        }

        self::assertSame(20, $calls, 'Two mapped IPv4 clients have a share each.');
    }

    public function testTheCounterIsOverwrittenInPlace(): void
    {
        $calls = 0;
        $cache = new ArrayAdapter();
        $ownership = new VideoOwnership($this->notFoundClient($calls), $cache, null, null, null, $this->stack('203.0.113.7'));
        $ownership->check(self::UUID);
        $ownership->check('00000000-0000-4000-8000-000000000001');

        $item = $cache->getItem('vo_own_rate_' . intdiv(time(), 60));
        self::assertTrue($item->isHit());
        self::assertSame(2, $item->get());
    }

    public function testARejectedCursorShowsTheFirstPageLikeAnInvalidCursor(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->listVideosPage(null, 'stale-cursor', \Prophecy\Argument::cetera())->willThrow(new VideoOptimizerException('invalid cursor', 400));
        $client->listVideosPage(null, null, \Prophecy\Argument::cetera())->willReturn(['videos' => [
            ['uuid' => self::UUID, 'status' => 'ready', 'title' => 'First'],
        ], 'next_cursor' => null, 'has_more' => false]);
        $state = new EmbedRenderState();

        $page = (new \Scale\VideoOptimizerBundle\Service\VideoListProvider($client->reveal(), new ArrayAdapter(), $state))->page(null, null, 'stale-cursor');

        self::assertFalse($page['error']);
        self::assertSame('First', $page['items'][0]['title']);
        self::assertFalse($state->isTemporary());
        self::assertFalse($state->isDegraded());
    }

    public function testOtherCursorFailuresStayTemporary(): void
    {
        foreach ([429, 503] as $status) {
            $client = $this->prophesize(VideoOptimizerClient::class);
            $client->listVideosPage(\Prophecy\Argument::cetera())->willThrow(new VideoOptimizerException('x', $status));
            $state = new EmbedRenderState();

            $page = (new \Scale\VideoOptimizerBundle\Service\VideoListProvider($client->reveal(), new ArrayAdapter(), $state))->page(null, null, 'abc');

            self::assertTrue($page['error']);
            self::assertTrue($state->isTemporary());
        }
    }

    public function testAnEmbedLookupThatAnswers404DropsTheOwnershipVerdict(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(self::UUID)->willReturn(['status' => 'ready', 'library_id' => self::LIBRARY])->shouldBeCalledTimes(2);
        $client->getEmbed(self::UUID)->willThrow(new VideoOptimizerException('gone', 404));
        $cache = new ArrayAdapter();
        $ownership = new VideoOwnership($client->reveal(), $cache);
        $resolver = new \Scale\VideoOptimizerBundle\Service\VideoOptimizerEmbedResolver($client->reveal(), $cache, null, null, $ownership);

        self::assertSame('ok', $ownership->check(self::UUID));
        $resolver->getSources(self::UUID); // the video was deleted outside the site
        self::assertSame('ok', $ownership->check(self::UUID), 'The second check looks the video up again (getVideo called twice).');
    }

    public function testAnEmbedOutageKeepsTheOwnershipVerdict(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(self::UUID)->willReturn(['status' => 'ready', 'library_id' => self::LIBRARY])->shouldBeCalledTimes(1);
        $client->getEmbed(self::UUID)->willThrow(new VideoOptimizerException('down', 503));
        $cache = new ArrayAdapter();
        $ownership = new VideoOwnership($client->reveal(), $cache);
        $resolver = new \Scale\VideoOptimizerBundle\Service\VideoOptimizerEmbedResolver($client->reveal(), $cache, null, null, $ownership);

        $ownership->check(self::UUID);
        $resolver->getSources(self::UUID);
        $ownership->check(self::UUID);
    }

    public function testALibraryThatIsNotTheTokensIsLoggedOnce(): void
    {
        $client = $this->prophesize(VideoOptimizerClient::class);
        $client->getVideo(\Prophecy\Argument::any())->willThrow(new VideoOptimizerException('not found', 404));
        $client->listLibraries()->willReturn([['id' => '11111111-1111-4111-8111-111111111111']])->shouldBeCalledTimes(1);
        $logger = $this->prophesize(\Psr\Log\LoggerInterface::class);
        $logger->warning(\Prophecy\Argument::containingString('Library ID'), \Prophecy\Argument::any())->shouldBeCalledTimes(1);
        $ownership = new VideoOwnership($client->reveal(), new ArrayAdapter(), null, null, null, null, 30, 10, null, $logger->reveal());

        $ownership->check(self::UUID, '22222222-2222-4222-8222-222222222222');
        $ownership->check('99999999-2222-4333-8444-555555555555', '22222222-2222-4222-8222-222222222222');

        $client->checkProphecyMethodsPredictions();
        $logger->checkProphecyMethodsPredictions();
    }
}
