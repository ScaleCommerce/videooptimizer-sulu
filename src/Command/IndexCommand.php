<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\Command;

use Scale\VideoOptimizerBundle\Service\OwnershipIndex;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

/**
 * Builds the ownership index (all video uuids of the token's organization): run it from the system cron every
 * few minutes (at most every `ownership_index_interval`), or let the optional Symfony Scheduler schedule do it.
 */
#[AsCommand(
    name: 'videooptimizer:index',
    description: 'Rebuild the ownership index that verifies video uuids from URLs without an API call per uuid.',
)]
class IndexCommand extends Command
{
    public function __construct(private OwnershipIndex $index)
    {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this->addOption('status', null, InputOption::VALUE_NONE, 'Show the state of the index instead of rebuilding it.');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        if ((bool) $input->getOption('status')) {
            $status = $this->index->status();
            if (!$status['exists']) {
                $io->writeln('No ownership index yet. Run "videooptimizer:index" to build it.');

                return Command::SUCCESS;
            }
            $io->definitionList(
                ['Videos' => (string) $status['count']],
                ['Built at' => date('Y-m-d H:i:s', (int) $status['built_at'])],
                ['Complete' => $status['complete'] ? 'yes' : 'no (cut off by the time or page budget)'],
                ['Fresh' => $status['fresh'] ? 'yes' : 'no (older than twice the interval; lookups fall back to the API)'],
                ['Interval' => $status['interval'] . ' minutes'],
            );

            return Command::SUCCESS;
        }

        $result = $this->index->build();
        if ($result['locked']) {
            $io->warning('Another build is running; nothing done.');

            return Command::SUCCESS;
        }
        if (!$result['ok']) {
            $io->error('Build failed, the previous index is kept: ' . $result['message']);

            return Command::FAILURE;
        }
        $io->success(sprintf('Indexed %d videos in %d API call(s)%s.', $result['count'], $result['pages'], $result['complete'] ? '' : ' (incomplete: cut off by the time or page budget)'));

        return Command::SUCCESS;
    }
}
