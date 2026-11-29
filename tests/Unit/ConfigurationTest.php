<?php

declare(strict_types=1);

namespace Scale\VideoOptimizerBundle\Tests\Unit;

use PHPUnit\Framework\TestCase;
use Scale\VideoOptimizerBundle\DependencyInjection\Configuration;
use Symfony\Component\Config\Definition\Processor;

class ConfigurationTest extends TestCase
{
    public function testEmbedBaseUrlDefaultsToThePlayerHost(): void
    {
        $config = (new Processor())->processConfiguration(new Configuration(), []);

        self::assertSame('https://player.videooptimizer.eu', $config['embed_base_url']);
    }

    public function testConfiguredEmbedBaseUrlIsKept(): void
    {
        $config = (new Processor())->processConfiguration(new Configuration(), [['embed_base_url' => 'https://videooptimizer.eu']]);

        self::assertSame('https://videooptimizer.eu', $config['embed_base_url']);
    }

    public function testLookupBudgetsAndIndexIntervalHaveDefaults(): void
    {
        $config = (new Processor())->processConfiguration(new Configuration(), []);

        self::assertSame(30, $config['lookup_budget_site']);
        self::assertSame(10, $config['lookup_budget_client']);
        self::assertSame(15, $config['ownership_index_interval']);
    }

    /**
     * @return iterable<string, array{string, int}>
     */
    public static function invalidValues(): iterable
    {
        yield 'site budget zero' => ['lookup_budget_site', 0];
        yield 'site budget too high' => ['lookup_budget_site', 1001];
        yield 'client budget zero' => ['lookup_budget_client', 0];
        yield 'client budget too high' => ['lookup_budget_client', 1001];
        yield 'interval too short' => ['ownership_index_interval', 4];
        yield 'interval too long' => ['ownership_index_interval', 1441];
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('invalidValues')]
    public function testOutOfRangeValuesAreRejected(string $option, int $value): void
    {
        $this->expectException(\Symfony\Component\Config\Definition\Exception\InvalidConfigurationException::class);

        (new Processor())->processConfiguration(new Configuration(), [[$option => $value]]);
    }

    public function testBoundaryValuesAreAccepted(): void
    {
        $config = (new Processor())->processConfiguration(new Configuration(), [['lookup_budget_site' => 1, 'lookup_budget_client' => 1000, 'ownership_index_interval' => 5]]);

        self::assertSame([1, 1000, 5], [$config['lookup_budget_site'], $config['lookup_budget_client'], $config['ownership_index_interval']]);
    }
}
