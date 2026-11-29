<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\Service;

use Psr\Cache\CacheItemPoolInterface;
use Psr\Log\LoggerInterface;
use Scale\VideoOptimizerBundle\Api\VideoOptimizerClient;
use Scale\VideoOptimizerBundle\Api\VideoOptimizerException;
use Symfony\Contracts\Cache\CacheInterface;
use Symfony\Contracts\Cache\ItemInterface;
use Symfony\Contracts\Service\ResetInterface;

/**
 * Snapshot of every video of the token's organization (uuid, library, ready), built from the list endpoint, so a
 * video uuid from the URL can be verified without a per-uuid API call. Stored in the bundle's cache, scoped by
 * token. A snapshot older than twice the refresh interval counts as missing; an incomplete one (truncated by
 * the time or page budget) can confirm a uuid but never rule one out.
 *
 * Refreshed by the console command (system cron or scheduler), by webhooks and admin changes; without a cron
 * the first lookup that finds it due asks for a refresh after the response ({@see requestRefresh()}).
 */
class OwnershipIndex implements ResetInterface
{
    public const DEFAULT_INTERVAL = 15;
    public const MAX_PAGES = 200;
    public const TIME_BUDGET = 20;
    public const LOCK_TTL = 60;
    private const PAGE_TIMEOUT = 15.0;
    private const PAGE_SIZE = 100;
    /** A snapshot is fresh for this many refresh intervals. */
    private const FRESH_INTERVALS = 2;
    /** Seconds a snapshot may be past its interval before a refresh is requested: a cron job at the same interval gets there first. */
    private const DUE_GRACE = 120;

    private bool $refreshWanted = false;
    private bool $forceRefresh = false;
    /** @var array<string, array{built_at: int, complete: bool, v: array<string, string>}|null> */
    private array $memo = [];
    /** @var \Closure(): int */
    private \Closure $clock;

    public function __construct(
        private VideoOptimizerClient $client,
        private CacheInterface $cache,
        private ?SettingsManager $settings = null,
        private int $intervalMinutes = self::DEFAULT_INTERVAL,
        private ?LoggerInterface $logger = null,
        ?\Closure $clock = null, // returns the time in seconds (tests)
    ) {
        $this->clock = $clock ?? static fn (): int => time();
    }

    public function reset(): void
    {
        $this->memo = [];
        $this->refreshWanted = false;
        $this->forceRefresh = false;
    }

    public function getInterval(): int
    {
        return $this->intervalMinutes;
    }

    /**
     * What the snapshot says about a uuid. Null: ask the API (no fresh snapshot, or an incomplete one that does
     * not contain the uuid). Asking for a lookup also notes that the snapshot is due for a refresh.
     *
     * @return array{state: string, library: ?string, ready: bool}|null state is "found" or "missing"
     */
    public function lookup(string $uuid): ?array
    {
        $uuid = strtolower($uuid);
        // The tiny meta entry decides freshness; the snapshot itself is only loaded when it is needed.
        $meta = $this->readMeta();
        $age = null === $meta ? null : ($this->clock)() - $meta['built_at'];
        if (null === $age || $age >= $this->intervalMinutes * 60 + self::DUE_GRACE) {
            $this->requestRefresh();
        }
        if (null === $age || $age >= $this->intervalMinutes * 60 * self::FRESH_INTERVALS) {
            return null;
        }
        // Changes since the snapshot was built (webhooks, admin actions) win over the snapshot.
        $delta = $this->readDelta($uuid);
        if (null !== $delta) {
            return $this->describe($delta['e']);
        }
        $snapshot = $this->load();
        if (null === $snapshot) {
            return null;
        }
        if (isset($snapshot['v'][$uuid])) {
            return $this->describe($snapshot['v'][$uuid]);
        }

        return $snapshot['complete'] ? ['state' => 'missing', 'library' => null, 'ready' => false] : null;
    }

    /**
     * @return array{state: string, library: ?string, ready: bool}
     */
    private function describe(?string $entry): array
    {
        if (null === $entry) {
            return ['state' => 'missing', 'library' => null, 'ready' => false];
        }
        $library = substr($entry, 1);

        return ['state' => 'found', 'library' => '' !== $library ? $library : null, 'ready' => '1' === $entry[0]];
    }

    /**
     * @return array{exists: bool, count: int, built_at: ?int, complete: bool, fresh: bool, interval: int}
     */
    public function status(): array
    {
        $meta = $this->readMeta();
        $builtAt = $meta['built_at'] ?? null;

        return [
            'exists' => null !== $builtAt,
            'count' => $meta['count'] ?? 0,
            'built_at' => $builtAt,
            'complete' => $meta['complete'] ?? false,
            'fresh' => null !== $builtAt && ($this->clock)() - $builtAt < $this->intervalMinutes * 60 * self::FRESH_INTERVALS,
            'interval' => $this->intervalMinutes,
        ];
    }

    /**
     * Rebuilds the snapshot from the list endpoint. One build at a time; a failure keeps the previous snapshot.
     *
     * @return array{ok: bool, locked: bool, count: int, complete: bool, pages: int, message: ?string}
     */
    public function build(): array
    {
        $lock = $this->acquireLock();
        if (null === $lock) {
            return ['ok' => false, 'locked' => true, 'count' => 0, 'complete' => false, 'pages' => 0, 'message' => 'Another build is running.'];
        }
        $started = ($this->clock)();
        $deadline = $this->microtime() + self::TIME_BUDGET;
        $entries = [];
        $pages = 0;
        $complete = false;
        $cursor = null;
        try {
            while ($pages < self::MAX_PAGES) {
                // A page may take 15 s at most: with the 20 s budget a build ends well below the lock's 60 s.
                $page = $this->client->listVideosPage(null, $cursor, self::PAGE_SIZE, null, self::PAGE_TIMEOUT);
                ++$pages;
                if (!$page['valid']) {
                    throw new \UnexpectedValueException('The video list has an unexpected shape.');
                }
                foreach ($page['videos'] as $video) {
                    $uuid = VideoListProvider::uuid(\is_string($video['uuid'] ?? null) ? $video['uuid'] : null);
                    if (null !== $uuid) {
                        $entries[$uuid] = self::encode($video['library_id'] ?? null, 'ready' === ($video['status'] ?? null));
                    }
                }
                if (!$page['has_more'] || null === $page['next_cursor']) {
                    $complete = true;
                    break;
                }
                $cursor = $page['next_cursor'];
                if ($this->microtime() >= $deadline) {
                    break;
                }
            }
        } catch (\Throwable $e) {
            $this->releaseLock($lock);
            $this->logger?->warning('VideoOptimizer ownership index: build failed, the previous snapshot is kept.', ['error' => $e->getMessage()]);

            return ['ok' => false, 'locked' => false, 'count' => 0, 'complete' => false, 'pages' => $pages, 'message' => $e->getMessage()];
        }
        if (!$complete) {
            $this->logger?->warning('VideoOptimizer ownership index: the build was cut off (time or page budget); unknown uuids are looked up one by one.', ['videos' => \count($entries)]);
        }
        $merged = $this->mergeDeltas($entries, $started);
        // Snapshot first, then the meta that makes it count, and only then the deltas are pruned: a failed
        // store keeps the previous snapshot and every delta.
        if (!$this->write(['built_at' => $started, 'complete' => $complete, 'v' => $merged['entries']])) {
            $this->releaseLock($lock);
            $this->logger?->warning('VideoOptimizer ownership index: the snapshot could not be stored (cache size limit or error); the previous one stays.');

            return ['ok' => false, 'locked' => false, 'count' => 0, 'complete' => false, 'pages' => $pages, 'message' => 'The snapshot could not be stored in the cache.'];
        }
        $this->pruneDeltas($merged['prune']);
        $entries = $merged['entries'];
        $this->releaseLock($lock);

        return ['ok' => true, 'locked' => false, 'count' => \count($entries), 'complete' => $complete, 'pages' => $pages, 'message' => null];
    }

    /**
     * Notes that a refresh is wanted; {@see refreshIfRequested()} runs it after the response.
     */
    public function requestRefresh(bool $force = false): void
    {
        $this->refreshWanted = true;
        $this->forceRefresh = $this->forceRefresh || $force;
    }

    /**
     * Runs a requested refresh: at most once per interval (a forced one, after a reprocess, always), and only
     * with a token. Meant for kernel.terminate, never for a visitor's request.
     */
    public function refreshIfRequested(): void
    {
        if (!$this->refreshWanted) {
            return;
        }
        $force = $this->forceRefresh;
        $this->refreshWanted = false;
        $this->forceRefresh = false;
        try {
            if (null !== $this->settings && null === $this->settings->getApiToken()) {
                return;
            }
            if (!$force && !$this->claimAttempt()) {
                return;
            }
            $this->build();
        } catch (\Throwable $e) {
            $this->logger?->warning('VideoOptimizer ownership index: refresh failed.', ['error' => $e->getMessage()]);
        }
    }

    /**
     * Records one video's change (webhook, admin action) in a delta of its own; lookups read it before the
     * snapshot and a build merges it, so neither a parallel change nor a running build loses it.
     */
    public function upsert(string $uuid, ?string $libraryId, bool $ready): void
    {
        $uuid = VideoListProvider::uuid($uuid);
        if (null !== $uuid && $this->tracking()) {
            $this->writeDelta($uuid, self::encode($libraryId, $ready));
        }
    }

    /**
     * Only a full API video counts (uuid, string status): the poster and thumbnail endpoints answer something else.
     *
     * @param array<string, mixed> $video an API video (uuid, library_id, status)
     */
    public function upsertFromVideo(array $video): void
    {
        $uuid = $video['uuid'] ?? $video['id'] ?? null;
        if (\is_string($uuid) && \is_string($video['status'] ?? null)) {
            $this->upsert($uuid, \is_string($video['library_id'] ?? null) ? $video['library_id'] : null, 'ready' === $video['status']);
        }
    }

    /**
     * Fetches one video and records it (404: removes it). Best effort: a failed fetch leaves the entry as is.
     */
    public function refreshVideo(string $uuid): void
    {
        if (!$this->tracking()) {
            return;
        }
        try {
            $this->upsertFromVideo($this->client->getVideo($uuid) + ['uuid' => $uuid]);
        } catch (VideoOptimizerException $e) {
            if (404 === $e->getStatusCode()) {
                $this->remove($uuid);
            }
        } catch (\Throwable) {
            // The next refresh corrects it.
        }
    }

    public function remove(string $uuid): void
    {
        $uuid = VideoListProvider::uuid($uuid);
        if (null !== $uuid && $this->tracking()) {
            $this->writeDelta($uuid, null);
        }
    }

    /**
     * Drops every video of a deleted library.
     *
     * @return list<string> the uuids that were dropped
     */
    public function removeLibrary(string $libraryId): array
    {
        $library = strtolower($libraryId);
        $snapshot = $this->load();
        if (null === $snapshot || '' === $library) {
            return [];
        }
        $entries = $snapshot['v'];
        foreach (array_keys($this->readList()) as $uuid) {
            $delta = $this->readDelta($uuid);
            if (null !== $delta) {
                $entries[$uuid] = $delta['e'] ?? '0';
                if (null === $delta['e']) {
                    unset($entries[$uuid]);
                }
            }
        }
        $now = ($this->clock)();
        $list = $this->readList();
        $dropped = [];
        foreach ($entries as $uuid => $entry) {
            if (substr($entry, 1) === $library) {
                $this->writeDelta($uuid, null, false);
                $list[$uuid] = $now;
                $dropped[] = $uuid;
            }
        }
        $this->put($this->key('vo_idx_dl_'), $list, $this->deltaTtl());

        return $dropped;
    }

    /**
     * Changes are recorded while a snapshot exists or a build runs (it merges them).
     */
    private function tracking(): bool
    {
        return null !== $this->readMeta() || $this->lockHeld();
    }

    private function deltaTtl(): int
    {
        return $this->intervalMinutes * 60 * self::FRESH_INTERVALS + 600;
    }

    private function deltaKey(string $uuid): string
    {
        return $this->key('vo_idx_d_') . '_' . $uuid;
    }

    private function writeDelta(string $uuid, ?string $entry, bool $list = true): void
    {
        $now = ($this->clock)();
        $this->put($this->deltaKey($uuid), ['t' => $now, 'e' => $entry], $this->deltaTtl());
        if (!$list) {
            return;
        }
        // The list only tells a build which deltas to merge; a change lost from it is still read by lookups.
        $list = $this->readList();
        $list[$uuid] = $now;
        $this->put($this->key('vo_idx_dl_'), $list, $this->deltaTtl());
    }

    /**
     * @return array{t: int, e: ?string}|null
     */
    private function readDelta(string $uuid): ?array
    {
        try {
            /** @var mixed $delta */
            $delta = $this->cache->get($this->deltaKey($uuid), static function (ItemInterface $item, bool &$save): mixed {
                $save = false;

                return null;
            });
        } catch (\Throwable) {
            return null;
        }

        return \is_array($delta) && \is_int($delta['t'] ?? null) && (null === $delta['e'] || \is_string($delta['e'])) ? ['t' => $delta['t'], 'e' => $delta['e']] : null;
    }

    /**
     * @return array<string, int>
     */
    private function readList(): array
    {
        try {
            /** @var mixed $list */
            $list = $this->cache->get($this->key('vo_idx_dl_'), static function (ItemInterface $item, bool &$save): mixed {
                $save = false;

                return null;
            });
        } catch (\Throwable) {
            return [];
        }

        /** @var array<string, int> $result */
        $result = \is_array($list) ? array_filter($list, '\is_int') : [];

        return $result;
    }

    /**
     * Applies the changes made since the build started (the list it read may predate them), then prunes the
     * deltas: everything older than the build is in the list it read.
     *
     * @param array<string, string> $entries
     *
     * @return array{entries: array<string, string>, prune: array<string, int>}
     */
    private function mergeDeltas(array $entries, int $started): array
    {
        $prune = [];
        foreach ($this->readList() as $uuid => $time) {
            $delta = $this->readDelta($uuid);
            if (null === $delta) {
                $prune[$uuid] = $time;
                continue;
            }
            if ($delta['t'] >= $started) {
                if (null === $delta['e']) {
                    unset($entries[$uuid]);
                } else {
                    $entries[$uuid] = $delta['e'];
                }
                continue; // stays: it may be newer than what the listing showed, until a later build prunes it
            }
            $prune[$uuid] = $delta['t']; // older than the build: the listing reflects it
        }

        return ['entries' => $entries, 'prune' => $prune];
    }

    /**
     * Removes deltas the stored snapshot already contains (only if not changed again meanwhile).
     *
     * @param array<string, int> $prune uuid => the delta's time when it was read
     */
    private function pruneDeltas(array $prune): void
    {
        $list = $this->readList();
        foreach ($prune as $uuid => $time) {
            $delta = $this->readDelta($uuid);
            if (null !== $delta && $delta['t'] !== $time) {
                continue; // changed again since: keep it
            }
            try {
                $this->cache->delete($this->deltaKey($uuid));
            } catch (\Throwable) {
            }
            unset($list[$uuid]);
        }
        $this->put($this->key('vo_idx_dl_'), $list, $this->deltaTtl());
    }

    protected function microtime(): float
    {
        return microtime(true);
    }

    private static function encode(mixed $libraryId, bool $ready): string
    {
        return ($ready ? '1' : '0') . (\is_string($libraryId) ? strtolower($libraryId) : '');
    }

    /**
     * @return array{built_at: int, complete: bool, v: array<string, string>}|null
     */
    private function load(): ?array
    {
        $key = $this->key('vo_idx_v1_');
        if (\array_key_exists($key, $this->memo)) {
            return $this->memo[$key];
        }
        try {
            /** @var mixed $data */
            $data = $this->cache->get($key, static function (ItemInterface $item, bool &$save): mixed {
                $save = false;

                return null;
            });
        } catch (\Throwable) {
            $data = null;
        }
        $valid = \is_array($data) && \is_int($data['built_at'] ?? null) && \is_bool($data['complete'] ?? null) && \is_array($data['v'] ?? null);

        /** @var array{built_at: int, complete: bool, v: array<string, string>}|null $snapshot */
        $snapshot = $valid ? $data : null;
        // A snapshot the meta does not vouch for (a failed or partial store) does not count.
        if (null !== $snapshot && ($this->readMeta()['built_at'] ?? null) !== $snapshot['built_at']) {
            $snapshot = null;
        }

        return $this->memo[$key] = $snapshot;
    }

    /**
     * @param array{built_at: int, complete: bool, v: array<string, string>} $snapshot
     */
    private function write(array $snapshot): bool
    {
        $key = $this->key('vo_idx_v1_');
        unset($this->memo[$key]);
        if (!$this->put($key, $snapshot)) {
            return false;
        }
        $this->memo[$key] = $snapshot;

        return $this->put($this->key('vo_idx_meta_'), ['built_at' => $snapshot['built_at'], 'complete' => $snapshot['complete'], 'count' => \count($snapshot['v'])]);
    }

    /**
     * @return array{built_at: int, complete: bool, count: int}|null
     */
    private function readMeta(): ?array
    {
        try {
            /** @var mixed $meta */
            $meta = $this->cache->get($this->key('vo_idx_meta_'), static function (ItemInterface $item, bool &$save): mixed {
                $save = false;

                return null;
            });
        } catch (\Throwable) {
            return null;
        }

        return \is_array($meta) && \is_int($meta['built_at'] ?? null) && \is_bool($meta['complete'] ?? null) && \is_int($meta['count'] ?? null)
            ? ['built_at' => $meta['built_at'], 'complete' => $meta['complete'], 'count' => $meta['count']]
            : null;
    }

    private function put(string $key, mixed $value, ?int $ttl = null): bool
    {
        try {
            if ($this->cache instanceof CacheItemPoolInterface) {
                $item = $this->cache->getItem($key);
                $item->set($value)->expiresAfter($ttl);
                if (!$this->cache->save($item)) {
                    $this->logger?->warning('VideoOptimizer ownership index: the cache did not store an entry (item size limit?).', ['key' => $key]);

                    return false;
                }

                return true;
            }
            $this->cache->delete($key);
            $this->cache->get($key, static function (ItemInterface $item) use ($value, $ttl): mixed {
                $item->expiresAfter($ttl);

                return $value;
            });

            return true;
        } catch (\Throwable $e) {
            $this->logger?->warning('VideoOptimizer ownership index: could not store an entry.', ['error' => $e->getMessage()]);

            return false;
        }
    }

    /**
     * @return string|null the lock's token, null when another build holds it
     */
    private function acquireLock(): ?string
    {
        $token = bin2hex(random_bytes(8));
        $won = false;
        try {
            $held = $this->cache->get($this->key('vo_idx_lock_'), static function (ItemInterface $item) use (&$won, $token): string {
                $won = true;
                $item->expiresAfter(self::LOCK_TTL);

                return $token;
            });
        } catch (\Throwable) {
            return null;
        }

        return $won && $held === $token ? $token : null;
    }

    /**
     * Reads an entry without computing or storing anything.
     */
    private function peek(string $key): mixed
    {
        /** @var mixed $value */
        $value = $this->cache->get($key, static function (ItemInterface $item, bool &$save): mixed {
            $save = false;

            return null;
        });

        return $value;
    }

    private function lockHeld(): bool
    {
        try {
            return null !== $this->peek($this->key('vo_idx_lock_'));
        } catch (\Throwable) {
            return false;
        }
    }

    /**
     * Releases the lock only when it is still ours (it may have expired and been taken by another build).
     */
    private function releaseLock(string $token): void
    {
        try {
            if ($this->peek($this->key('vo_idx_lock_')) === $token) {
                $this->cache->delete($this->key('vo_idx_lock_'));
            }
        } catch (\Throwable) {
            // expires after LOCK_TTL anyway
        }
    }

    private function claimAttempt(): bool
    {
        return $this->claim($this->key('vo_idx_attempt_'), $this->intervalMinutes * 60);
    }

    private function claim(string $key, int $ttl): bool
    {
        $new = false;
        try {
            $this->cache->get($key, static function (ItemInterface $item) use (&$new, $ttl): int {
                $new = true;
                $item->expiresAfter($ttl);

                return 1;
            });
        } catch (\Throwable) {
            return false;
        }

        return $new;
    }

    /**
     * Snapshots belong to the token that built them.
     */
    private function key(string $prefix): string
    {
        $token = null === $this->settings ? null : $this->settings->getApiToken();

        return $prefix . substr(sha1((string) $token), 0, 12);
    }
}
