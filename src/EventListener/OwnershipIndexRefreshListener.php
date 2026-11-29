<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\EventListener;

use Scale\VideoOptimizerBundle\Service\OwnershipIndex;
use Symfony\Component\HttpKernel\Event\TerminateEvent;

/**
 * Refreshes a due ownership index after the response has been sent (without a system cron or scheduler).
 */
class OwnershipIndexRefreshListener
{
    public function __construct(private OwnershipIndex $index)
    {
    }

    public function onKernelTerminate(TerminateEvent $event): void
    {
        $this->index->refreshIfRequested();
    }
}
