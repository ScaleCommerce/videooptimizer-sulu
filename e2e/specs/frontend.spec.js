// @ts-check
const {test, expect} = require('@playwright/test');
const {IDS, fakeReset, mapFakeHost, watchErrors} = require('./helpers');

test.beforeEach(async ({page, request}) => {
    await fakeReset(request);
    await mapFakeHost(page);
});

test('demo page: markup, JSON-LD and no console errors', async ({page}) => {
    const errors = watchErrors(page);
    await page.goto('/videooptimizer');
    await expect(page.locator('.vo-facade').first()).toBeVisible();
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(ld.length).toBeGreaterThan(5);
    const first = JSON.parse(ld[0]);
    expect(first['@type']).toBe('VideoObject');
    expect(first.embedUrl).toContain(IDS.video);
    // Every VideoObject has the embed's upload date; blocks with visible text pass it as the description.
    const objects = ld.map((json) => JSON.parse(json)).filter((o) => o['@type'] === 'VideoObject');
    for (const o of objects) {
        expect(o.uploadDate).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/);
    }
    const described = objects.filter((o) => typeof o.description === 'string');
    expect(described.length).toBeGreaterThan(0);
    for (const o of described) {
        expect(o.description).not.toMatch(/[<>]/);
        expect(o.description.trim()).not.toBe('');
    }
    // The chapters blocks have no text of their own: the page passes the intro right before the first one as
    // schema_description; the second one follows a video block and gets none. The passed text is not printed twice.
    const chapters = (name) => objects.find((o) => o.name === name);
    expect(chapters('Kapitel · nativer Player').description).toBe('Der Kapitel-Block hat keinen eigenen Text: Dieser Absatz beschreibt das Video darunter auch im JSON-LD.');
    expect(chapters('Kapitel · gehosteter Player').description).toBeUndefined();
    await expect(page.getByText('Der Kapitel-Block hat keinen eigenen Text')).toHaveCount(1);
    expect(errors).toEqual([]);
});

test('facade: a click loads the player and moves the focus into it', async ({page}) => {
    await page.goto('/videooptimizer');
    const facade = page.locator('.vo-single .vo-facade').first();
    await facade.scrollIntoViewIfNeeded();
    await facade.click();
    const frame = page.locator('.vo-single iframe[title="E2E demo video"]').first();
    await expect(frame).toBeVisible();
    await expect(frame).toHaveAttribute('src', /\/embed\/e2e00000-0000-4000-8000-0000000000b1\?autoplay=1/);
    await expect(page.locator('.vo-single .vo-facade').first()).toHaveCount(0);
});

test('lightbox: opens, Escape closes it and the focus returns to the trigger', async ({page}) => {
    await page.goto('/videooptimizer');
    const trigger = page.locator('.vo-facade[data-vo-lightbox]').first();
    await trigger.scrollIntoViewIfNeeded();
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dialog = page.locator('dialog.vo-lightbox[open]');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('iframe')).toHaveAttribute('src', /embed/);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
});

test('chapters: a scene button seeks the native player', async ({page}) => {
    await page.goto('/videooptimizer');
    const chapters = page.locator('.vo-chapters').first();
    await chapters.scrollIntoViewIfNeeded();
    const video = chapters.locator('video');
    await chapters.locator('.vo-scene[aria-label$="Details"]').click();
    await expect.poll(async () => video.evaluate((v) => v.currentTime), {timeout: 15_000}).toBeGreaterThan(1.5);
});

test('native player plays the fake media', async ({page}) => {
    await page.goto('/videooptimizer');
    const video = page.locator('.vo-chapters video').first();
    await video.scrollIntoViewIfNeeded();
    await video.evaluate((v) => v.play().catch(() => {}));
    await expect.poll(async () => video.evaluate((v) => v.currentTime), {timeout: 15_000}).toBeGreaterThan(0.3);
});

test('video detail: a known uuid shows the video, an unknown uuid is a 404 with noindex', async ({page, request}) => {
    await page.goto('/videooptimizer-video?vo_video=' + IDS.video);
    await expect(page.locator('.vo-frame').first()).toBeVisible();
    const missing = await request.get('/videooptimizer-video?vo_video=e2e00000-0000-4000-8000-0000000000ff');
    expect(missing.status()).toBe(404);
    expect(missing.headers()['x-robots-tag']).toContain('noindex');
});

test('list: a card links to the detail page, which shows that video', async ({page}) => {
    await page.goto('/videooptimizer');
    const link = page.locator('.vo-list__link').first();
    await link.scrollIntoViewIfNeeded();
    await expect(link).toHaveAttribute('href', /videooptimizer-video\?vo_video=e2e00000-0000-4000-8000-0000000000b/);
    await link.click();
    await expect(page).toHaveURL(/videooptimizer-video\?vo_video=/);
    await expect(page.locator('.vo-frame').first()).toBeVisible();
});

test('mini player: a started player is pinned when scrolled away and Escape unpins it', async ({page}) => {
    await page.setViewportSize({width: 1280, height: 720});
    await page.goto('/videooptimizer');
    const wrap = page.locator('[data-vo-float]').first();
    await wrap.scrollIntoViewIfNeeded();
    const video = wrap.locator('video');
    // Not a script of the page: a play the plugin did not trigger itself counts as the visitor starting the video.
    // (hls.js may interrupt the first play() while it attaches: ask again until it runs)
    await expect.poll(async () => video.evaluate((v) => { if (v.paused) { v.play().catch(() => {}); } return !v.paused; }), {timeout: 15_000}).toBe(true);
    // Really playing before the scroll: the pin is decided once, when the player leaves the viewport.
    await expect.poll(async () => video.evaluate((v) => !v.paused && v.currentTime > 0.5), {timeout: 15_000}).toBe(true);
    // Far enough that the player is out of view whatever the theme's page height is.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(async () => wrap.evaluate((el) => el.getBoundingClientRect().bottom < 0)).toBe(true);
    await expect(wrap).toHaveClass(/vo-float--pinned/);
    // Escape works with the focus in the pinned player.
    await video.focus();
    await page.keyboard.press('Escape');
    await expect(wrap).not.toHaveClass(/vo-float--pinned/);
});
