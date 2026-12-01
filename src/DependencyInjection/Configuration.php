<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\DependencyInjection;

use Symfony\Component\Config\Definition\Builder\TreeBuilder;
use Symfony\Component\Config\Definition\ConfigurationInterface;

class Configuration implements ConfigurationInterface
{
    public const DEFAULT_API_BASE_URL = 'https://api.videooptimizer.eu/api/v1';
    public const DEFAULT_EMBED_BASE_URL = 'https://player.videooptimizer.eu';

    public function getConfigTreeBuilder(): TreeBuilder
    {
        $treeBuilder = new TreeBuilder('scale_video_optimizer');

        $treeBuilder->getRootNode()
            ->children()
                ->scalarNode('api_base_url')
                    ->info('Base URL of the VideoOptimizer REST API (override for staging/self-hosted).')
                    ->defaultValue(self::DEFAULT_API_BASE_URL)
                    ->cannotBeEmpty()
                ->end()
                ->scalarNode('embed_base_url')
                    ->info('Base URL the public embed player is served from.')
                    ->defaultValue(self::DEFAULT_EMBED_BASE_URL)
                    ->cannotBeEmpty()
                ->end()
                ->booleanNode('e2e_mode')
                    ->info('Test only, accepted only in the `e2e` kernel environment: lets api_base_url and embed_base_url point to a plain-http local fake API. Leave off everywhere else; the base URL hardening stays untouched without it.')
                    ->defaultFalse()
                ->end()
                ->scalarNode('cache_pool')
                    ->info('Service id of a PSR-6/Symfony cache pool for the embed data. Must be shared between the admin and the website (default: a filesystem pool in the shared var directory). Point it at e.g. a Redis pool for multi-server setups.')
                    ->defaultNull()
                ->end()
                ->booleanNode('auto_inject_assets')
                    ->info('Automatically inject the frontend CSS/JS into pages that render a VideoOptimizer surface. Disable to wire the assets manually via the @ScaleVideoOptimizer/partials/assets.html.twig partial.')
                    ->defaultTrue()
                ->end()
                ->booleanNode('playback_toggle')
                    ->info('Add a pause/play button to looping background videos and to autoplaying native players without controls (WCAG 2.2.2). Switch it off only if the theme brings its own way to pause moving content that plays longer than five seconds. A single video opts out with `data-vo-no-toggle` on the <video> or an ancestor.')
                    ->defaultTrue()
                ->end()
                ->integerNode('lookup_budget_site')
                    ->info('Uncached video lookups (GET /videos/{uuid} for a uuid from the URL) per minute, site-wide. Used while the ownership index is missing, stale or incomplete, for videos the index lists as not ready, and for list cursors (`vo_cursor` pages).')
                    ->defaultValue(30)
                    ->min(1)
                    ->max(1000)
                ->end()
                ->integerNode('lookup_budget_client')
                    ->info('The share of that budget one client (IPv4 address or IPv6 /64) may use per minute.')
                    ->defaultValue(10)
                    ->min(1)
                    ->max(1000)
                ->end()
                ->integerNode('ownership_index_interval')
                    ->info('Minutes between refreshes of the ownership index (all video uuids of the token\'s organization). A snapshot older than twice this counts as missing.')
                    ->defaultValue(15)
                    ->min(5)
                    ->max(1440)
                ->end()
            ->end();

        return $treeBuilder;
    }
}
