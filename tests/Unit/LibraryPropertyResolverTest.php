<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\Tests\Unit;

use PHPUnit\Framework\TestCase;
use Scale\VideoOptimizerBundle\Content\VideoOptimizerLibraryPropertyResolver;

final class LibraryPropertyResolverTest extends TestCase
{
    public function testResolvesTheStoredLibraryIdOrNull(): void
    {
        $resolver = new VideoOptimizerLibraryPropertyResolver();

        self::assertSame('video_optimizer_library', VideoOptimizerLibraryPropertyResolver::getType());
        self::assertSame('abc', $resolver->resolve(' abc ', 'en')->getContent());
        self::assertNull($resolver->resolve('', 'en')->getContent());
        self::assertNull($resolver->resolve(null, 'en')->getContent());
        self::assertNull($resolver->resolve(['x'], 'en')->getContent());
    }

    public function testBlockTemplatesUseTheLibrarySelectAndConditions(): void
    {
        $dir = \dirname(__DIR__, 2) . '/src/Resources/config/templates/blocks/';
        foreach (['video_list.xml', 'video_detail.xml'] as $file) {
            self::assertStringContainsString('name="libraryId" type="video_optimizer_library"', (string) file_get_contents($dir . $file));
        }
        $single = (string) file_get_contents($dir . 'single_video.xml');
        self::assertStringContainsString('name="focusX" type="number" visibleCondition="__parent.format &amp;&amp; __parent.format != \'original\'"', $single);
        self::assertStringContainsString('name="floating" type="checkbox" visibleCondition="__parent.presentation == \'direct\'"', $single);
        self::assertStringContainsString('sulu.block_preview', $single);
        simplexml_load_string($single) ?: self::fail('single_video.xml is not well-formed');
    }

    public function testAnUpstream404CarriesTheNotFoundCode(): void
    {
        $described = \Scale\VideoOptimizerBundle\Controller\Admin\ApiErrorResponse::describe(new \Scale\VideoOptimizerBundle\Api\VideoOptimizerException('Video not found', 404));

        self::assertSame(404, $described['status']);
        self::assertSame('not_found', $described['body']['code']);
    }
}
