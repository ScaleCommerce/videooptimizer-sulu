<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\Service;

use Scale\VideoOptimizerBundle\Api\VideoOptimizerClient;
use Scale\VideoOptimizerBundle\Api\VideoOptimizerException;
use Symfony\Contracts\Cache\CacheInterface;
use Symfony\Contracts\Cache\ItemInterface;

/**
 * One page of finished videos for the video list block, cached briefly so a busy page does not call the
 * list endpoint on every render. Input is validated here, so a hand-edited query string cannot reach the API.
 */
class VideoListProvider
{
    public const MAX_PAGE_SIZE = 24;
    public const DEFAULT_PAGE_SIZE = 12;

    public const TTL = 120;

    /** API pages read per render while looking for ready videos. */
    public const MAX_API_CALLS = 3;

    public function __construct(
        private VideoOptimizerClient $client,
        private CacheInterface $cache,
        private ?EmbedRenderState $renderState = null,
        private ?VideoOwnership $ownership = null,
    ) {
    }

    /**
     * @return array{items: list<array{uuid: string, title: string, poster: ?string, duration: ?int}>, next: ?string, error: bool}
     */
    public function page(?string $libraryId, ?string $tags, ?string $cursor, int $limit = self::DEFAULT_PAGE_SIZE): array
    {
        if (null !== $libraryId && '' !== trim($libraryId) && null === self::uuid($libraryId)) {
            // A mistyped library must not fall back to listing every library of the organization.
            return ['items' => [], 'next' => null, 'error' => false];
        }
        $libraryId = self::uuid($libraryId);
        // The API's cursor is opaque but base64-shaped; anything else is dropped (first page).
        $cursor = null !== $cursor && 1 === preg_match('#^[A-Za-z0-9_=+/.:-]{1,200}$#D', $cursor) ? $cursor : null;
        $tags = null !== $tags && '' !== trim($tags) ? mb_substr(trim($tags), 0, 200) : null;
        $limit = max(1, min($limit, self::MAX_PAGE_SIZE));
        // Cached for TTL seconds: the reverse proxy must not keep the page longer than the list it shows.
        $this->renderState?->capLifetime(self::TTL);

        try {
            /** @var array{items: list<array{uuid: string, title: string, poster: ?string, duration: ?int}>, next: ?string} $page */
            $page = $this->cache->get(
                'vo_list_v1_' . sha1(json_encode([$libraryId, $tags, $cursor, $limit], \JSON_THROW_ON_ERROR)),
                function (ItemInterface $item) use ($libraryId, $tags, $cursor, $limit): array {
                    // A cursor comes from the URL: every new value is a cache miss, so it shares the lookup budget.
                    if (null !== $cursor && null !== $this->ownership && !$this->ownership->takeNewLookup()) {
                        throw new \RuntimeException('Lookup budget used up.');
                    }
                    $item->expiresAfter(self::TTL);

                    // Videos that are still processing or failed are skipped; keep reading API pages (at most
                    // MAX_API_CALLS per render) so the page is not empty while older ready videos exist.
                    $items = [];
                    $next = null;
                    $pageCursor = $cursor;
                    for ($call = 0; $call < self::MAX_API_CALLS; ++$call) {
                        // Ask only for what is still missing: the page never exceeds its size and the next cursor is exact.
                        $response = $this->client->listVideosPage($libraryId, $pageCursor, $limit - \count($items), $tags);
                        $items = array_merge($items, self::items($response['videos']));
                        $this->seedOwnership($response['videos']);
                        $next = $response['has_more'] ? $response['next_cursor'] : null;
                        if (null === $next || \count($items) >= $limit) {
                            break;
                        }
                        $pageCursor = $next;
                    }

                    return ['items' => $items, 'next' => $next];
                },
            );
        } catch (\Throwable $e) {
            if (null !== $cursor && $e instanceof VideoOptimizerException && 400 === $e->getStatusCode()) {
                // The API rejects the cursor (outdated, crafted): same as an invalid one, the first page.
                return $this->page($libraryId, $tags, null, $limit);
            }
            // Nothing is cached for a failure; the page is rendered without the list and must not be kept long.
            $this->renderState?->markDegraded();
            if (null !== $cursor) {
                // A follow-up page (cursor from the URL) that cannot be shown right now answers 503, not a cacheable empty list.
                $this->renderState?->markTemporary();
            }

            return ['items' => [], 'next' => null, 'error' => true];
        }

        return $page + ['error' => false];
    }

    /**
     * The list call is authenticated with the site's token: every ready video in it is ours, so the detail page
     * a card links to needs no lookup of its own.
     *
     * @param array<int, array<string, mixed>> $videos
     */
    private function seedOwnership(array $videos): void
    {
        if (null === $this->ownership) {
            return;
        }
        foreach ($videos as $video) {
            if ('ready' === ($video['status'] ?? null) && \is_string($video['uuid'] ?? null)) {
                $this->ownership->remember($video['uuid'], \is_string($video['library_id'] ?? null) ? $video['library_id'] : null);
            }
        }
    }

    /**
     * @param array<int, array<string, mixed>> $videos
     *
     * @return list<array{uuid: string, title: string, poster: ?string, duration: ?int}>
     */
    private static function items(array $videos): array
    {
        $items = [];
        foreach ($videos as $video) {
            $uuid = self::uuid(\is_string($video['uuid'] ?? null) ? $video['uuid'] : null);
            if (null === $uuid || 'ready' !== ($video['status'] ?? null)) {
                continue;
            }
            $poster = $video['poster_url'] ?? $video['thumbnail_url'] ?? null;
            $items[] = [
                'uuid' => $uuid,
                'title' => \is_string($video['title'] ?? null) ? $video['title'] : '',
                'poster' => \is_string($poster) && 1 === preg_match('#^https://#i', $poster) ? $poster : null,
                'duration' => \is_numeric($video['duration'] ?? null) && (int) $video['duration'] > 0 ? (int) $video['duration'] : null,
            ];
        }

        return $items;
    }

    public static function uuid(?string $value): ?string
    {
        if (null === $value) {
            return null;
        }
        $value = strtolower(trim($value));

        return 1 === preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/D', $value) ? $value : null;
    }
}
