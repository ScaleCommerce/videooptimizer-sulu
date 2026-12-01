<?php

declare(strict_types=1);

use Scale\VideoOptimizerBundle\Admin\VideoOptimizerAdmin;
use Scale\VideoOptimizerBundle\Api\UserAgentProvider;
use Scale\VideoOptimizerBundle\Api\VideoOptimizerClient;
use Scale\VideoOptimizerBundle\Command\IndexCommand;
use Scale\VideoOptimizerBundle\Command\InstallCommand;
use Scale\VideoOptimizerBundle\Command\UninstallCommand;
use Scale\VideoOptimizerBundle\Content\VideoOptimizerLibraryPropertyResolver;
use Scale\VideoOptimizerBundle\Content\VideoOptimizerPropertyResolver;
use Scale\VideoOptimizerBundle\Controller\Admin\LibraryController;
use Scale\VideoOptimizerBundle\Controller\Admin\SavingsController;
use Scale\VideoOptimizerBundle\Controller\Admin\SettingsController;
use Scale\VideoOptimizerBundle\Controller\Admin\SubtitleController;
use Scale\VideoOptimizerBundle\Controller\Admin\VideoController;
use Scale\VideoOptimizerBundle\Controller\WebhookController;
use Scale\VideoOptimizerBundle\EventListener\AdminPermissionListener;
use Scale\VideoOptimizerBundle\EventListener\AssetInjectionListener;
use Scale\VideoOptimizerBundle\EventListener\EmbedPageCacheListener;
use Scale\VideoOptimizerBundle\EventListener\OwnershipIndexRefreshListener;
use Scale\VideoOptimizerBundle\Security\TokenCipher;
use Scale\VideoOptimizerBundle\Service\EmbedRenderState;
use Scale\VideoOptimizerBundle\Service\OwnershipIndex;
use Scale\VideoOptimizerBundle\Service\SettingsManager;
use Scale\VideoOptimizerBundle\Service\VideoListProvider;
use Scale\VideoOptimizerBundle\Service\VideoOptimizerEmbedResolver;
use Scale\VideoOptimizerBundle\Service\VideoOwnership;
use Scale\VideoOptimizerBundle\Twig\VideoOptimizerExtension;
use Symfony\Component\Cache\Adapter\FilesystemAdapter;
use Symfony\Component\DependencyInjection\Loader\Configurator\ContainerConfigurator;

use function Symfony\Component\DependencyInjection\Loader\Configurator\param;
use function Symfony\Component\DependencyInjection\Loader\Configurator\service;

// scale_video_optimizer.api_base_url / .embed_base_url are set by the DI extension from config.
return static function (ContainerConfigurator $container): void {
    $services = $container->services()
        ->defaults()
        ->autowire()
        ->autoconfigure()
        ->private();

    $services->set(TokenCipher::class)
        ->args([param('kernel.secret')]);

    $services->set(SettingsManager::class)
        ->args([
            service('doctrine.orm.entity_manager'),
            service(TokenCipher::class),
        ]);

    $services->set(InstallCommand::class)
        ->args([
            service('doctrine.orm.entity_manager'),
            param('kernel.project_dir'),
            service('sulu.repository.role')->nullOnInvalid(),
        ]);

    $services->set(UninstallCommand::class)
        ->args([
            service('doctrine.orm.entity_manager'),
            param('kernel.project_dir'),
        ]);

    // $configuredSiteUrl is set by UserAgentSiteUrlPass from framework.router.default_uri.
    $services->set(UserAgentProvider::class)
        ->arg('$requestStack', service('request_stack')->nullOnInvalid());

    $services->set(VideoOptimizerClient::class)
        ->args([
            service('http_client'),
            service(SettingsManager::class),
            param('scale_video_optimizer.api_base_url'),
            service(UserAgentProvider::class),
            service('logger')->nullOnInvalid(),
        ]);

    $services->set(VideoOptimizerAdmin::class)
        ->args([
            service('sulu_admin.view_builder_factory'),
            service('sulu_security.security_checker')->nullOnInvalid(),
        ]);

    // Enforces the `_vo_permission` requirement of the admin proxy routes.
    $services->set(AdminPermissionListener::class)
        ->args([service('sulu_security.security_checker')->nullOnInvalid()])
        ->tag('kernel.event_subscriber');

    $services->set(VideoOptimizerPropertyResolver::class)
        ->tag('sulu_content.property_resolver');

    $services->set(VideoOptimizerLibraryPropertyResolver::class)
        ->tag('sulu_content.property_resolver');

    // Shared between the admin and website kernels; replace via the `cache_pool` config option.
    $services->set('scale_video_optimizer.cache', FilesystemAdapter::class)
        ->args([
            'scale_video_optimizer',
            0,
            param('scale_video_optimizer.cache_directory'),
        ]);

    $services->set(EmbedRenderState::class)
        ->tag('kernel.reset', ['method' => 'reset']);

    $services->set(VideoOptimizerEmbedResolver::class)
        ->args([
            service(VideoOptimizerClient::class),
            service('scale_video_optimizer.cache'),
            service(EmbedRenderState::class),
            service('sulu_http_cache.reference_store')->nullOnInvalid(),
            service(VideoOwnership::class),
        ]);

    $services->set(VideoListProvider::class)
        ->args([
            service(VideoOptimizerClient::class),
            service('scale_video_optimizer.cache'),
            service(EmbedRenderState::class),
            service(VideoOwnership::class),
        ]);

    $services->set(VideoOwnership::class)
        ->args([
            service(VideoOptimizerClient::class),
            service('scale_video_optimizer.cache'),
            service(EmbedRenderState::class),
            service(SettingsManager::class),
            service('sulu_http_cache.reference_store')->nullOnInvalid(),
            service('request_stack')->nullOnInvalid(),
            param('scale_video_optimizer.lookup_budget_site'),
            param('scale_video_optimizer.lookup_budget_client'),
            service(OwnershipIndex::class),
            service('logger')->nullOnInvalid(),
        ]);

    $services->set(OwnershipIndex::class)
        ->args([
            service(VideoOptimizerClient::class),
            service('scale_video_optimizer.cache'),
            service(SettingsManager::class),
            param('scale_video_optimizer.ownership_index_interval'),
            service('logger')->nullOnInvalid(),
        ])
        ->tag('kernel.reset', ['method' => 'reset']);

    $services->set(IndexCommand::class)
        ->args([service(OwnershipIndex::class)]);

    // Refreshes a due index after the response (without a system cron or scheduler).
    $services->set(OwnershipIndexRefreshListener::class)
        ->args([service(OwnershipIndex::class)])
        ->tag('kernel.event_listener', ['event' => 'kernel.terminate', 'method' => 'onKernelTerminate']);

    // Runs late so it sees the lifetime Sulu's cache-lifetime enhancer already set.
    $services->set(EmbedPageCacheListener::class)
        ->args([service(EmbedRenderState::class)])
        ->tag('kernel.event_listener', ['event' => 'kernel.response', 'method' => 'onKernelResponse', 'priority' => -1000]);

    $services->set(VideoOptimizerExtension::class)
        ->args([
            param('scale_video_optimizer.embed_base_url'),
            service(VideoOptimizerEmbedResolver::class),
            service(SettingsManager::class),
            service('logger')->nullOnInvalid(),
            param('scale_video_optimizer.api_base_url'),
            service(VideoListProvider::class),
            service('translator')->nullOnInvalid(),
            service(VideoOwnership::class),
            service(EmbedRenderState::class),
            param('scale_video_optimizer.playback_toggle'),
        ])
        ->tag('twig.extension');

    $services->set(AssetInjectionListener::class)
        ->args([
            service('twig'),
            param('scale_video_optimizer.auto_inject_assets'),
        ])
        ->tag('kernel.event_listener', ['event' => 'kernel.response', 'method' => 'onKernelResponse']);

    // Admin proxy controllers
    $services->set(SettingsController::class)
        ->public()
        ->args([
            service(SettingsManager::class),
            service(VideoOptimizerClient::class),
            service('scale_video_optimizer.cache'),
        ])
        ->tag('controller.service_arguments');

    // Public webhook receiver (website kernel, route from routing_website.yaml)
    $services->set(WebhookController::class)
        ->public()
        ->args([
            service(SettingsManager::class),
            service(VideoOptimizerEmbedResolver::class),
            service('scale_video_optimizer.cache'),
            service('sulu_http_cache.cache_manager')->nullOnInvalid(),
            service('logger')->nullOnInvalid(),
            service(OwnershipIndex::class),
        ])
        ->tag('controller.service_arguments');

    $services->set(LibraryController::class)
        ->public()
        ->args([
            service(VideoOptimizerClient::class),
            service(VideoOptimizerEmbedResolver::class),
            service(OwnershipIndex::class),
        ])
        ->tag('controller.service_arguments');

    $services->set(SavingsController::class)
        ->public()
        ->args([service(VideoOptimizerClient::class)])
        ->tag('controller.service_arguments');

    $services->set(SubtitleController::class)
        ->public()
        ->args([
            service(VideoOptimizerClient::class),
            service(VideoOptimizerEmbedResolver::class),
        ])
        ->tag('controller.service_arguments');

    $services->set(VideoController::class)
        ->public()
        ->args([
            service(VideoOptimizerClient::class),
            service(VideoOptimizerEmbedResolver::class),
            service(OwnershipIndex::class),
        ])
        ->tag('controller.service_arguments');
};
