<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\Service;

use Symfony\Contracts\Service\ResetInterface;

/**
 * Request-scoped flag: an embed lookup failed or returned a video without playable sources while
 * the page was rendered. The page must then not stay in the HTTP cache for its full lifetime
 * (see EmbedPageCacheListener).
 */
class EmbedRenderState implements ResetInterface
{
    private bool $degraded = false;

    private ?int $maxLifetime = null;
    private bool $temporary = false;
    private bool $notFound = false;
    private bool $videoShown = false;

    /**
     * The page shows a temporary state (e.g. a video that is unavailable right now): it answers 503 with
     * Retry-After, never noindex.
     */
    public function markTemporary(): void
    {
        $this->temporary = true;
    }

    public function isTemporary(): bool
    {
        return $this->temporary;
    }

    /**
     * The page shows a verified "not found" for a video named in the URL: it answers 404 with `X-Robots-Tag: noindex`,
     * so random uuids do not become indexable pages.
     */
    public function markNotFound(): void
    {
        $this->notFound = true;
    }

    /**
     * A detail block of the page shows a verified video: a page with several detail blocks is only "not found"
     * when none of them does.
     */
    public function markVideoShown(): void
    {
        $this->videoShown = true;
    }

    public function isNotFound(): bool
    {
        return $this->notFound && !$this->videoShown;
    }

    /**
     * The page shows data cached for `$seconds` (e.g. a video list): its HTTP cache lifetime may not exceed that.
     */
    public function capLifetime(int $seconds): void
    {
        $this->maxLifetime = null === $this->maxLifetime ? $seconds : min($this->maxLifetime, $seconds);
    }

    public function maxLifetime(): ?int
    {
        return $this->maxLifetime;
    }

    public function markDegraded(): void
    {
        $this->degraded = true;
    }

    public function isDegraded(): bool
    {
        return $this->degraded;
    }

    public function reset(): void
    {
        $this->degraded = false;
        $this->maxLifetime = null;
        $this->temporary = false;
        $this->notFound = false;
        $this->videoShown = false;
    }
}
