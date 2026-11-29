<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\Schedule;

use Symfony\Component\Console\Messenger\RunCommandMessage;
use Symfony\Component\Scheduler\Attribute\AsSchedule;
use Symfony\Component\Scheduler\RecurringMessage;
use Symfony\Component\Scheduler\Schedule;
use Symfony\Component\Scheduler\ScheduleProviderInterface;

/**
 * Optional (only registered when symfony/scheduler is installed): runs `videooptimizer:index` every
 * `ownership_index_interval` minutes. Consume it with `messenger:consume scheduler_videooptimizer`.
 */
#[AsSchedule('videooptimizer')]
class OwnershipIndexSchedule implements ScheduleProviderInterface
{
    public function __construct(private int $intervalMinutes)
    {
    }

    public function getSchedule(): Schedule
    {
        return (new Schedule())->add(RecurringMessage::every($this->intervalMinutes . ' minutes', new RunCommandMessage('videooptimizer:index')));
    }
}
