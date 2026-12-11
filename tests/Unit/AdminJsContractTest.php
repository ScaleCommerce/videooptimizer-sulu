<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\Tests\Unit;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

/**
 * Source-level contract for the admin JS (no JS runner in this bundle): pins decisions that fail
 * silently when lost. The compiled copy in dist/ must carry them too.
 */
final class AdminJsContractTest extends TestCase
{
    private static function read(string $relative): string
    {
        $path = \dirname(__DIR__, 2) . '/src/Resources/js/' . $relative;
        self::assertFileExists($path);

        return (string) \file_get_contents($path);
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function roots(): iterable
    {
        yield 'source' => [''];
        yield 'dist' => ['dist/'];
    }

    #[DataProvider('roots')]
    public function testPartsUploadIsAbortable(string $root): void
    {
        $api = self::read($root . 'services/api.js');
        self::assertMatchesRegularExpression('/signal/', $api);
        self::assertMatchesRegularExpression('/method:\s*[\'"]PUT[\'"],\s*body:\s*blob,\s*signal/', $api);
    }

    #[DataProvider('roots')]
    public function testViewsAbortUploadsAndSkipCompleteAfterAbort(string $root): void
    {
        foreach (['fields/VideoSelectionOverlay.js', 'views/Videos.js'] as $file) {
            $code = self::read($root . $file);
            self::assertStringContainsString('new AbortController()', $code, $file);
            self::assertStringContainsString('componentWillUnmount', $code, $file);
            self::assertStringContainsString('uploadController !== controller', $code, $file . ': callbacks must ignore a superseded or aborted upload.');
            self::assertMatchesRegularExpression('/signal:\s*controller\.signal/', $code, $file . ': polling must stop on abort.');
            self::assertMatchesRegularExpression('/signal\.aborted/', $code, $file);
            self::assertMatchesRegularExpression('/uploadParts\)?\(.*controller\.signal[,)]/s', $code, $file);
            self::assertSame(1, preg_match('/completeUpload\)?\(\{/', $code, $m, \PREG_OFFSET_CAPTURE), $file);
            self::assertLessThan(
                $m[0][1],
                (int) strpos($code, 'signal.aborted'),
                $file . ': abort must be checked before completeUpload.',
            );
        }
        self::assertStringContainsString('abortUpload', self::read($root . 'fields/VideoSelectionOverlay.js'));
    }

    #[DataProvider('roots')]
    public function testPosterContentTypeFallsBackToMediaMimeTypeAndExtension(string $root): void
    {
        $api = self::read($root . 'services/api.js');
        self::assertStringContainsString('posterContentType', $api);
        self::assertStringContainsString('mimeType', $api);
        self::assertMatchesRegularExpression('/webp/', $api);
        self::assertStringContainsString('poster_unsupported_type', self::read($root . 'components/VideoDetail.js'));
        self::assertMatchesRegularExpression('/posterContentType\)?\(blob\.type, media\)/', self::read($root . 'components/VideoDetail.js'));
    }

    #[DataProvider('roots')]
    public function testVideoListsPageWithTheApiCursorInsteadOfLoadingEverything(string $root): void
    {
        foreach (['fields/VideoSelectionOverlay.js', 'views/Videos.js'] as $file) {
            $code = self::read($root . $file);
            self::assertStringContainsString('VideoPager', $code, $file);
            self::assertStringContainsString('getVideoPage', $code, $file);
            self::assertStringNotContainsString('getAllVideos', $code, $file . ': the whole organization must not be loaded at once.');
            self::assertStringContainsString('scale_videooptimizer.load_more', $code, $file);
        }
    }

    #[DataProvider('roots')]
    public function testUploadsShowProgressAndCanBeCancelled(string $root): void
    {
        self::assertStringContainsString('onProgress', self::read($root . 'services/api.js'));
        foreach (['fields/VideoSelectionOverlay.js', 'views/Videos.js'] as $file) {
            $code = self::read($root . $file);
            self::assertStringContainsString('UploadProgress', $code, $file);
            self::assertStringContainsString('cancelUpload', $code, $file);
            self::assertStringContainsString('uploadPercent', $code, $file);
        }
        self::assertStringContainsString('scale_videooptimizer.cancel_upload', self::read($root . 'components/UploadProgress.js'));
    }

    #[DataProvider('roots')]
    public function testViewsShowFeedbackAtTheTopInSulusSnackbar(string $root): void
    {
        $feedback = self::read($root . 'components/Feedback.js');
        self::assertStringContainsString('sulu-admin-bundle/components/Snackbar', $feedback);
        self::assertStringContainsString('sticky', self::read($root . 'styles.css'));
        self::assertMatchesRegularExpression('/role[=:]\s*["\']alert["\']/', $feedback, 'Errors announce as alert.');
        self::assertMatchesRegularExpression('/role[=:]\s*["\']status["\']/', $feedback, 'The rest as status; both regions stay mounted.');
        self::assertStringContainsString('onMessage', self::read($root . 'views/Videos.js'), 'The detail reports to the view: one feedback bar per view.');

        foreach (['views/Videos.js', 'views/Libraries.js', 'views/Settings.js', 'components/VideoDetail.js'] as $file) {
            $code = self::read($root . $file);
            self::assertStringContainsString('Feedback', $code, $file);
            self::assertStringNotContainsString('vo-message vo-message--error', $code, $file . ': messages go through Feedback, not a block at the page bottom.');
        }
        self::assertStringContainsString('video_saved', self::read($root . 'components/VideoDetail.js'));
        self::assertStringContainsString('library_saved', self::read($root . 'views/Libraries.js'));
    }

    #[DataProvider('roots')]
    public function testTheWebhookSecretHasItsOwnSave(string $root): void
    {
        self::assertStringContainsString('onSave', self::read($root . 'components/WebhookSettings.js'));
        $settings = self::read($root . 'views/Settings.js');
        self::assertStringContainsString('handleSaveWebhook', $settings);
        self::assertStringContainsString('fresh.defaultLibraryId', $settings, 'A webhook-only save sends the freshly read defaults, never a stale copy.');
        self::assertStringContainsString('ready', self::read($root . 'components/WebhookSettings.js'), 'No save before the settings are loaded.');
    }

    #[DataProvider('roots')]
    public function testAFailedLoadShowsNoEmptyStateOrCreateAction(string $root): void
    {
        self::assertStringContainsString('loadFailed', self::read($root . 'views/Videos.js'));
        self::assertStringContainsString('loadFailed', self::read($root . 'views/Libraries.js'));
        // One shared error state (reason, link to the settings, retry) instead of empty states next to an error.
        self::assertStringContainsString('ApiNotice', self::read($root . 'views/Videos.js'));
        self::assertStringContainsString('ApiNotice', self::read($root . 'views/Libraries.js'));
        self::assertStringContainsString('scale_videooptimizer.retry', self::read($root . 'components/ApiNotice.js'));
        self::assertStringContainsString('scale_videooptimizer.open_settings', self::read($root . 'components/ApiNotice.js'));
    }

    #[DataProvider('roots')]
    public function testSlowProcessingGetsAHint(string $root): void
    {
        $videos = self::read($root . 'views/Videos.js');
        self::assertStringContainsString('processing_slow_hint', $videos);
        self::assertStringContainsString('PROCESSING_SLOW_MS', $videos);
        self::assertStringContainsString('uploadSlow', $videos, 'Upload and URL import have separate flags.');
        self::assertStringContainsString('ingestSlow', $videos);
    }

    #[DataProvider('roots')]
    public function testDetailControlsAreNamedForAssistiveTechnology(string $root): void
    {
        $detail = self::read($root . 'components/VideoDetail.js');
        self::assertStringContainsString("scale_videooptimizer.play_video'", $detail, 'The preview button plays; it does not "use" the video.');
        self::assertMatchesRegularExpression('/FormField.{0,40}id[=:]\s*["\']vo-video-title["\']/s', $detail);
        self::assertMatchesRegularExpression('/htmlFor[=:]\s*\{?id\}?/', self::read($root . 'components/FormField.js'));
        self::assertStringContainsString('aria-pressed', $detail);
        self::assertStringContainsString('FrameThumb', $detail);
        self::assertStringContainsString('thumbnail_n', self::read($root . 'components/FrameThumb.js'), 'Each frame is named "Frame N".');
        self::assertStringContainsString('aria-pressed', self::read($root . 'views/Libraries.js'));
    }

    public function testCountsUseIcuPlurals(): void
    {
        foreach (['en', 'de'] as $locale) {
            $json = (string) file_get_contents(\dirname(__DIR__, 2) . '/src/Resources/translations/admin.' . $locale . '.json');
            self::assertStringNotContainsString('(s)', $json, $locale);
            self::assertStringNotContainsString('(en)', $json, $locale);
            self::assertStringContainsString('{count, plural,', $json, $locale);
        }
    }
}
