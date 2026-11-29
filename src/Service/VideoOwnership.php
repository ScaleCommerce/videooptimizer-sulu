<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\Service;

use Psr\Log\LoggerInterface;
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
        private int $budgetSite = self::MAX_NEW_PER_MINUTE,
        private int $budgetClient = self::MAX_NEW_PER_CLIENT_PER_MINUTE,
        private ?OwnershipIndex $index = null,
        private ?LoggerInterface $logger = null,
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
     * The video is gone (its embed answered 404 although it was verified): drop the verdict and the index entry.
     */
    public function markDeleted(string $uuid): void
    {
        $this->forget($uuid);
        $this->index?->remove($uuid);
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
        $verdict = $this->decide($uuid, $libraryId);
        if (self::MISSING === $verdict && null !== $libraryId && '' !== trim($libraryId)) {
            $this->warnIfLibraryIsUnknown($libraryId);
        }

        return $verdict;
    }

    /**
     * A detail block whose Library ID is not one of the token's libraries answers "not found" for every video:
     * log that once per ten minutes (the library list is cached for that long) so a mistyped ID is found.
     */
    private function warnIfLibraryIsUnknown(string $libraryId): void
    {
        if (null === $this->logger) {
            return;
        }
        $library = strtolower(trim($libraryId));
        try {
            /** @var list<string> $ids */
            $ids = $this->cache->get('vo_libs_v1_' . substr(sha1((string) $this->settings?->getApiToken()), 0, 12), function (ItemInterface $item): array {
                $item->expiresAfter(600);
                $ids = [];
                foreach ($this->client->listLibraries() as $row) {
                    if (\is_string($row['id'] ?? null)) {
                        $ids[] = strtolower($row['id']);
                    }
                }

                return $ids;
            });
        } catch (\Throwable) {
            return; // cannot tell: no warning
        }
        if ([] !== $ids && !\in_array($library, $ids, true)) {
            $logger = $this->logger;
            try {
                $this->cache->get('vo_libwarn_v1_' . $library, static function (ItemInterface $item) use ($logger, $library): bool {
                    $item->expiresAfter(600); // once per ten minutes
                    $logger->warning('A VideoOptimizer video detail block names the Library ID "{library}", which is not one of the token\'s libraries: every video detail URL answers "not found".', ['library' => $library]);

                    return true;
                });
            } catch (\Throwable) {
                // Logging is best effort.
            }
        }
    }

    private function decide(string $uuid, ?string $libraryId): string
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

        // A fresh snapshot of the organization's videos answers without an API call: not in a complete snapshot
        // means not ours. Without one (first install, refresh failing) the per-uuid lookup below stays.
        $known = $this->index?->lookup($uuid);
        if (null === $known) {
            $entry = $this->lookup($uuid);
        } elseif ('missing' === $known['state']) {
            // A verdict "ok" (seeded by a list page, e.g. a video newer than the snapshot) beats the index miss;
            // read from the cache only: no lookup, no budget, no API call.
            $seeded = $this->peekVerdict($uuid);
            if (null === $seeded) {
                // Not found, but the snapshot may be a few minutes behind: a short page lifetime, and the page is
                // tagged so that the video's webhook makes it appear.
                $this->renderState?->capLifetime(self::TTL_MISSING);
                $this->referenceStore?->add($uuid, 'video_optimizer');

                return self::MISSING;
            }
            $entry = $seeded;
        } elseif ($known['ready']) {
            $entry = ['state' => self::OK, 'library' => $known['library']];
        } else {
            // Not ready according to the snapshot: the per-uuid lookup (budgeted, remembered for a minute) decides,
            // so a video is playable shortly after it is ready even without a webhook.
            $entry = $this->lookup($uuid);
        }

        return $this->verdict($uuid, $library, $entry);
    }

    /**
     * The remembered positive verdict, read without computing anything.
     *
     * @return array{state: string, library: ?string}|null
     */
    private function peekVerdict(string $uuid): ?array
    {
        try {
            /** @var mixed $entry */
            $entry = $this->cache->get($this->key($uuid), static function (ItemInterface $item, bool &$save): mixed {
                $save = false;

                return null;
            });
        } catch (\Throwable) {
            return null;
        }

        return \is_array($entry) && self::OK === ($entry['state'] ?? null) ? ['state' => self::OK, 'library' => \is_string($entry['library'] ?? null) ? $entry['library'] : null] : null;
    }

    /**
     * @return array{state: string, library: ?string}
     */
    private function lookup(string $uuid): array
    {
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

        return $entry;
    }

    /**
     * @param array{state: string, library: ?string} $entry
     */
    private function verdict(string $uuid, ?string $library, array $entry): string
    {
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
            if (null !== $clientKey && $this->count($clientKey) >= $this->budgetClient) {
                return false;
            }
            $pool = $this->count($poolKey);
            if ($pool >= $this->budgetSite) {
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
