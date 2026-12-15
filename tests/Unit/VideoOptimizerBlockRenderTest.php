<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\Tests\Unit;

use PHPUnit\Framework\TestCase;
use Prophecy\PhpUnit\ProphecyTrait;
use Prophecy\Prophecy\ObjectProphecy;
use Scale\VideoOptimizerBundle\EventListener\AssetInjectionListener;
use Scale\VideoOptimizerBundle\Service\SettingsManager;
use Scale\VideoOptimizerBundle\Service\VideoOptimizerEmbedResolver;
use Scale\VideoOptimizerBundle\Twig\VideoOptimizerExtension;
use Twig\Environment;
use Twig\Loader\FilesystemLoader;

/**
 * Renders the block Twig templates through a real Twig environment (with a stubbed resolver) so the
 * shipped markup — poster <img>, srcset/sizes, facade, orientation class, JSON-LD — is asserted, not
 * just lint-checked.
 */
class VideoOptimizerBlockRenderTest extends TestCase
{
    use ProphecyTrait;

    public function testMediaSplitRendersLazyResponsivePosterFacade(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn('https://cdn.example.net/p-320.jpg 320w, https://cdn.example.net/p-640.jpg 640w');
        $resolver->getSources('abc')->willReturn($this->sources());

        $html = $this->render($resolver, 'vo_media_split.html.twig', [
            'block' => [
                'video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/poster.jpg', 'title' => 'Clip'],
                'headline' => 'Hello',
                'side' => 'left',
            ],
        ]);

        self::assertStringContainsString('class="vo-facade"', $html);
        self::assertStringContainsString('data-vo-embed="https://videooptimizer.eu/embed/abc?autoplay=1"', $html);
        self::assertStringContainsString('<img class="vo-poster__img" src="https://cdn.example.net/poster.jpg"', $html);
        self::assertStringContainsString('srcset="https://cdn.example.net/p-320.jpg 320w, https://cdn.example.net/p-640.jpg 640w"', $html);
        self::assertStringContainsString('sizes="(min-width: 820px) 45vw, 100vw"', $html);
        self::assertStringContainsString('width="1920" height="1080"', $html);
        self::assertStringContainsString('alt=""', $html);
        self::assertStringContainsString('loading="lazy"', $html);
        self::assertStringNotContainsString('fetchpriority', $html);
        self::assertStringContainsString('vo-reveal', $html); // non-priority block fades in
        self::assertStringContainsString('aspect-ratio: 1920 / 1080', $html);
        self::assertStringContainsString('<script type="application/ld+json">', $html);
    }

    public function testHostedFacadeEmbedUrlIncludesExplicitMutedOption(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources());

        $html = $this->render($resolver, 'vo_media_split.html.twig', [
            'block' => [
                'video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/poster.jpg', 'title' => 'Clip'],
                'headline' => 'Hello',
                'muted' => '1',
            ],
        ]);

        self::assertStringContainsString('data-vo-embed="https://videooptimizer.eu/embed/abc?autoplay=1&amp;muted=1"', $html);
    }

    public function testPriorityBlockLoadsPosterEagerlyAndSkipsReveal(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources());

        $html = $this->render($resolver, 'vo_media_split.html.twig', [
            'block' => [
                'video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/poster.jpg'],
                'headline' => 'Hero',
                'priority' => true,
            ],
        ]);

        self::assertStringContainsString('loading="eager"', $html);
        self::assertStringContainsString('fetchpriority="high"', $html);
        self::assertStringNotContainsString('vo-reveal', $html); // above-the-fold block must not fade in
    }

    public function testPriorityDirectEmbedsEagerlyWithoutAutoload(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources());

        $html = $this->render($resolver, 'vo_media_split.html.twig', [
            'block' => [
                'video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/poster.jpg'],
                'headline' => 'Hero',
                'presentation' => 'direct',
                'priority' => true,
            ],
        ]);

        // Above-the-fold direct block embeds immediately (no scroll-into-view defer) and eagerly.
        self::assertStringContainsString('<iframe', $html);
        self::assertStringContainsString('src="https://videooptimizer.eu/embed/abc?autoplay=1"', $html);
        self::assertStringContainsString('loading="eager"', $html);
        self::assertStringNotContainsString('loading="lazy"', $html);
        self::assertStringNotContainsString('data-vo-autoload', $html);
        self::assertStringNotContainsString('<noscript>', $html);
    }

    public function testSpotlightPortraitOmitsSrcsetWhenNone(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1080, 'height' => 1920, 'orientation' => 'portrait']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources());

        $html = $this->render($resolver, 'vo_spotlight.html.twig', [
            'block' => [
                'video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/poster.jpg'],
                'headline' => 'Watch',
            ],
        ]);

        // Default presentation for spotlight is 'lightbox': poster button opens the overlay.
        self::assertStringContainsString('vo-frame--portrait', $html);
        self::assertStringContainsString('data-vo-lightbox="https://videooptimizer.eu/embed/abc?autoplay=1"', $html);
        self::assertStringContainsString('<img class="vo-poster__img"', $html);
        self::assertStringNotContainsString('srcset=', $html);
        self::assertStringNotContainsString('sizes=', $html);
    }

    public function testDirectPresentationDefersLoadUntilInView(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources());

        $html = $this->render($resolver, 'vo_media_split.html.twig', [
            'block' => [
                'video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/poster.jpg', 'title' => 'Clip'],
                'headline' => 'Hello',
                'presentation' => 'direct',
            ],
        ]);

        // The player is NOT embedded eagerly: JS injects it on scroll-into-view via data-vo-autoload.
        self::assertStringContainsString('data-vo-autoload="https://videooptimizer.eu/embed/abc?autoplay=1"', $html);
        self::assertStringContainsString('<img class="vo-poster__img"', $html); // placeholder poster (no layout shift)
        // No-JS fallback embeds the (native-lazy) player with autoplay permitted.
        self::assertStringContainsString('<noscript>', $html);
        self::assertStringContainsString('allow="autoplay;', $html);
        // No click affordance in direct mode.
        self::assertStringNotContainsString('vo-facade', $html);
        self::assertStringNotContainsString('data-vo-embed=', $html);
        self::assertStringNotContainsString('data-vo-lightbox', $html);
    }

    public function testDirectNativePlayerRendersVideoTagInsteadOfIframe(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources());
        $resolver->getPlayable('abc')->willReturn($this->playable());

        $html = $this->render($resolver, 'vo_media_split.html.twig', [
            'block' => [
                'video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/poster.jpg'],
                'headline' => 'Hero',
                'presentation' => 'direct',
                'player' => 'native',
            ],
        ]);

        self::assertStringContainsString('<video', $html);
        self::assertStringContainsString('data-hls="https://cdn.example.net/video.m3u8"', $html);
        self::assertStringContainsString('data-vo-player="native"', $html);
        self::assertStringNotContainsString('<iframe', $html);
        self::assertStringNotContainsString('data-vo-autoload', $html); // native is rendered directly, not JS-injected
        // Non-priority 'direct' native must not eagerly fetch/autoplay: deferred until scrolled
        // into view (vo-blocks.js initNativeAutoload), marked so it can find it.
        self::assertStringContainsString('preload="none"', $html);
        self::assertStringNotContainsString('autoplay', $html);
        self::assertStringContainsString('data-vo-native-autoload', $html);
    }

    public function testPriorityDirectNativePlayerRendersEagerly(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources());
        $resolver->getPlayable('abc')->willReturn($this->playable());

        $html = $this->render($resolver, 'vo_media_split.html.twig', [
            'block' => [
                'video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/poster.jpg'],
                'headline' => 'Hero',
                'presentation' => 'direct',
                'player' => 'native',
                'priority' => true,
            ],
        ]);

        // Above-the-fold direct+native block loads eagerly and may autoplay (default player
        // options autoplay to on for click-to-play/direct surfaces).
        self::assertStringContainsString('<video', $html);
        self::assertStringContainsString('preload="auto"', $html);
        self::assertStringContainsString('autoplay muted', $html);
        self::assertStringNotContainsString('data-vo-native-autoload', $html);
    }

    public function testDirectHostedPlayerStillRendersIframe(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources());

        $html = $this->render($resolver, 'vo_media_split.html.twig', [
            'block' => [
                'video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/poster.jpg'],
                'headline' => 'Hero',
                'presentation' => 'direct',
                'priority' => true,
                'player' => 'hosted',
            ],
        ]);

        self::assertStringContainsString('<iframe', $html);
        self::assertStringNotContainsString('<video', $html);
        self::assertStringContainsString('data-vo-player="hosted"', $html);
    }

    public function testInheritedPlayerRendersHostedWhenGlobalDefaultIsHosted(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources());

        $html = $this->render($resolver, 'vo_media_split.html.twig', [
            'block' => [
                'video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/poster.jpg'],
                'headline' => 'Hero',
                'presentation' => 'direct',
                'player' => 'inherit',
                'priority' => true,
            ],
        ], 'hosted');

        self::assertStringContainsString('<iframe', $html);
        self::assertStringContainsString('data-vo-player="hosted"', $html);
        self::assertStringNotContainsString('<video', $html);
    }

    public function testInheritedPlayerRendersNativeWhenGlobalDefaultIsNative(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources());
        $resolver->getPlayable('abc')->willReturn($this->playable());

        $html = $this->render($resolver, 'vo_media_split.html.twig', [
            'block' => [
                'video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/poster.jpg'],
                'headline' => 'Hero',
                'presentation' => 'direct',
                'player' => 'inherit',
            ],
        ], 'native');

        self::assertStringContainsString('<video', $html);
        self::assertStringContainsString('data-vo-player="native"', $html);
        self::assertStringNotContainsString('<iframe', $html);
    }

    public function testExplicitPlayerChoiceOverridesGlobalDefault(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources());
        $resolver->getPlayable('abc')->willReturn($this->playable());

        // Global default is 'hosted', but the block explicitly chose 'native' -> native wins.
        $html = $this->render($resolver, 'vo_media_split.html.twig', [
            'block' => [
                'video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/poster.jpg'],
                'headline' => 'Hero',
                'presentation' => 'direct',
                'player' => 'native',
            ],
        ], 'hosted');

        self::assertStringContainsString('<video', $html);
        self::assertStringContainsString('data-vo-player="native"', $html);
        self::assertStringNotContainsString('<iframe', $html);
    }

    public function testFacadeNativePlayerRendersHiddenVideoAlongsidePoster(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources());
        $resolver->getPlayable('abc')->willReturn($this->playable());

        $html = $this->render($resolver, 'vo_media_split.html.twig', [
            'block' => [
                'video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/poster.jpg'],
                'headline' => 'Hero',
                'presentation' => 'facade',
                'player' => 'native',
            ],
        ]);

        // The poster/play button is still the click target (with the player choice on it)...
        self::assertStringContainsString('class="vo-facade" data-vo-player="native"', $html);
        self::assertStringContainsString('data-vo-embed=', $html);
        // ...and the native <video> is pre-rendered but hidden until vo-blocks.js reveals it.
        self::assertStringContainsString('<div class="vo-native-holder" hidden>', $html);
        self::assertStringContainsString('<video', $html);
        self::assertStringNotContainsString('<iframe', $html);
        // Hidden native must not eagerly fetch/autoplay while off-screen behind display:none.
        // (Checked against the exact attribute renderNative() emits when eager — the facade's
        // click-to-play fallback URL legitimately contains "autoplay=1" as a query param.)
        self::assertStringContainsString('preload="none"', $html);
        self::assertStringNotContainsString(' autoplay muted', $html);
    }

    public function testFacadeNativePlayerWithExplicitMutedRendersStandaloneMutedAttribute(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources());
        $resolver->getPlayable('abc')->willReturn($this->playable());

        $html = $this->render($resolver, 'vo_media_split.html.twig', [
            'block' => [
                'video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/poster.jpg'],
                'headline' => 'Hero',
                'presentation' => 'facade',
                'player' => 'native',
                'muted' => '1',
            ],
        ]);

        // Not autoplaying (deferred, preload="none"), but the editor explicitly muted the block:
        // the <video> must still carry a standalone "muted" attribute so a later JS-triggered
        // play() (reveal-on-click) is not blocked by the browser's autoplay policy.
        // (Matched as "preload=\"none\" muted" — the exact sequence renderNative() emits — since
        // the facade's click-to-play fallback URL legitimately contains "muted=1" as a query param.)
        self::assertStringContainsString('<div class="vo-native-holder" hidden>', $html);
        self::assertStringContainsString('preload="none" muted', $html);
        self::assertStringNotContainsString(' autoplay muted', $html);
    }

    public function testLightboxNativePlayerRendersHiddenVideoAlongsidePoster(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1080, 'height' => 1920, 'orientation' => 'portrait']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources());
        $resolver->getPlayable('abc')->willReturn($this->playable());

        $html = $this->render($resolver, 'vo_spotlight.html.twig', [
            'block' => [
                'video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/poster.jpg'],
                'headline' => 'Watch',
                'player' => 'native',
            ],
        ]);

        self::assertStringContainsString('data-vo-lightbox=', $html);
        self::assertStringContainsString('data-vo-player="native"', $html);
        self::assertStringContainsString('<div class="vo-native-holder" hidden>', $html);
        self::assertStringContainsString('<video', $html);
        self::assertStringNotContainsString('<iframe', $html);
        // Hidden native must not eagerly fetch/autoplay while off-screen behind display:none.
        // (Checked against the exact attribute renderNative() emits when eager — the facade's
        // click-to-play fallback URL legitimately contains "autoplay=1" as a query param.)
        self::assertStringContainsString('preload="none"', $html);
        self::assertStringNotContainsString(' autoplay muted', $html);
    }

    public function testVideoGridNativePlayerAppliesToAllItems(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources());
        $resolver->getPlayable('abc')->willReturn($this->playable());

        $html = $this->render($resolver, 'vo_video_grid.html.twig', [
            'block' => [
                'headline' => 'Clips',
                'player' => 'native',
                'items' => [
                    ['video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/poster.jpg'], 'label' => 'One'],
                ],
            ],
        ]);

        self::assertStringContainsString('<div class="vo-native-holder" hidden>', $html);
        self::assertStringContainsString('<video', $html);
        self::assertStringNotContainsString('<iframe', $html);
    }

    public function testRenderNativeBuildsVideoTagWithMp4SourceAndHlsAttribute(): void
    {
        $resolver = $this->resolver();
        $resolver->getPlayable('abc')->willReturn([
            'poster' => 'https://cdn.example.net/poster.jpg',
            'sources' => [
                ['src' => 'https://cdn.example.net/video.m3u8', 'type' => 'application/vnd.apple.mpegurl', 'label' => 'HLS'],
                ['src' => 'https://cdn.example.net/video.mp4', 'type' => 'video/mp4', 'label' => 'MP4'],
            ],
            'theme' => ['accentColor' => '#ff0033'],
            'tracks' => [],
            'width' => 1920,
            'height' => 1080,
        ]);

        $extension = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());
        // eager=true: the above-the-fold 'direct' + priority case, which keeps autoplay+muted.
        $html = $extension->renderNative(['uuid' => 'abc'], ['autoplay' => '1', 'loop' => '1'], true);

        self::assertStringContainsString('<video', $html);
        self::assertStringContainsString('src="https://cdn.example.net/video.mp4"', $html);
        self::assertStringContainsString('type="video/mp4"', $html);
        self::assertStringContainsString('data-hls="https://cdn.example.net/video.m3u8"', $html);
        self::assertStringContainsString('poster="https://cdn.example.net/poster.jpg"', $html);
        self::assertStringContainsString('preload="auto"', $html);
        self::assertStringContainsString('autoplay muted', $html);
        self::assertStringContainsString('loop', $html);
        self::assertStringContainsString('style="--vo-accent:#ff0033;--vo-player-accent:#ff0033"', $html);
        self::assertStringNotContainsString('src="https://cdn.example.net/video.m3u8"', $html); // HLS master is not a <source>, only data-hls
    }

    /**
     * @param array<string, mixed>  $theme
     * @param array<string, mixed>  $options
     */
    private function nativeWithTheme(array $theme, array $options = [], bool $eager = true, bool $autoload = false): string
    {
        $resolver = $this->resolver();
        $resolver->getPlayable('abc')->willReturn(['theme' => $theme] + $this->playable());
        $extension = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        return $extension->renderNative(['uuid' => 'abc'], $options, $eager, $autoload);
    }

    public function testThemeControlsFalseOnlyAppliesToAVideoThatAutoplays(): void
    {
        self::assertStringContainsString(' controls', $this->nativeWithTheme(['controls' => true]));
        // Not autoplaying (deferred, or eager without autoplay): visitors keep the controls.
        self::assertStringContainsString(' controls', $this->nativeWithTheme(['controls' => false, 'interactive' => false]));
        self::assertStringContainsString(' controls', $this->nativeWithTheme(['controls' => false], [], false));
        $html = $this->nativeWithTheme(['controls' => false, 'interactive' => false]);
        self::assertStringNotContainsString('vo-native--static', $html);

        // Autoplaying eagerly, or on scroll: the theme may hide them.
        self::assertStringNotContainsString(' controls', $this->nativeWithTheme(['controls' => false, 'autoplay' => true]));
        $static = $this->nativeWithTheme(['controls' => true, 'interactive' => false, 'autoplay' => true]);
        self::assertStringNotContainsString(' controls', $static);
        self::assertStringContainsString('vo-native--static', $static);
        self::assertStringNotContainsString(' controls', $this->nativeWithTheme(['controls' => false], ['autoplay' => '1'], false, true));
        self::assertStringContainsString(' controls', $this->nativeWithTheme([]));
    }

    public function testAnAutoplayingPlayerWithoutControlsGetsThePauseToggleMarker(): void
    {
        // Eager autoplay and play-on-scroll, controls hidden by the theme, the block option or `interactive: false`.
        self::assertStringContainsString(' data-vo-toggle', $this->nativeWithTheme(['controls' => false, 'autoplay' => true]));
        self::assertStringContainsString(' data-vo-toggle', $this->nativeWithTheme(['controls' => true, 'interactive' => false, 'autoplay' => true]));
        self::assertStringContainsString(' data-vo-toggle', $this->nativeWithTheme([], ['autoplay' => '1', 'controls' => '0']));
        self::assertStringContainsString(' data-vo-toggle', $this->nativeWithTheme(['controls' => false], ['autoplay' => '1'], false, true));

        // Native controls pause it, or nothing plays by itself: no toggle.
        self::assertStringNotContainsString('data-vo-toggle', $this->nativeWithTheme(['controls' => true, 'autoplay' => true]));
        self::assertStringNotContainsString('data-vo-toggle', $this->nativeWithTheme(['controls' => false]));
        self::assertStringNotContainsString('data-vo-toggle', $this->nativeWithTheme([], ['autoplay' => '0', 'controls' => '0']));
        self::assertStringNotContainsString('data-vo-toggle', $this->nativeWithTheme(['controls' => false, 'autoplay' => true], [], false));
    }

    public function testTheGlobalToggleSettingOffMarksAutoplayingPlayersWithoutToggle(): void
    {
        $resolver = $this->resolver();
        $resolver->getPlayable('abc')->willReturn(['theme' => ['controls' => false, 'autoplay' => true]] + $this->playable());
        $extension = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal(), playbackToggle: false);

        $html = $extension->renderNative(['uuid' => 'abc'], [], true);

        self::assertStringNotContainsString(' data-vo-toggle', $html);
        self::assertStringContainsString(' data-vo-no-toggle', $html);
        // Players that would get no toggle anyway stay unmarked.
        $resolver->getPlayable('def')->willReturn(['theme' => ['controls' => true, 'autoplay' => true]] + $this->playable());
        self::assertStringNotContainsString('toggle', $extension->renderNative(['uuid' => 'def'], [], true));
    }

    /**
     * The JSON-LD description is the visible text the block shows next to the video.
     */
    public function testBlocksPassTheirVisibleTextAsSchemaDescription(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources(['sources' => []]));
        $video = ['uuid' => 'abc', 'title' => 'Clip'];

        $cases = [
            ['vo_media_split.html.twig', ['text' => '<p>Split <em>text</em></p>', 'side' => 'left'], 'Split text'],
            ['vo_single_video.html.twig', ['caption' => 'Single caption'], 'Single caption'],
            ['vo_spotlight.html.twig', ['caption' => 'Spotlight caption'], 'Spotlight caption'],
            ['vo_background_hero.html.twig', ['subline' => 'Hero subline'], 'Hero subline'],
        ];
        foreach ($cases as [$template, $fields, $expected]) {
            $html = $this->render($resolver, $template, ['block' => ['video' => $video, 'headline' => 'Hello'] + $fields]);
            self::assertStringContainsString('"description":"' . $expected . '"', $html, $template);

            // Without the text there is no description (Sulu passes missing properties as null).
            $empty = array_map(static fn (): ?string => null, $fields);
            $html = $this->render($resolver, $template, ['block' => ['video' => $video, 'headline' => 'Hello'] + $empty + ['side' => 'left']]);
            self::assertStringContainsString('application/ld+json', $html, $template);
            self::assertStringNotContainsString('"description"', $html, $template);
        }
    }

    /**
     * Captions and sublines are plain text fields (printed escaped): "<" and "&" in them are text, not markup.
     */
    public function testPlainTextFieldsKeepAngleBracketsAndAmpersandsInTheDescription(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources(['sources' => []]));
        $caption = 'Use <video> tags & a<b, not &amp;';
        $expected = '"description":"Use \u003Cvideo\u003E tags \u0026 a\u003Cb, not \u0026amp;"';

        foreach ([['vo_single_video.html.twig', 'caption'], ['vo_spotlight.html.twig', 'caption'], ['vo_background_hero.html.twig', 'subline']] as [$template, $field]) {
            $html = $this->render($resolver, $template, ['block' => ['video' => ['uuid' => 'abc', 'title' => 'Clip'], $field => $caption]]);
            self::assertStringContainsString($expected, $html, $template);
        }
    }

    /**
     * The including template may pass `schema_description` (text it shows elsewhere on the page, e.g. a lead):
     * it is the JSON-LD description when the block's own text is empty, the block's own text wins, and it is
     * never printed. Rendered with strict_variables and blocks as Sulu passes them (every property set).
     */
    public function testSchemaDescriptionFromTheIncludingTemplateIsTheFallback(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources(['sources' => []]));
        $lead = '<p>Lead about <strong>the video</strong> &amp; more</p>';

        $cases = [
            'vo_spotlight.html.twig' => ['caption', 'Own caption', ['eyebrow', 'presentation', 'priority']],
            'vo_single_video.html.twig' => ['caption', 'Own caption', ['floating', 'presentation', 'priority']],
            'vo_media_split.html.twig' => ['text', '<p>Own <em>text</em></p>', ['ctaLabel', 'ctaUrl', 'eyebrow', 'presentation', 'priority', 'side']],
            'vo_background_hero.html.twig' => ['subline', 'Own subline', ['ctaLabel', 'ctaUrl', 'eyebrow', 'headlineColor', 'height', 'overlay', 'priority', 'textColor', 'videoEager']],
            'vo_video_chapters.html.twig' => [null, null, ['floating', 'sceneCount', 'sceneTitles']],
        ];
        foreach ($cases as $template => [$field, $own, $others]) {
            $block = ['video' => ['uuid' => 'abc', 'title' => 'Clip'], 'headline' => 'Hello'] + array_fill_keys($others, null);
            if (null !== $field) {
                $block[$field] = null;
            }

            // Own text empty: the passed text is the description (as plain text), and it is not printed.
            $html = $this->render($resolver, $template, ['block' => $block, 'schema_description' => $lead], strict: true);
            self::assertStringContainsString('"description":"Lead about the video \u0026 more"', $html, $template);
            self::assertStringNotContainsString('Lead about', preg_replace('#<script type="application/ld\+json">.*?</script>#s', '', $html), $template);

            // An editor that leaves an empty paragraph, blanks or non-breaking spaces still counts as empty.
            if (null !== $field) {
                foreach ('text' === $field ? ['<p></p>', '<p>&nbsp;</p>', '<p>&#160;</p>'] : ['  ', "\u{00A0} "] as $empty) {
                    $html = $this->render($resolver, $template, ['block' => [$field => $empty] + $block, 'schema_description' => $lead], strict: true);
                    self::assertStringContainsString('"description":"Lead about the video \u0026 more"', $html, $template . ' ' . $empty);
                }
            }

            // Not passed: no description, and no error under strict_variables.
            $html = $this->render($resolver, $template, ['block' => $block], strict: true);
            self::assertStringContainsString('application/ld+json', $html, $template);
            self::assertStringNotContainsString('"description"', $html, $template);

            // The block's own visible text wins.
            if (null !== $field) {
                $html = $this->render($resolver, $template, ['block' => [$field => $own] + $block, 'schema_description' => $lead], strict: true);
                self::assertStringContainsString('"description":"Own ', $html, $template);
                self::assertStringNotContainsString('Lead about', $html, $template);
            }
        }
    }

    public function testEveryNativePlayerIsNamed(): void
    {
        $resolver = $this->resolver();
        $resolver->getPlayable('abc')->willReturn($this->playable());
        $extension = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        self::assertStringContainsString('<video aria-label="Stored &quot;title&quot;" class="vo-native"', $extension->renderNative(['uuid' => 'abc', 'title' => 'Stored "title"'], [], true, false, 'Headline'));
        self::assertStringContainsString('aria-label="Headline"', $extension->renderNative(['uuid' => 'abc'], [], false, false, 'Headline'));
        self::assertStringContainsString('aria-label="Video"', $extension->renderNative(['uuid' => 'abc'], [], true));
        self::assertStringContainsString('aria-label="Video"', $extension->renderNative(['uuid' => 'abc', 'title' => '  '], [], false, true, '', 'de'));
    }

    public function testBlockControlsOptionWinsOverTheme(): void
    {
        self::assertStringNotContainsString(' controls', $this->nativeWithTheme(['controls' => true], ['controls' => '0']));
        self::assertStringContainsString(' controls', $this->nativeWithTheme(['controls' => false, 'autoplay' => true], ['controls' => '1']));
        self::assertStringContainsString(' controls', $this->nativeWithTheme(['controls' => false], ['controls' => 'inherit']));
        self::assertStringNotContainsString(' controls', $this->nativeWithTheme([], ['controls' => false]));
        self::assertStringContainsString(' controls', $this->nativeWithTheme(['controls' => false, 'autoplay' => true], ['controls' => true]));
    }

    public function testAutoplayOffNeverAutoplaysOnScrollAndWiresOnFirstPlay(): void
    {
        $scroll = $this->nativeWithTheme([], ['autoplay' => '1'], false, true);
        self::assertStringContainsString('data-vo-native-autoload', $scroll);
        self::assertStringNotContainsString('data-vo-native-onplay', $scroll);

        $off = $this->nativeWithTheme([], ['autoplay' => '0'], false, true);
        self::assertStringNotContainsString('data-vo-native-autoload', $off);
        self::assertStringContainsString('data-vo-native-onplay', $off);
        self::assertStringNotContainsString('autoplay', $off);

        // Eager without autoplay: wired on play, preload capped at metadata.
        $eagerOff = $this->nativeWithTheme([], ['autoplay' => '0']);
        self::assertStringContainsString('data-vo-native-onplay', $eagerOff);
        self::assertStringContainsString('preload="metadata"', $eagerOff);
        self::assertStringContainsString('preload="none"', $this->nativeWithTheme(['preload' => 'none'], ['autoplay' => '0']));

        // Facade/lightbox players are wired on reveal, not on play.
        self::assertStringNotContainsString('data-vo-native-onplay', $this->nativeWithTheme([], [], false));
    }

    public function testBooleanOptionsCountAsOnAndOff(): void
    {
        self::assertStringNotContainsString(' loop', $this->nativeWithTheme(['loopButton' => true], ['loop' => false]));
        self::assertStringContainsString(' loop', $this->nativeWithTheme([], ['loop' => true]));
    }

    public function testThemeAutoplayMutedStartAndLoopApplyWhenTheBlockDoesNotDecide(): void
    {
        $html = $this->nativeWithTheme(['autoplay' => true, 'loopButton' => true]);
        self::assertStringContainsString('autoplay muted', $html);
        self::assertStringContainsString(' loop', $html);

        $html = $this->nativeWithTheme(['mutedStart' => true], [], false);
        self::assertStringContainsString('muted', $html);
        self::assertStringNotContainsString('autoplay', $html);

        // Explicit block options win; a deferred (click-to-play) player never autoplays.
        $html = $this->nativeWithTheme(['autoplay' => true, 'loopButton' => true], ['autoplay' => '0', 'loop' => '0']);
        self::assertStringNotContainsString('autoplay', $html);
        self::assertStringNotContainsString(' loop', $html);
        self::assertStringNotContainsString('autoplay', $this->nativeWithTheme(['autoplay' => true], [], false));
    }

    public function testThemePreloadAppliesToEagerPlayersOnly(): void
    {
        self::assertStringContainsString('preload="metadata"', $this->nativeWithTheme(['preload' => 'metadata', 'autoplay' => true]));
        self::assertStringContainsString('preload="auto"', $this->nativeWithTheme(['preload' => 'bogus', 'autoplay' => true]));
        self::assertStringContainsString('preload="none"', $this->nativeWithTheme(['preload' => 'auto'], [], false));
    }

    public function testThemeAccentColorIsSetAsCustomPropertyAndUnsafeValuesAreIgnored(): void
    {
        self::assertStringContainsString('--vo-accent:rgb(199, 40, 118)', $this->nativeWithTheme(['accentColor' => 'rgb(199, 40, 118)']));
        $bad = $this->nativeWithTheme(['accentColor' => 'red;background:url(//evil)']);
        self::assertStringNotContainsString('--vo-accent', $bad);
        self::assertStringNotContainsString('evil', $bad);
    }

    public function testRenderNativeAddsSubtitleTracksAndCrossorigin(): void
    {
        $resolver = $this->resolver();
        $resolver->getPlayable('abc')->willReturn(['tracks' => [
            ['src' => 'https://cdn.example.net/de.vtt?v=2', 'srclang' => 'de', 'label' => 'Deutsch "DE"', 'kind' => 'subtitles', 'default' => true],
            ['src' => 'https://cdn.example.net/en.vtt', 'srclang' => 'en', 'label' => 'English', 'kind' => 'captions', 'default' => false],
        ]] + $this->playable());
        $extension = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        $html = $extension->renderNative(['uuid' => 'abc']);

        self::assertStringContainsString('crossorigin="anonymous"', $html);
        self::assertStringContainsString('<track kind="subtitles" srclang="de" label="Deutsch &quot;DE&quot;" src="https://cdn.example.net/de.vtt?v=2" default>', $html);
        self::assertStringContainsString('<track kind="captions" srclang="en" label="English" src="https://cdn.example.net/en.vtt">', $html);
        self::assertStringEndsWith('</video>', $html);
    }

    public function testRenderNativeWithoutTracksHasNoTrackOrCrossorigin(): void
    {
        $resolver = $this->resolver();
        $resolver->getPlayable('abc')->willReturn($this->playable());
        $extension = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        $html = $extension->renderNative(['uuid' => 'abc']);

        self::assertStringNotContainsString('<track', $html);
        self::assertStringNotContainsString('crossorigin', $html);
    }

    public function testAssetVersionIsAStableHashAndUsedByTheAssetPartials(): void
    {
        $extension = new VideoOptimizerExtension('https://videooptimizer.eu', $this->resolver()->reveal(), $this->settingsManager()->reveal());

        self::assertMatchesRegularExpression('/^[0-9a-f]{10}$/', $extension->assetVersion());
        self::assertSame($extension->assetVersion(), $extension->assetVersion());
        foreach (['css', 'js'] as $type) {
            $partial = (string) file_get_contents(\dirname(__DIR__, 2) . '/src/Resources/views/partials/_assets_' . $type . '.html.twig');
            self::assertStringContainsString('?v={{ video_optimizer_asset_version() }}', $partial);
        }
    }

    public function testRenderNativeIsDeferredByDefault(): void
    {
        $resolver = $this->resolver();
        $resolver->getPlayable('abc')->willReturn($this->playable());

        $extension = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());
        // eager defaults to false: must not fetch/play until something explicitly plays it.
        $html = $extension->renderNative(['uuid' => 'abc'], ['autoplay' => '1', 'loop' => '1']);

        self::assertStringContainsString('preload="none"', $html);
        self::assertStringNotContainsString('autoplay', $html);
        self::assertStringNotContainsString('muted', $html);
        self::assertStringContainsString('loop', $html); // loop is allowed regardless of eager
    }

    public function testBlockRenderEmitsAssetSentinel(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources());

        $html = $this->render($resolver, 'vo_media_split.html.twig', [
            'block' => ['video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/poster.jpg']],
        ]);

        self::assertStringContainsString(AssetInjectionListener::SENTINEL, $html);
    }

    public function testRenderEmbedEmitsAssetSentinel(): void
    {
        $resolver = $this->resolver();
        $extension = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        $html = $extension->renderEmbed(['uuid' => 'abc']);

        self::assertStringContainsString(AssetInjectionListener::SENTINEL, $html);
    }

    public function testRenderNativeEmitsAssetSentinel(): void
    {
        $resolver = $this->resolver();
        $resolver->getPlayable('abc')->willReturn($this->playable());
        $extension = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        $html = $extension->renderNative(['uuid' => 'abc']);

        self::assertStringContainsString(AssetInjectionListener::SENTINEL, $html);
    }

    public function testRenderNativeReturnsEmptyStringWithoutVideo(): void
    {
        $resolver = $this->resolver();
        $extension = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        self::assertSame('', $extension->renderNative(null));
        self::assertSame('', $extension->renderNative([]));
    }

    /**
     * Sulu resolves a property missing from stored block data as null, so `is defined` is always true.
     * A hero saved before `videoEager` existed must render deferred instead of failing on the bool parameter.
     */
    public function testBackgroundHeroWithoutStoredVideoEagerRendersDeferred(): void
    {
        $resolver = $this->resolver();
        $resolver->getSources('abc')->willReturn(['hlsUrl' => 'https://cdn.example.net/master.m3u8', 'sources' => []] + $this->sources());

        $block = ['video' => ['uuid' => 'abc', 'title' => 'Clip'], 'headline' => 'Hello', 'priority' => null, 'videoEager' => null];
        $html = $this->render($resolver, 'vo_background_hero.html.twig', ['block' => $block]);

        self::assertStringContainsString('data-hls="https://cdn.example.net/master.m3u8"', $html);
        self::assertStringNotContainsString('data-vo-hls-eager', $html);

        $block['videoEager'] = true;
        $html = $this->render($resolver, 'vo_background_hero.html.twig', ['block' => $block]);

        self::assertStringContainsString('data-vo-hls-eager', $html);
    }

    public function testPosterImgUsesTheLivePosterOverTheStoredOne(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources(['poster' => 'https://cdn.example.net/live-poster.jpg']));

        $html = $this->render($resolver, 'vo_media_split.html.twig', [
            'block' => ['video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/stored-poster.jpg', 'title' => 'Clip'], 'side' => 'left'],
        ]);

        self::assertStringContainsString('<img class="vo-poster__img" src="https://cdn.example.net/live-poster.jpg"', $html);
        self::assertStringNotContainsString('stored-poster.jpg', $html);
    }

    public function testPosterImgFallsBackToTheStoredPosterWhenTheLiveLookupHasNone(): void
    {
        $resolver = $this->resolver();
        $resolver->getDimensions('abc')->willReturn(['width' => 1920, 'height' => 1080, 'orientation' => 'landscape']);
        $resolver->getPosterSrcset('abc')->willReturn(null);
        $resolver->getSources('abc')->willReturn($this->sources(['poster' => null]));

        $html = $this->render($resolver, 'vo_media_split.html.twig', [
            'block' => ['video' => ['uuid' => 'abc', 'posterUrl' => 'https://cdn.example.net/stored-poster.jpg', 'title' => 'Clip'], 'side' => 'left'],
        ]);

        self::assertStringContainsString('<img class="vo-poster__img" src="https://cdn.example.net/stored-poster.jpg"', $html);
    }

    /**
     * @param array<string, mixed> $context
     */
    private function render(ObjectProphecy $resolver, string $template, array $context, string $defaultPlayer = 'hosted', bool $strict = false): string
    {
        // Mirror the bundle's Twig namespace so blocks can include '@ScaleVideoOptimizer/blocks/_video.html.twig'.
        $loader = new FilesystemLoader();
        $loader->addPath(\dirname(__DIR__, 2) . '/src/Resources/views', 'ScaleVideoOptimizer');

        $twig = new Environment($loader, ['autoescape' => 'html', 'strict_variables' => $strict]);
        $twig->addExtension(new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager($defaultPlayer)->reveal()));

        return $twig->render('@ScaleVideoOptimizer/blocks/' . $template, $context);
    }

    private function resolver(): ObjectProphecy
    {
        return $this->prophesize(VideoOptimizerEmbedResolver::class);
    }

    /**
     * @return ObjectProphecy<SettingsManager>
     */
    private function settingsManager(string $defaultPlayer = 'hosted'): ObjectProphecy
    {
        $settingsManager = $this->prophesize(SettingsManager::class);
        $settingsManager->getDefaultPlayer()->willReturn($defaultPlayer);

        return $settingsManager;
    }

    /**
     * @return array{poster: ?string, hlsUrl: ?string, width: ?int, height: ?int, duration: ?int, srcset: ?string}
     */
    private function sources(array $overrides = []): array
    {
        return $overrides + ['poster' => 'https://cdn.example.net/poster.jpg', 'hlsUrl' => null, 'width' => 1920, 'height' => 1080, 'duration' => 12, 'srcset' => null];
    }

    /**
     * @return array{poster: ?string, sources: array<int, array{src: string, type: string, label: string}>, theme: array<string, mixed>, tracks: array<int, mixed>, width: ?int, height: ?int}
     */
    private function playable(): array
    {
        return [
            'poster' => 'https://cdn.example.net/poster.jpg',
            'sources' => [
                ['src' => 'https://cdn.example.net/video.m3u8', 'type' => 'application/vnd.apple.mpegurl', 'label' => 'HLS'],
                ['src' => 'https://cdn.example.net/video.mp4', 'type' => 'video/mp4', 'label' => 'MP4'],
            ],
            'theme' => [],
            'tracks' => [],
            'width' => 1920,
            'height' => 1080,
        ];
    }
}
