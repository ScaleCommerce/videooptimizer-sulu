<?php

declare(strict_types=1);

namespace App\Command;

use Sulu\Content\Domain\Model\WorkflowInterface;
use Sulu\Messenger\Infrastructure\Symfony\Messenger\FlushMiddleware\EnableFlushStamp;
use Sulu\Page\Application\Message\ApplyWorkflowTransitionPageMessage;
use Sulu\Page\Application\Message\CreatePageMessage;
use Sulu\Page\Application\Message\ModifyPageMessage;
use Sulu\Page\Domain\Model\PageInterface;
use Sulu\Page\Domain\Repository\PageRepositoryInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Messenger\Envelope;
use Symfony\Component\Messenger\HandleTrait;
use Symfony\Component\Messenger\MessageBusInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;

/**
 * Dev-environment helper: (re)creates the demo content — the homepage with a showcase video and the
 * page "/videooptimizer" that uses every VideoOptimizer content block — and publishes both.
 * Idempotent: the demo page has a fixed uuid and is overwritten on every run (or kept with --if-missing).
 */
#[AsCommand(name: 'app:vo:demo-content', description: 'Create or reset the VideoOptimizer demo pages')]
final class DemoContentCommand extends Command
{
    use HandleTrait;

    private const WEBSPACE = 'scale-demo';
    private const LOCALE = 'de';
    private const DEMO_PAGE_UUID = '5c0a1e6e-7d3b-4c2a-9f10-0000000000de';
    private const DETAIL_PAGE_UUID = '5c0a1e6e-7d3b-4c2a-9f10-0000000000df';
    private const DEFAULT_VIDEO_UUID = 'e7ab89b1-b74f-42fd-b2a9-53bfe1d492a8';

    public function __construct(
        private readonly PageRepositoryInterface $pageRepository,
        private readonly HttpClientInterface $httpClient,
        #[Autowire(param: 'scale_video_optimizer.api_base_url')]
        private readonly string $apiBaseUrl,
        MessageBusInterface $messageBus,
    ) {
        parent::__construct();
        $this->messageBus = $messageBus;
    }

    protected function configure(): void
    {
        $this->addArgument('video', InputArgument::OPTIONAL, 'Video uuid (defaults to VO_DEMO_VIDEO_UUID or the public demo video)');
        $this->addOption('if-missing', null, InputOption::VALUE_NONE, 'Only create the demo content when the demo page does not exist yet');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $demoPageExists = null !== $this->pageRepository->findOneBy(['uuid' => self::DEMO_PAGE_UUID]);
        if ($demoPageExists && $input->getOption('if-missing')) {
            $io->writeln('Demo content exists – keeping it (reset with `just demo`).');

            return Command::SUCCESS;
        }

        $argument = $input->getArgument('video');
        $env = $_SERVER['VO_DEMO_VIDEO_UUID'] ?? $_ENV['VO_DEMO_VIDEO_UUID'] ?? null;
        $uuid = \trim(\is_string($argument) && '' !== $argument ? $argument : (\is_string($env) ? $env : ''));
        $video = $this->videoValue('' !== $uuid ? $uuid : self::DEFAULT_VIDEO_UUID);

        $homepage = $this->pageRepository->findOneBy(['webspaceKey' => self::WEBSPACE, 'parentId' => null]);
        if (null === $homepage) {
            $io->error('No homepage found – run "bin/adminconsole sulu:build dev" first.');

            return Command::FAILURE;
        }

        $this->save(new ModifyPageMessage(['uuid' => $homepage->getUuid()], $this->homepageData($video)));
        $this->publish($homepage->getUuid());

        $detailMessage = null === $this->pageRepository->findOneBy(['uuid' => self::DETAIL_PAGE_UUID])
            ? new CreatePageMessage(self::WEBSPACE, $homepage->getUuid(), ['uuid' => self::DETAIL_PAGE_UUID] + $this->detailPageData($video))
            : new ModifyPageMessage(['uuid' => self::DETAIL_PAGE_UUID], $this->detailPageData($video));
        $this->save($detailMessage);
        $this->publish(self::DETAIL_PAGE_UUID);

        $data = $this->demoPageData($video);
        $message = !$demoPageExists
            ? new CreatePageMessage(self::WEBSPACE, $homepage->getUuid(), ['uuid' => self::DEMO_PAGE_UUID] + $data)
            : new ModifyPageMessage(['uuid' => self::DEMO_PAGE_UUID], $data);
        $this->save($message);
        $this->publish(self::DEMO_PAGE_UUID);

        $io->success(\sprintf('Demo content published (video %s): "/", "/videooptimizer" and "/videooptimizer-video".', $video['uuid']));

        return Command::SUCCESS;
    }

    /**
     * The stored value of a video_optimizer field. Poster and title come from the public embed API,
     * so this works without an API token; without network the uuid alone still renders.
     *
     * @return array{uuid: string, libraryId: ?string, title: string, posterUrl: ?string}
     */
    private function videoValue(string $uuid): array
    {
        $value = ['uuid' => $uuid, 'libraryId' => null, 'title' => 'VideoOptimizer Demo', 'posterUrl' => null];

        try {
            $response = $this->httpClient->request('GET', \rtrim($this->apiBaseUrl, '/') . '/embed/' . \rawurlencode($uuid), ['timeout' => 5]);
            $data = $response->toArray()['data'] ?? [];
            if (\is_array($data)) {
                $value['title'] = \is_string($data['title'] ?? null) ? $data['title'] : $value['title'];
                $value['posterUrl'] = \is_string($data['poster'] ?? null) ? $data['poster'] : null;
            }
        } catch (\Throwable) {
            // Offline or unknown uuid: keep the defaults.
        }

        return $value;
    }

    /**
     * @param array<string, mixed> $video
     *
     * @return array<string, mixed>
     */
    private function homepageData(array $video): array
    {
        return [
            'locale' => self::LOCALE,
            'template' => 'homepage',
            'title' => 'Videos, die sofort laufen.',
            'url' => '/',
            'heroEyebrow' => 'VideoOptimizer für Sulu',
            'heroLead' => 'Redakteure wählen, laden und verwalten VideoOptimizer-Videos direkt im Sulu-Admin — ausgeliefert adaptiv über das CDN.',
            'video' => $video,
            'article' => '<p>Diese Seite ist Demo-Inhalt der lokalen Entwicklungsumgebung. Alle Content-Blocks zeigt die Seite <a href="/videooptimizer">VideoOptimizer</a>.</p>',
        ];
    }

    /**
     * @param array<string, mixed> $video
     *
     * @return array<string, mixed>
     */
    private function demoPageData(array $video): array
    {
        $player = ['player' => 'inherit', 'autoplay' => 'inherit', 'controls' => 'inherit', 'loop' => 'inherit', 'muted' => 'inherit'];

        return [
            'locale' => self::LOCALE,
            'template' => 'showcase',
            'title' => 'VideoOptimizer',
            'url' => '/videooptimizer',
            'navigationContexts' => ['main'],
            'blocks' => [
                [
                    'type' => 'vo_background_hero',
                    'video' => $video,
                    'eyebrow' => 'Background-Hero',
                    'headline' => 'Alle VideoOptimizer-Blöcke auf einer Seite',
                    'subline' => 'Stummes HLS-Hintergrundvideo, darüber Text und Call-to-Action.',
                    'ctaLabel' => 'Zur Produktseite',
                    'ctaUrl' => 'https://videooptimizer.eu/',
                    'overlay' => 'gradient',
                    'height' => 'large',
                    'priority' => true,
                ],
                [
                    'type' => 'intro',
                    'text' => '<p>Die Seite wird von <code>just demo</code> angelegt und bei jedem Lauf zurückgesetzt. Für eigene Experimente eine eigene Seite anlegen.</p>',
                ],
                [
                    'type' => 'vo_single_video',
                    'video' => $video,
                    'headline' => 'Einzelnes Video',
                    'caption' => 'Der Single-Video-Block: ein Video, eine Überschrift, eine Bildunterschrift.',
                    'presentation' => 'facade',
                    'priority' => false,
                ] + $player,
                [
                    'type' => 'vo_single_video',
                    'video' => $video,
                    'headline' => 'Format 9:16 · nativer Player',
                    'caption' => 'Dasselbe Video im Hochformat, Fokuspunkt oben.',
                    'presentation' => 'direct',
                    'format' => '9_16',
                    'focusX' => 50,
                    'focusY' => 15,
                    'floating' => true,
                    'priority' => false,
                ] + ['player' => 'native', 'autoplay' => '0'] + $player,
                [
                    'type' => 'vo_single_video',
                    'video' => $video,
                    'headline' => 'Format 21:9 · gehosteter Player',
                    'caption' => 'Als Banner zugeschnitten (fit=cover im Embed).',
                    'presentation' => 'direct',
                    'format' => '21_9',
                    'floating' => true,
                    'priority' => false,
                ] + ['player' => 'hosted', 'autoplay' => '0'] + $player,
                [
                    'type' => 'vo_media_split',
                    'video' => $video,
                    'side' => 'left',
                    'eyebrow' => 'Media-Split · Facade',
                    'headline' => 'Poster zuerst, Player erst beim Klick',
                    'text' => '<p>Die Facade lädt nur das Poster; der Player kommt erst beim Klick.</p>',
                    'presentation' => 'facade',
                    'priority' => false,
                ] + $player,
                [
                    'type' => 'vo_media_split',
                    'video' => $video,
                    'side' => 'right',
                    'eyebrow' => 'Media-Split · Lightbox',
                    'headline' => 'Video im Overlay',
                    'text' => '<p>Gleicher Block, Video rechts, Wiedergabe in der Lightbox.</p>',
                    'presentation' => 'lightbox',
                    'priority' => false,
                ] + $player,
                [
                    'type' => 'vo_spotlight',
                    'video' => $video,
                    'eyebrow' => 'Spotlight',
                    'headline' => 'Ein Video, volle Bühne',
                    'caption' => 'Direkt-Modus: der Player lädt, sobald er sichtbar wird.',
                    'presentation' => 'direct',
                    'priority' => false,
                ] + $player,
                [
                    'type' => 'intro',
                    'text' => '<p>Der Kapitel-Block hat keinen eigenen Text: Dieser Absatz beschreibt das Video darunter auch im JSON-LD.</p>',
                ],
                [
                    'type' => 'vo_video_chapters',
                    'video' => $video,
                    'headline' => 'Kapitel · nativer Player',
                    'sceneCount' => 5,
                    'sceneTitles' => "Einstieg\nMitte\nDetails\nAusblick\nFinale",
                    'floating' => true,
                ] + ['player' => 'native', 'autoplay' => '0'] + $player,
                [
                    'type' => 'vo_video_chapters',
                    'video' => $video,
                    'headline' => 'Kapitel · gehosteter Player',
                    'sceneCount' => 4,
                    'sceneTitles' => '',
                ] + ['player' => 'hosted', 'autoplay' => '0'] + $player,
                [
                    'type' => 'vo_video_grid',
                    'headline' => 'Video-Grid',
                    'intro' => 'Mehrere Videos als Raster, Wiedergabe in der Lightbox.',
                    'items' => [
                        ['type' => 'item', 'video' => $video, 'label' => 'Erstes Video'],
                        ['type' => 'item', 'video' => $video, 'label' => 'Zweites Video'],
                        ['type' => 'item', 'video' => $video, 'label' => 'Drittes Video'],
                    ],
                    'presentation' => 'lightbox',
                    'priority' => false,
                ] + $player,
                [
                    'type' => 'vo_video_list',
                    'headline' => 'Videoliste',
                    'intro' => 'Die fertigen Videos der Organisation; die Karten verlinken auf die Detailseite.',
                    'pageSize' => 6,
                    'detailPage' => self::DETAIL_PAGE_UUID,
                    'priority' => false,
                ] + $player,
            ],
        ];
    }

    /**
     * The target of the video list cards: a page with one video detail block (?vo_video=<uuid>).
     *
     * @param array<string, mixed> $video
     *
     * @return array<string, mixed>
     */
    private function detailPageData(array $video): array
    {
        return [
            'locale' => self::LOCALE,
            'template' => 'showcase',
            'title' => 'VideoOptimizer Video-Detail',
            'url' => '/videooptimizer-video',
            'blocks' => [
                [
                    'type' => 'vo_video_detail',
                    'video' => $video,
                    'presentation' => 'direct',
                    'player' => 'inherit', 'autoplay' => '0', 'controls' => 'inherit', 'loop' => 'inherit', 'muted' => 'inherit',
                ],
            ],
        ];
    }

    private function save(CreatePageMessage|ModifyPageMessage $message): PageInterface
    {
        /** @see \Sulu\Page\Application\MessageHandler\CreatePageMessageHandler */
        /** @var PageInterface $page */
        $page = $this->handle(new Envelope($message, [new EnableFlushStamp()]));

        return $page;
    }

    private function publish(string $uuid): void
    {
        $this->handle(new Envelope(new ApplyWorkflowTransitionPageMessage(
            identifier: ['uuid' => $uuid],
            locale: self::LOCALE,
            transitionName: WorkflowInterface::WORKFLOW_TRANSITION_PUBLISH,
        ), [new EnableFlushStamp()]));
    }
}
