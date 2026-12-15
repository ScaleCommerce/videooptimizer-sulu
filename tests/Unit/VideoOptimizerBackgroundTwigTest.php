<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\Tests\Unit;

use PHPUnit\Framework\TestCase;
use Prophecy\PhpUnit\ProphecyTrait;
use Scale\VideoOptimizerBundle\EventListener\AssetInjectionListener;
use Scale\VideoOptimizerBundle\Service\SettingsManager;
use Scale\VideoOptimizerBundle\Service\VideoOptimizerEmbedResolver;
use Scale\VideoOptimizerBundle\Twig\VideoOptimizerExtension;

class VideoOptimizerBackgroundTwigTest extends TestCase
{
    use ProphecyTrait;

    public function testRendersVideoTagWithHlsAndPoster(): void
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        $resolver->getSources('abc')->willReturn(['sources' => [],
            'poster' => 'https://cdn.example.net/poster.jpg',
            'hlsUrl' => 'https://cdn.example.net/master.m3u8',
        ]);

        $ext = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        $html = $ext->renderBackground(['uuid' => 'abc', 'posterUrl' => 'https://stored/poster.jpg']);

        self::assertStringContainsString('<video', $html);
        self::assertStringContainsString('data-hls="https://cdn.example.net/master.m3u8"', $html);
        self::assertStringContainsString('poster="https://cdn.example.net/poster.jpg"', $html);
        self::assertStringContainsString('muted', $html);
        self::assertStringContainsString('loop', $html);
        self::assertStringContainsString('playsinline', $html);
    }

    public function testExposesMp4AsFallbackForTheScript(): void
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        $resolver->getSources('abc')->willReturn([
            'poster' => null,
            'hlsUrl' => 'https://cdn.example.net/master.m3u8',
            'sources' => [
                ['src' => 'https://cdn.example.net/master.m3u8', 'type' => 'application/vnd.apple.mpegurl', 'label' => ''],
                ['src' => 'https://cdn.example.net/v.mp4', 'type' => 'video/mp4', 'label' => '720p'],
            ],
        ]);
        $ext = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        self::assertStringContainsString('data-mp4="https://cdn.example.net/v.mp4"', $ext->renderBackground(['uuid' => 'abc']));
    }

    public function testMp4FallbackPrefers720pThenLargestUpTo1080p(): void
    {
        $mk = static fn (array $labels): array => array_map(static fn (string $l): array => ['src' => 'https://cdn.example.net/' . $l . '.mp4', 'type' => 'video/mp4', 'label' => $l], $labels);
        $cases = [
            [['360p', '720p', '1080p'], '720p'],
            [['360p', '1080p', '2160p'], '1080p'],
            [['2160p'], '2160p'],
        ];
        foreach ($cases as [$labels, $expected]) {
            $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
            $resolver->getSources('abc')->willReturn(['poster' => null, 'hlsUrl' => 'https://cdn.example.net/m.m3u8', 'sources' => $mk($labels)]);
            $ext = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

            self::assertStringContainsString('data-mp4="https://cdn.example.net/' . $expected . '.mp4"', $ext->renderBackground(['uuid' => 'abc']));
        }
    }

    /**
     * A background video is decoration: it carries no information a screen reader could use, and
     * it has no accessible name to give one. Without `aria-hidden` it still lands in the
     * accessibility tree as an unlabelled media element — "video" and nothing else — which is a
     * defect in the rendering function rather than a matter of taste, since it reaches every
     * consumer of this function.
     *
     * ⚠️ `tabindex="-1"` is deliberately NOT added alongside it. Measured in headless Chrome with
     * real Tab key events: for `<a>`, `<video>` (no controls), `<video tabindex="-1">` and
     * `<video controls>` in document order, the focus chain is a → video[controls] → a. A
     * `<video>` without `controls` is not in the tab order to begin with, so the attribute would
     * change nothing and only look like it does. Its `tabIndex` IDL property reports 0, which is
     * why reading the property instead of pressing the key suggests the opposite.
     */
    public function testBackgroundVideoIsHiddenFromAssistiveTechnology(): void
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        $resolver->getSources('abc')->willReturn(['sources' => [],
            'poster' => 'https://cdn.example.net/poster.jpg',
            'hlsUrl' => 'https://cdn.example.net/master.m3u8',
        ]);

        $ext = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        $html = $ext->renderBackground(['uuid' => 'abc']);

        self::assertStringContainsString('aria-hidden="true"', $html);
        self::assertStringNotContainsString('tabindex', $html);
    }

    public function testBackgroundIsDeferredByDefaultAndEagerOnlyWhenAsked(): void
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        $resolver->getSources('abc')->willReturn(['sources' => [],
            'poster' => 'https://cdn.example.net/poster.jpg',
            'hlsUrl' => 'https://cdn.example.net/master.m3u8',
        ]);
        $ext = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        // Absence is the default, and the default is deferred. An existing consumer that never
        // passes the new argument gets the safer behaviour without touching anything — which is
        // the entire point of encoding the exception rather than the rule.
        self::assertStringNotContainsString('data-vo-hls-eager', $ext->renderBackground(['uuid' => 'abc']));
        self::assertStringContainsString('data-vo-hls-eager', $ext->renderBackground(['uuid' => 'abc'], false, true));

        // eager alone does not touch preload or the poster priority.
        $eager = $ext->renderBackground(['uuid' => 'abc'], false, true);
        self::assertStringContainsString('preload="metadata"', $eager);
        self::assertStringNotContainsString('rel="preload"', $eager);
    }

    public function testPriorityImpliesEagerAndPreloadsThePoster(): void
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        $resolver->getSources('abc')->willReturn(['sources' => [],
            'poster' => 'https://cdn.example.net/poster.jpg',
            'hlsUrl' => 'https://cdn.example.net/master.m3u8',
        ]);
        $ext = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        $html = $ext->renderBackground(['uuid' => 'abc'], true);

        self::assertStringContainsString('data-vo-hls-eager', $html);
        self::assertStringContainsString('preload="auto"', $html);
        self::assertStringContainsString('<link rel="preload" as="image" href="https://cdn.example.net/poster.jpg" fetchpriority="high">', $html);
        self::assertStringStartsWith(AssetInjectionListener::SENTINEL, $html);
        self::assertStringNotContainsString('rel="preload"', $ext->renderBackground(['uuid' => 'abc']));
    }

    public function testPriorityWithoutPosterEmitsNoPreloadLink(): void
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        $resolver->getSources('abc')->willReturn(['poster' => null, 'hlsUrl' => null, 'sources' => []]);
        $ext = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        self::assertStringNotContainsString('rel="preload"', $ext->renderBackground(['uuid' => 'abc'], true));
    }

    public function testRenderBackgroundEmitsAssetSentinel(): void
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        $resolver->getSources('abc')->willReturn(['poster' => null, 'hlsUrl' => null, 'sources' => []]);

        $ext = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        $html = $ext->renderBackground(['uuid' => 'abc']);

        self::assertStringContainsString(AssetInjectionListener::SENTINEL, $html);
    }

    public function testFallsBackToStoredPosterWhenResolverHasNone(): void
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        $resolver->getSources('abc')->willReturn(['poster' => null, 'hlsUrl' => null, 'sources' => []]);

        $ext = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        $html = $ext->renderBackground(['uuid' => 'abc', 'posterUrl' => 'https://stored/poster.jpg']);

        self::assertStringContainsString('poster="https://stored/poster.jpg"', $html);
    }

    public function testReturnsEmptyStringWithoutUuid(): void
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        $ext = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        self::assertSame('', $ext->renderBackground(null));
        self::assertSame('', $ext->renderBackground(['title' => 'x']));
    }

    public function testEmbedUrlWithoutOptionsHasNoQuery(): void
    {
        $ext = $this->extension();

        self::assertSame('https://videooptimizer.eu/embed/abc', $ext->embedUrl(['uuid' => 'abc']));
    }

    public function testEmbedUrlAppendsOnlyExplicitBooleanParams(): void
    {
        $ext = $this->extension();

        $url = $ext->embedUrl(['uuid' => 'abc'], [
            'autoplay' => '1',
            'controls' => '0',
            'loop' => 'inherit', // sentinel -> omitted
            'muted' => '',        // omitted
        ]);

        self::assertSame('https://videooptimizer.eu/embed/abc?autoplay=1&controls=0', $url);
    }

    public function testEmbedUrlAddsFitOnlyForCover(): void
    {
        $ext = $this->extension();

        self::assertSame('https://videooptimizer.eu/embed/abc?autoplay=1&fit=cover', $ext->embedUrl(['uuid' => 'abc'], ['autoplay' => '1', 'fit' => 'cover']));
        self::assertSame('https://videooptimizer.eu/embed/abc', $ext->embedUrl(['uuid' => 'abc'], ['fit' => 'fill']));
    }

    public function testEmbedUrlIgnoresUnknownAndNonBooleanValues(): void
    {
        $ext = $this->extension();

        $url = $ext->embedUrl(['uuid' => 'abc'], ['theme' => 'x', 'autoplay' => 'yes', 'controls' => '1']);

        // 'theme' is not an allowlisted param and 'yes' is not 0/1 -> only controls=1 survives.
        self::assertSame('https://videooptimizer.eu/embed/abc?controls=1', $url);
    }

    public function testEmbedUrlReturnsNullWithoutUuid(): void
    {
        self::assertNull($this->extension()->embedUrl(null, ['autoplay' => '1']));
    }

    private function extension(): VideoOptimizerExtension
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);

        return new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());
    }

    /**
     * @return \Prophecy\Prophecy\ObjectProphecy<SettingsManager>
     */
    private function settingsManager(string $defaultPlayer = 'hosted'): \Prophecy\Prophecy\ObjectProphecy
    {
        $settingsManager = $this->prophesize(SettingsManager::class);
        $settingsManager->getDefaultPlayer()->willReturn($defaultPlayer);

        return $settingsManager;
    }

    public function testSchemaRendersVideoObjectJsonLd(): void
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        $resolver->getSources('abc')->willReturn(['sources' => [],
            'poster' => 'https://cdn.example.net/poster.jpg',
            'hlsUrl' => null,
            'width' => null,
            'height' => null,
            'duration' => 90,
        ]);
        $ext = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        $html = $ext->schema(['uuid' => 'abc', 'title' => 'Stored title'], 'My headline');

        self::assertStringStartsWith('<script type="application/ld+json">', $html);
        self::assertStringContainsString('"@type":"VideoObject"', $html);
        self::assertStringContainsString('"name":"My headline"', $html);
        self::assertStringContainsString('"thumbnailUrl":"https://cdn.example.net/poster.jpg"', $html);
        self::assertStringContainsString('"embedUrl":"https://videooptimizer.eu/embed/abc"', $html);
        self::assertStringContainsString('"duration":"PT1M30S"', $html);
    }

    public function testSchemaEscapesClosingScriptTagInName(): void
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        $resolver->getSources('abc')->willReturn(['poster' => null, 'hlsUrl' => null, 'width' => null, 'height' => null, 'duration' => null, 'sources' => []]);
        $ext = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        $html = $ext->schema(['uuid' => 'abc'], '</script><script>alert(1)</script>');

        // The only literal </script> allowed is the closing tag we emit; the name must be hex-escaped.
        self::assertSame(1, substr_count($html, '</script>'));
        self::assertStringNotContainsString('<script>alert(1)', $html);
    }

    public function testSchemaPrintsTheUploadDateWhenTheEmbedHasOne(): void
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        $resolver->getSources('abc')->willReturn(['poster' => null, 'hlsUrl' => null, 'duration' => null, 'sources' => [], 'uploadDate' => '2026-09-23T07:04:13+00:00']);
        $ext = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        self::assertStringContainsString('"uploadDate":"2026-09-23T07:04:13+00:00"', $ext->schema(['uuid' => 'abc', 'title' => 'Clip']));
    }

    public function testSchemaOmitsTheUploadDateWithoutOne(): void
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        // Also an entry cached before the field existed (no key at all).
        $resolver->getSources('abc')->willReturn(['poster' => null, 'hlsUrl' => null, 'duration' => null, 'sources' => []]);
        $resolver->getSources('def')->willReturn(['poster' => null, 'hlsUrl' => null, 'duration' => null, 'sources' => [], 'uploadDate' => null]);
        $ext = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        self::assertStringNotContainsString('uploadDate', $ext->schema(['uuid' => 'abc', 'title' => 'Clip']));
        self::assertStringNotContainsString('uploadDate', $ext->schema(['uuid' => 'def', 'title' => 'Clip']));
    }

    /**
     * Blocks pass `headline|default('')`: a block without a headline must still get a name (Google requires it).
     */
    public function testSchemaNameFallsBackToTheVideoTitleWhenTheGivenNameIsBlank(): void
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        $resolver->getSources('abc')->willReturn(['poster' => null, 'hlsUrl' => null, 'duration' => null, 'sources' => [], 'title' => 'Live title']);
        $ext = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());

        self::assertStringContainsString('"name":"Stored title"', $ext->schema(['uuid' => 'abc', 'title' => 'Stored title'], ''));
        self::assertStringContainsString('"name":"Stored title"', $ext->schema(['uuid' => 'abc', 'title' => 'Stored title'], '  '));
        // Without a stored title, the live title from the embed response.
        self::assertStringContainsString('"name":"Live title"', $ext->schema(['uuid' => 'abc'], ''));
        self::assertStringContainsString('"name":"Live title"', $ext->schema(['uuid' => 'abc', 'title' => ''], null));
        self::assertStringContainsString('"name":"Headline"', $ext->schema(['uuid' => 'abc', 'title' => 'Stored title'], 'Headline'));
    }

    /**
     * The fourth argument is used when the description has no text left as plain text: one emptiness rule for
     * blanks, non-breaking spaces and empty paragraphs, and a visible "0" still counts as text.
     */
    public function testSchemaFallbackDescriptionIsUsedWhenTheDescriptionIsEmptyAsPlainText(): void
    {
        $ext = $this->schemaExtension();
        $fallback = '<p>Lead <b>text</b></p>';

        foreach ([null, '', '  ', '<p></p>', '<p>&nbsp;</p>', '<p>&#160;</p>', "\u{00A0}", '&nbsp;'] as $empty) {
            self::assertStringContainsString('"description":"Lead text"', $ext->schema(['uuid' => 'abc', 'title' => 'Clip'], 'Name', $empty, $fallback), var_export($empty, true));
        }
        self::assertStringContainsString('"description":"0"', $ext->schema(['uuid' => 'abc', 'title' => 'Clip'], 'Name', '0', $fallback));
        self::assertStringContainsString('"description":"Own"', $ext->schema(['uuid' => 'abc', 'title' => 'Clip'], 'Name', '<p>Own</p>', $fallback));
        self::assertStringNotContainsString('"description"', $ext->schema(['uuid' => 'abc', 'title' => 'Clip'], 'Name', '<p>&nbsp;</p>', '  '));
        self::assertStringNotContainsString('"description"', $ext->schema(['uuid' => 'abc', 'title' => 'Clip'], 'Name', null, null));
    }

    public function testSchemaPrintsTheCallersDescriptionAsPlainText(): void
    {
        $ext = $this->schemaExtension();

        self::assertStringContainsString('"description":"Short intro"', $ext->schema(['uuid' => 'abc', 'title' => 'Clip'], null, 'Short intro'));
        self::assertStringContainsString('"name":"Clip"', $ext->schema(['uuid' => 'abc', 'title' => 'Clip'], null, 'Short intro'));
        // Rich text (e.g. a text_editor field): tags stripped, entities decoded, whitespace collapsed.
        self::assertStringContainsString(
            '"description":"Fast videos for everyone \u0026 more."', // JSON_HEX_AMP
            $ext->schema(['uuid' => 'abc'], 'Clip', "<p>Fast <strong>videos</strong>\n for everyone</p><p>&amp; more.</p>"),
        );
    }

    public function testSchemaOmitsAnEmptyDescription(): void
    {
        $ext = $this->schemaExtension();

        self::assertStringNotContainsString('description', $ext->schema(['uuid' => 'abc', 'title' => 'Clip']));
        self::assertStringNotContainsString('description', $ext->schema(['uuid' => 'abc', 'title' => 'Clip'], 'Clip', null));
        self::assertStringNotContainsString('description', $ext->schema(['uuid' => 'abc', 'title' => 'Clip'], 'Clip', ''));
        self::assertStringNotContainsString('description', $ext->schema(['uuid' => 'abc', 'title' => 'Clip'], 'Clip', "  <p> </p>\n"));
    }

    public function testSchemaDescriptionCannotBreakOutOfTheScriptTag(): void
    {
        $html = $this->schemaExtension()->schema(['uuid' => 'abc', 'title' => 'Clip'], null, 'a &lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt; b');

        self::assertSame(1, substr_count($html, '</script>'));
        self::assertStringNotContainsString('<script>alert(1)', $html);
    }

    private function schemaExtension(): VideoOptimizerExtension
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        $resolver->getSources('abc')->willReturn(['poster' => null, 'hlsUrl' => null, 'duration' => null, 'sources' => [], 'uploadDate' => null]);

        return new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());
    }

    public function testBackgroundIsMarkedWithoutToggleWhenTheGlobalSettingIsOff(): void
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        $resolver->getSources('abc')->willReturn(['sources' => [], 'poster' => null, 'hlsUrl' => 'https://cdn.example.net/master.m3u8']);

        $on = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal());
        self::assertStringNotContainsString('data-vo-no-toggle', $on->renderBackground(['uuid' => 'abc']));

        $off = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager()->reveal(), playbackToggle: false);
        self::assertStringContainsString(' data-vo-no-toggle', $off->renderBackground(['uuid' => 'abc']));
    }

    public function testSchemaReturnsEmptyWithoutVideo(): void
    {
        self::assertSame('', $this->extension()->schema(null));
        self::assertSame('', $this->extension()->schema(['title' => 'x']));
    }

    public function testPlayerOptionsDefaultsAutoplayOnWhenInherited(): void
    {
        // No fields set -> click-to-play surfaces default autoplay on, controls/loop/muted inherit the theme.
        self::assertSame(
            ['autoplay' => '1', 'controls' => 'inherit', 'loop' => 'inherit', 'muted' => 'inherit'],
            $this->extension()->playerOptions([]),
        );
    }

    public function testPlayerOptionsHonorsExplicitValues(): void
    {
        self::assertSame(
            ['autoplay' => '0', 'controls' => '1', 'loop' => '0', 'muted' => '1'],
            $this->extension()->playerOptions(['autoplay' => '0', 'controls' => '1', 'loop' => '0', 'muted' => '1']),
        );
    }

    public function testPlayerFallsBackToGlobalDefaultWhenInherited(): void
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        $ext = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager('native')->reveal());

        self::assertSame('native', $ext->player(['player' => 'inherit']));
        self::assertSame('native', $ext->player([]));
        self::assertSame('native', $ext->player(null));
    }

    public function testPlayerHonorsExplicitBlockChoiceRegardlessOfDefault(): void
    {
        $resolver = $this->prophesize(VideoOptimizerEmbedResolver::class);
        $ext = new VideoOptimizerExtension('https://videooptimizer.eu', $resolver->reveal(), $this->settingsManager('native')->reveal());

        self::assertSame('hosted', $ext->player(['player' => 'hosted']));
    }
}
