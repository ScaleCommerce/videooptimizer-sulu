<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\DependencyInjection;

use Scale\VideoOptimizerBundle\Schedule\OwnershipIndexSchedule;
use Symfony\Component\Config\Definition\Exception\InvalidConfigurationException;
use Symfony\Component\Config\FileLocator;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\DependencyInjection\Extension\Extension;
use Symfony\Component\DependencyInjection\Extension\PrependExtensionInterface;
use Symfony\Component\DependencyInjection\Loader\PhpFileLoader;
use Symfony\Component\Scheduler\ScheduleProviderInterface;

class ScaleVideoOptimizerExtension extends Extension implements PrependExtensionInterface
{
    public function load(array $configs, ContainerBuilder $container): void
    {
        $config = $this->processConfiguration(new Configuration(), $configs);
        $apiBaseUrl = \is_string($config['api_base_url'] ?? null) ? $config['api_base_url'] : Configuration::DEFAULT_API_BASE_URL;
        $embedBaseUrl = \is_string($config['embed_base_url'] ?? null) ? $config['embed_base_url'] : Configuration::DEFAULT_EMBED_BASE_URL;
        $container->setParameter('scale_video_optimizer.api_base_url', $apiBaseUrl);
        $container->setParameter('scale_video_optimizer.embed_base_url', $embedBaseUrl);
        $e2eMode = (bool) ($config['e2e_mode'] ?? false);
        if ($e2eMode && 'e2e' !== $container->getParameter('kernel.environment')) {
            throw new InvalidConfigurationException('scale_video_optimizer.e2e_mode is only accepted in the "e2e" kernel environment.');
        }
        $container->setParameter('scale_video_optimizer.e2e_mode', $e2eMode);
        $container->setParameter('scale_video_optimizer.auto_inject_assets', (bool) ($config['auto_inject_assets'] ?? true));
        // No cast: an env placeholder (%env(bool:…)%, a string here) must reach the container unresolved.
        $playbackToggle = $config['playback_toggle'] ?? true;
        $container->setParameter('scale_video_optimizer.playback_toggle', \is_bool($playbackToggle) || \is_string($playbackToggle) ? $playbackToggle : true);
        // Kept as processed: an %env(int:…)% placeholder is resolved at runtime.
        $container->setParameter('scale_video_optimizer.lookup_budget_site', self::scalar($config['lookup_budget_site'] ?? null, 30));
        $container->setParameter('scale_video_optimizer.lookup_budget_client', self::scalar($config['lookup_budget_client'] ?? null, 10));
        $container->setParameter('scale_video_optimizer.ownership_index_interval', self::scalar($config['ownership_index_interval'] ?? null, 15));

        $loader = new PhpFileLoader($container, new FileLocator(__DIR__ . '/../Resources/config'));
        $loader->load('services.php');

        // The embed cache is invalidated from the admin kernel but read by the website kernel, which
        // have separate cache.app directories before Symfony 7.4. A pool in the shared dir reaches both.
        $container->setParameter(
            'scale_video_optimizer.cache_directory',
            $container->hasParameter('kernel.share_dir') ? '%kernel.share_dir%' : '%kernel.project_dir%/var/share/%kernel.environment%',
        );
        if (interface_exists(ScheduleProviderInterface::class)) {
            // Optional: with symfony/scheduler installed the index refresh gets a schedule of its own.
            $container->register(OwnershipIndexSchedule::class, OwnershipIndexSchedule::class)
                ->setArgument('$intervalMinutes', '%scale_video_optimizer.ownership_index_interval%')
                ->setAutoconfigured(true);
        }
        if (\is_string($config['cache_pool'] ?? null) && '' !== $config['cache_pool']) {
            $container->setAlias('scale_video_optimizer.cache', $config['cache_pool']);
        }
    }

    /**
     * Registers the bundle's template directories with Sulu so consumers get everything without
     * copying files: the "VideoOptimizer showcase" page template appears in the admin dropdown, and
     * the four content blocks become globally referenceable from any template via
     * `<type ref="vo_media_split"/>` (and the other vo_* keys).
     */
    public function prepend(ContainerBuilder $container): void
    {
        if (!$container->hasExtension('sulu_admin')) {
            return;
        }

        $templatesDir = \dirname(__DIR__) . '/Resources/config/templates';

        $container->prependExtensionConfig('sulu_admin', [
            'templates' => [
                'page' => [
                    'directories' => [
                        'videooptimizer' => $templatesDir . '/pages',
                    ],
                ],
                'block' => [
                    'directories' => [
                        'videooptimizer' => $templatesDir . '/blocks',
                    ],
                ],
            ],
        ]);
    }

    private static function scalar(mixed $value, int $default): int|string
    {
        return \is_int($value) || \is_string($value) ? $value : $default;
    }

    public function getAlias(): string
    {
        return 'scale_video_optimizer';
    }
}
