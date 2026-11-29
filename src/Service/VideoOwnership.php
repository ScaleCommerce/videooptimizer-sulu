<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\Service;

use Scale\VideoOptimizerBundle\Api\VideoOptimizerClient;
use Scale\VideoOptimizerBundle\Api\VideoOptimizerException;
use Sulu\Bundle\HttpCacheBundle\ReferenceStore\ReferenceStoreInterface;
use Psr\Cache\CacheItemPoolInterface;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Contracts\Cache\CacheInterface;
use Symfony\Contracts\Cache\ItemInterface;

/**
 * Decides whether a video named in a URL (`?vo_video=`) may be shown: the public embed would play any video of
 * any organization, so the uuid is checked with the site's own token (`GET /videos/{uuid}` answers 404 for
 * videos of other organizations and unknown ones) and, when the block names a library, against its membership.
 * Until a video is verified nothing about it (title, poster, JSON-LD) is rendered.
 */
class VideoOwnership
{
    public const OK = 'ok';
    public const MISSING = 'missing';
    public const UNAVAILABLE = 'unavailable';
    /** Internal: owned but not ready yet; check() reports it as unavailable. */
    private const PENDING = 'pending';

    /** Verified, ready videos; webhooks and admin changes of the video drop the verdict earlier. */
    private const TTL_OK = 86400;
    /** Unknown and foreign videos, so a guessed uuid costs one API call per five minutes at most. */
    private const TTL_MISSING = 300;
    /** Videos that are not ready yet. */
    private const TTL_PENDING = 60;

    /** New (uncached) uuids that may be looked up per minute, site-wide; beyond that: not found, no API call. */
    public const MAX_NEW_PER_MINUTE = 30;

    /** The share of that pool one client (IPv4 address or IPv6 /64) may use per minute. */
    public const MAX_NEW_PER_CLIENT_PER_MINUTE = 10;

    public function __construct(
        private VideoOptimizerClient $client,
        private CacheInterface $cache,
        private ?EmbedRenderState $renderState = null,
        private ?SettingsManager $settings = null,
        private ?ReferenceStoreInterface $referenceStore = null,
        private ?RequestStack $requestStack = null,
    ) {
    }

    /**
     * Drops the remembered verdict of a video (webhook, change or deletion in the admin).
     */
    public function forget(string $uuid): void
    {
        try {
            $this->cache->delete($this->key($uuid));
        } catch (\Throwable) {
            // Best effort: the verdict expires on its own.
        }
    }

    /**
     * Records that a video is ours and ready, from a token-authenticated list result: a link from the list to
     * the detail page then needs no lookup.
     */
    public function remember(string $uuid, ?string $libraryId): void
    {
        $uuid = VideoListProvider::uuid($uuid);
        if (null === $uuid) {
            return;
        }
        $library = null !== $libraryId ? strtolower($libraryId) : null;
        try {
            $key = $this->key($uuid);
            $this->cache->delete($key);
            $this->cache->get($key, static function (ItemInterface $item) use ($library): array {
                $item->expiresAfter(self::TTL_OK);

                return ['state' => self::OK, 'library' => $library];
            });
        } catch (\Throwable) {
            // Best effort.
        }
    }

    /**
     * Verdicts belong to the token that was used: a changed token never reuses them.
     */
    private function key(string $uuid): string
    {
        $token = null === $this->settings ? null : $this->settings->getApiToken();

        return 'vo_own_v1_' . substr(sha1((string) $token), 0, 12) . '_' . $uuid;
    }

    /**
     * @return string one of OK, MISSING, UNAVAILABLE
     */
    public function check(string $uuid, ?string $libraryId = null): string
    {
        $uuid = VideoListProvider::uuid($uuid);
        if (null === $uuid) {
            return self::MISSING;
        }
        $library = null;
        if (null !== $libraryId && '' !== trim($libraryId)) {
            $library = VideoListProvider::uuid($libraryId);
            if (null === $library) {
                return self::MISSING; // a mistyped library must not widen the check
            }
        }

        try {
            /** @var array{state: string, library: ?string} $entry */
            $entry = $this->cache->get($this->key($uuid), function (ItemInterface $item, bool &$save) use ($uuid): array {
                if (!$this->takeNewLookup()) {
                    // Not a verdict: the page must not be cached as "not found" for long.
                    $save = false;

                    return ['state' => self::UNAVAILABLE, 'library' => null];
                }

                try {
                    $video = $this->client->getVideo($uuid);
                } catch (VideoOptimizerException $e) {
                    if (404 === $e->getStatusCode()) {
                        $item->expiresAfter(self::TTL_MISSING);

                        return ['state' => self::MISSING, 'library' => null];
                    }
                    // Outage, rejected token, rate limit …: not a verdict, so nothing is remembered.
                    $save = false;

                    return ['state' => self::UNAVAILABLE, 'library' => null];
                }

                $ready = 'ready' === ($video['status'] ?? null);
                $item->expiresAfter($ready ? self::TTL_OK : self::TTL_PENDING);
                $videoLibrary = \is_string($video['library_id'] ?? null) ? strtolower($video['library_id']) : null;

                return ['state' => $ready ? self::OK : self::PENDING, 'library' => $videoLibrary];
            });
        } catch (\Throwable) {
            $entry = ['state' => self::UNAVAILABLE, 'library' => null];
        }

        if (self::PENDING === $entry['state']) {
            // The page is tagged with the video, so its video.ready webhook invalidates it; until then it is short-lived.
            $this->referenceStore?->add($uuid, 'video_optimizer');
            $this->renderState?->markDegraded();
            $this->renderState?->markTemporary();

            return self::UNAVAILABLE;
        }
        if (self::UNAVAILABLE === $entry['state']) {
            $this->renderState?->markDegraded();
            $this->renderState?->markTemporary();

            return self::UNAVAILABLE;
        }
        if (self::OK === $entry['state'] && null !== $library && $entry['library'] !== $library) {
            return self::MISSING;
        }

        return $entry['state'];
    }

    /**
     * Counts one uncached lookup in the current minute; false once the site-wide budget or the share of the
     * requesting client is used up. A client over its share does not consume the pool.
     */
    public function takeNewLookup(): bool
    {
        $minute = intdiv(time(), 60);
        $poolKey = 'vo_own_rate_' . $minute;
        $clientKey = null;
        $client = $this->clientKey();
        if (null !== $client) {
            $clientKey = 'vo_own_rate_c_' . $client . '_' . $minute;
        }
        try {
            if (null !== $clientKey && $this->count($clientKey) >= self::MAX_NEW_PER_CLIENT_PER_MINUTE) {
                return false;
            }
            $pool = $this->count($poolKey);
            if ($pool >= self::MAX_NEW_PER_MINUTE) {
                return false;
            }
            $this->store($poolKey, $pool + 1);
            if (null !== $clientKey) {
                $this->store($clientKey, $this->count($clientKey) + 1);
            }
        } catch (\Throwable) {
            // Without a working counter the cache is broken anyway; do not block the page on it.
        }

        return true;
    }

    private function count(string $key): int
    {
        return (int) $this->cache->get($key, static function (ItemInterface $item): int {
            $item->expiresAfter(120);

            return 0;
        });
    }

    private function store(string $key, int $count): void
    {
        if ($this->cache instanceof CacheItemPoolInterface) {
            // Overwrite in place: delete() + get() could reset a counter that another request just raised.
            $item = $this->cache->getItem($key);
            $item->set($count)->expiresAfter(120);
            $this->cache->save($item);

            return;
        }
        $this->cache->delete($key);
        $this->cache->get($key, static function (ItemInterface $item) use ($count): int {
            $item->expiresAfter(120);

            return $count;
        });
    }

    /**
     * Hash of the client address (trusted-proxy aware, via Request::getClientIp()); IPv6 by its /64 prefix.
     */
    private function clientKey(): ?string
    {
        $ip = $this->requestStack?->getMainRequest()?->getClientIp();
        if (null === $ip || '' === $ip) {
            return null;
        }
        if (str_contains($ip, ':')) {
            $packed = @inet_pton($ip);
            if (false !== $packed && 16 === \strlen($packed)) {
                if (str_starts_with($packed, str_repeat("\0", 10) . "\xff\xff")) {
                    // IPv4-mapped (dual-stack socket): the client is the IPv4 address, not a shared /64.
                    $ip = (string) inet_ntop(substr($packed, 12));
                } else {
                    $ip = bin2hex(substr($packed, 0, 8)) . '/64';
                }
            }
        }

        return substr(sha1($ip), 0, 16);
    }
}
