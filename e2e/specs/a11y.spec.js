// @ts-check
const {test, expect} = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const {IDS, fakeReset, login, mapFakeHost, openAdmin} = require('./helpers');

// No serious or critical violations. Rules that need the design of the host (Sulu's own admin chrome, the demo
// theme) are not ours to fix: the scan covers the bundle's own markup.
// Sulu's own folder tiles and checkboxes (hashed CSS-module classes) are excluded: their markup is not ours.
const SULU_COMPONENTS = ['[class*="folder--"]', '[class*="checkbox--"]', '[class*="visible--"]'];

async function scan(page, include) {
    let builder = new AxeBuilder({page}).include(include).withTags(['wcag2a', 'wcag2aa']);
    for (const selector of SULU_COMPONENTS) {
        builder = builder.exclude(selector);
    }
    const results = await builder.analyze();
    const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => v.id + ': ' + v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | '))).toEqual([]);
}

test.beforeEach(async ({page, request}) => {
    await fakeReset(request);
    await mapFakeHost(page);
});

test.describe('admin', () => {
    test.beforeEach(async ({page}) => { await login(page, 'en'); });

    for (const [name, hash] of [
        ['settings', '/videooptimizer/settings'],
        ['libraries', '/videooptimizer/libraries'],
        ['library', '/videooptimizer/libraries?library=' + IDS.library],
        ['videos', '/videooptimizer/videos?library=' + IDS.library],
        ['video detail', '/videooptimizer/videos?library=' + IDS.library + '&video=' + IDS.video],
    ]) {
        test(name + ' has no serious accessibility violations', async ({page}) => {
            await openAdmin(page, hash);
            await page.waitForLoadState('networkidle');
            await scan(page, '.vo-page');
        });
    }
});

test('demo page has no serious accessibility violations in the video blocks', async ({page}) => {
    await page.goto('/videooptimizer');
    await page.waitForLoadState('networkidle');
    await scan(page, '.vo-block');
});
