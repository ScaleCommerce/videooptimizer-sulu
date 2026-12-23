// @ts-check
const {test, expect} = require('@playwright/test');
const {IDS, fakeReset, fakeMode, fakeState, login, openAdmin, watchErrors} = require('./helpers');

test.beforeEach(async ({page, request}) => {
    await fakeReset(request);
    await login(page, 'en');
});

test('library: open from the list, rename, save from the toolbar', async ({page, request}) => {
    await openAdmin(page, '/videooptimizer/libraries');
    await page.getByText('E2E Library', {exact: true}).first().click();
    await expect(page).toHaveURL(new RegExp('library=' + IDS.library));
    const name = page.getByLabel('Name');
    await expect(name).toHaveValue('E2E Library');
    await name.fill('E2E Library renamed');
    await page.getByRole('button', {name: 'Save'}).click();
    await expect(page.getByText('Library saved.').first()).toBeVisible();
    const state = await fakeState(request);
    expect(state.libraries.find((l) => l.id === IDS.library).name).toBe('E2E Library renamed');
    // A rename must not send the ladder: the API deletes the renditions of every option missing in it.
    expect(state.libraryPatches).toEqual([{name: 'E2E Library renamed', description: ''}]);
});

test('library: removing a resolution asks first, cancel keeps the form', async ({page, request}) => {
    await openAdmin(page, '/videooptimizer/libraries?library=' + IDS.library);
    const chip = page.getByRole('button', {name: '480p', exact: true});
    await chip.click();
    await page.getByRole('button', {name: 'Save', exact: true}).click();
    await expect(page.getByText('Delete qualities?')).toBeVisible();
    await page.getByRole('button', {name: 'Cancel'}).click();
    await expect(chip).toHaveAttribute('aria-pressed', 'false');
    expect((await fakeState(request)).libraryPatches).toEqual([]);

    await page.getByRole('button', {name: 'Save', exact: true}).click();
    await page.getByRole('button', {name: 'Save and delete'}).click();
    await expect(page.getByText('Library saved.').first()).toBeVisible();
    expect((await fakeState(request)).libraryPatches).toEqual([{name: 'E2E Library', description: '', resolutions: '720p'}]);
});

test('library: the browser back button returns to the list', async ({page}) => {
    await openAdmin(page, '/videooptimizer/libraries');
    await page.getByText('E2E Library', {exact: true}).first().click();
    await expect(page.getByLabel('Name')).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('heading', {name: 'Libraries'})).toBeVisible();
    await expect(page.getByLabel('Name')).toHaveCount(0);
});

test('video: deep link, rename, add a tag and a metadata entry', async ({page, request}) => {
    await openAdmin(page, '/videooptimizer/videos?library=' + IDS.library + '&video=' + IDS.video);
    const title = page.getByLabel('Title');
    await expect(title).toHaveValue('E2E demo video');
    await title.fill('E2E renamed video');
    await page.getByLabel('Tags').fill('e2e, demo, promo');
    await page.getByRole('button', {name: 'Add entry'}).click();
    await page.getByPlaceholder('Key, e.g. cms_id').last().fill('page');
    await page.getByPlaceholder('Value').last().fill('home');
    await page.getByRole('button', {name: 'Save'}).click();
    await expect(page.getByText('Video saved.').first()).toBeVisible();
    const video = (await fakeState(request)).videos.find((v) => v.uuid === IDS.video);
    expect(video.title).toBe('E2E renamed video');
    expect(video.tags).toEqual(['e2e', 'demo', 'promo']);
    expect(video.metadata.page).toBe('home');
});

test('video: a bad metadata key is flagged while typing and blocks Save', async ({page}) => {
    await openAdmin(page, '/videooptimizer/videos?library=' + IDS.library + '&video=' + IDS.video);
    await page.getByRole('button', {name: 'Add entry'}).click();
    await page.getByPlaceholder('Key, e.g. cms_id').last().fill('Bad Key');
    await page.getByPlaceholder('Value').last().fill('x');
    await expect(page.getByText('A metadata key needs 1-40 characters').first()).toBeVisible();
    await expect(page.getByRole('button', {name: 'Save'})).toBeDisabled();
});

test('upload: progress through the stubbed storage, then the new video opens', async ({page, request}) => {
    const errors = watchErrors(page);
    await openAdmin(page, '/videooptimizer/videos?library=' + IDS.library);
    // 70 KB = five 16 KB parts at the fake storage.
    await page.getByTestId('vo-upload-input').setInputFiles({name: 'e2e-upload.mp4', mimeType: 'video/mp4', buffer: Buffer.alloc(70 * 1024, 1)});
    await expect(page.getByRole('status').filter({hasText: /Uploading/})).toBeVisible();
    await expect(page.getByRole('status').filter({hasText: /Processing/})).toBeVisible({timeout: 20_000});
    await expect(page.getByLabel('Title')).toHaveValue('e2e-upload.mp4', {timeout: 30_000});
    const state = await fakeState(request);
    expect(Object.values(state.uploads)[0].parts).toBe(5);
    expect(errors).toEqual([]);
});

test('rejected token: one error state, no empty state, no actions', async ({page, request}) => {
    await fakeMode(request, 'reject');
    try {
        await openAdmin(page, '/videooptimizer/videos');
        await expect(page.getByText('The data could not be loaded.').first()).toBeVisible();
        await expect(page.getByRole('button', {name: 'Open settings'})).toBeVisible();
        await expect(page.getByRole('button', {name: 'Try again'})).toBeVisible();
        await expect(page.getByText('There are no videos yet')).toHaveCount(0);
        await expect(page.getByRole('button', {name: 'Upload file'})).toHaveCount(0);

        await openAdmin(page, '/videooptimizer/libraries');
        await expect(page.getByRole('button', {name: 'Open settings'})).toBeVisible();
        await expect(page.getByRole('button', {name: 'New library'})).toHaveCount(0);
    } finally {
        await fakeMode(request, 'ok');
    }
});

test('an unknown video in the URL is reported and corrected without trapping the back button', async ({page}) => {
    await openAdmin(page, '/videooptimizer/videos');
    const list = page.url();
    await page.goto('/admin/#/videooptimizer/videos?video=e2e00000-0000-4000-8000-0000000000ff');
    await expect(page.getByText('This video or library does not exist (any more).').first()).toBeVisible();
    await expect(page).not.toHaveURL(/video=/);
    // The invalid address was replaced, not pushed: Back leaves the page instead of bouncing to the error again.
    await page.goBack();
    await expect(page).toHaveURL(list);
});

test('an unknown library in the URL falls back to all videos and Back does not bounce', async ({page}) => {
    await openAdmin(page, '/videooptimizer/libraries');
    await page.goto('/admin/#/videooptimizer/libraries?library=e2e00000-0000-4000-8000-0000000000fe');
    await expect(page.getByRole('heading', {name: 'Libraries'})).toBeVisible();
    await expect(page).not.toHaveURL(/library=/);
    await page.goBack();
    await expect(page.getByRole('heading', {name: 'Libraries'})).toBeVisible();
});

test('settings: the default library is a select of the token libraries', async ({page}) => {
    await openAdmin(page, '/videooptimizer/settings');
    const group = page.getByRole('group', {name: 'Default library (optional)'});
    await group.getByRole('button').click();
    await page.getByRole('option', {name: 'E2E Library'}).or(page.getByText('E2E Library', {exact: true})).first().click();
    await expect(group).toContainText('E2E Library');
});
