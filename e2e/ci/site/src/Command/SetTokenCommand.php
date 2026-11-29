<?php

declare(strict_types=1);

namespace App\Command;

use Scale\VideoOptimizerBundle\Service\SettingsManager;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

/**
 * Dev-environment helper: stores the VideoOptimizer API token (encrypted, like the admin settings form does).
 * The token comes from the argument or VO_API_TOKEN (.env.local); an empty value leaves the settings untouched.
 */
#[AsCommand(name: 'app:vo:token', description: 'Store the VideoOptimizer API token from VO_API_TOKEN (.env.local)')]
final class SetTokenCommand extends Command
{
    public function __construct(private readonly SettingsManager $settingsManager)
    {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this->addArgument('token', InputArgument::OPTIONAL, 'Token (vp_…); defaults to VO_API_TOKEN');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $argument = $input->getArgument('token');
        $env = $_SERVER['VO_API_TOKEN'] ?? $_ENV['VO_API_TOKEN'] ?? null;
        $token = \trim(\is_string($argument) ? $argument : (\is_string($env) ? $env : ''));

        if ('' === $token) {
            $io->note($this->settingsManager->isConfigured()
                ? 'VO_API_TOKEN is empty – keeping the token already stored in the settings.'
                : 'VO_API_TOKEN is empty – no token stored. Set it in .env.local or in the admin (Settings → VideoOptimizer).');

            return Command::SUCCESS;
        }

        if ($token === $this->settingsManager->getApiToken()) {
            $io->writeln('VideoOptimizer token unchanged.');

            return Command::SUCCESS;
        }

        $this->settingsManager->save(
            $token,
            $this->settingsManager->getDefaultLibraryId(),
            $this->settingsManager->getSettings()->getDefaultPlayer(),
        );
        $io->success('VideoOptimizer token stored (encrypted).');

        return Command::SUCCESS;
    }
}
