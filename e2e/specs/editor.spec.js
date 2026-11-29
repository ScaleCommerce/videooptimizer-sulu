// @ts-check
const {test, expect} = require('@playwright/test');
const {fakeReset, login, mapFakeHost, watchErrors} = require('./helpers');

const PAGE = '/webspaces/scale-demo/pages/de/5c0a1e6e-7d3b-4c2a-9f10-0000000000de/content';

test.beforeEach(async ({page, request}) => {
    await fakeReset(request);
    await login(page, 'en');
    await mapFakeHost(page);
});

// The block list of the demo page: a collapsed block shows the picked video, an expanded one the block form.
test('blocks show the video and the form hides options that do not apply', async ({page}) => {
    const errors = watchErrors(page);
    await page.goto('/admin/#' + PAGE);
    await expect(page.getByText('Content blocks')).toBeVisible();

    // Collapsed preview: the video title (and poster) instead of the first select ("Embed player directly").
    await expect(page.locator('.vo-block-preview').first()).toContainText('E2E demo video');
    await expect(page.getByText('Embed player directly')).toHaveCount(0);

    // Expand the first "[VO] Single video" block (presentation facade, format original).
    await page.getByRole('switch', {name: /\[VO\] Single video/}).first().click();
    await expect(page.getByLabel('Format').first().or(page.getByText('Format').first())).toBeVisible();
    // Focal point only for a cropped format; the mini player only for the direct presentation.
    await expect(page.getByText('Focal point X (%)')).toHaveCount(0);
    await expect(page.getByText('Floating mini player')).toHaveCount(0);

    expect(errors.filter((e) => !/preview|iframe|fakeapi/i.test(e))).toEqual([]);
});

// The second single-video block is cropped (9:16) and direct: its form shows the focal point and the mini player.
test('a cropped, direct block shows the focal point and the mini player option', async ({page}) => {
    await page.goto('/admin/#' + PAGE);
    await expect(page.getByText('Content blocks')).toBeVisible();
    await page.getByRole('switch', {name: /\[VO\] Single video/}).nth(1).click();
    await expect(page.getByText('Focal point X (%)').first()).toBeVisible();
    await expect(page.getByText('Floating mini player').first()).toBeVisible();
});

// Edit a headline, save and publish, check the website.
test('edit a block, save and publish: the website shows the change with its JSON-LD', async ({page, request}) => {
    await page.goto('/admin/#' + PAGE);
    await expect(page.getByText('Content blocks')).toBeVisible();
    await page.getByRole('switch', {name: /\[VO\] Single video/}).first().click();
    const headline = page.getByLabel('Headline').first();
    const text = 'E2E edited headline ' + Date.now();
    await headline.fill(text);
    await page.getByRole('button', {name: /su-save/}).first().click();
    await page.getByText('Save and publish').locator('visible=true').first().click();
    await expect.poll(async () => (await (await request.get('/videooptimizer?e2e=' + Date.now())).text()).includes(text), {timeout: 20_000}).toBe(true);

    const html = await (await request.get('/videooptimizer?e2e=' + Date.now())).text();
    expect(html).toContain(text);
    expect(html).toContain('application/ld+json');
    expect(html).toContain('"@type":"VideoObject"');
});

// Insert a new block, pick a video in the selection overlay and see it in the collapsed block.
test('insert a block and pick a video in the overlay', async ({page}) => {
    await page.goto('/admin/#' + PAGE);
    await expect(page.getByText('Content blocks')).toBeVisible();
    const before = await page.getByRole('switch', {name: /\[VO\] Single video/}).count();
    await page.getByRole('button', {name: /Add block/i}).last().click();
    // The new block starts as "Intro text": switch its type.
    await page.getByRole('button', {name: /Intro text/}).last().click();
    await page.getByText('[VO] Single video', {exact: true}).last().click();
    await page.getByRole('button', {name: 'Select video'}).last().click();
    const overlay = page.locator('.vo-overlay');
    await expect(overlay).toBeVisible();
    await overlay.getByText('E2E Library', {exact: true}).first().click();
    await overlay.getByRole('button', {name: /E2E second video/}).click();
    await expect(page.getByText('E2E second video').first()).toBeVisible();
    expect(before).toBeGreaterThan(0);
});
