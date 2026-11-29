<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle;

use Scale\VideoOptimizerBundle\Api\BaseUrlGuard;
use Scale\VideoOptimizerBundle\DependencyInjection\Compiler\UserAgentSiteUrlPass;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\HttpKernel\Bundle\Bundle;

class ScaleVideoOptimizerBundle extends Bundle
{
    public function boot(): void
    {
        parent::boot();

        // Set on every boot, so the test mode never leaks from one kernel to the next.
        BaseUrlGuard::setE2eMode(
            null !== $this->container
            && $this->container->hasParameter('scale_video_optimizer.e2e_mode')
            && true === $this->container->getParameter('scale_video_optimizer.e2e_mode')
            && 'e2e' === $this->container->getParameter('kernel.environment'),
        );
    }

    public function build(ContainerBuilder $container): void
    {
        parent::build($container);

        $container->addCompilerPass(new UserAgentSiteUrlPass());
    }
}
