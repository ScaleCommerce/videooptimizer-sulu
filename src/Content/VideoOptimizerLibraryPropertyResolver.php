<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\Content;

use Sulu\Content\Application\ContentResolver\Value\ContentView;
use Sulu\Content\Application\PropertyResolver\Resolver\PropertyResolverInterface;

/**
 * Resolves the `video_optimizer_library` property (the library select of the list and detail blocks): the stored
 * value is the library id as a plain string, or empty for "all libraries".
 */
class VideoOptimizerLibraryPropertyResolver implements PropertyResolverInterface
{
    public function resolve(mixed $data, string $locale, array $params = []): ContentView
    {
        if (!\is_string($data) || '' === trim($data)) {
            return ContentView::create(null, []);
        }

        return ContentView::create(trim($data), []);
    }

    public static function getType(): string
    {
        return 'video_optimizer_library';
    }
}
