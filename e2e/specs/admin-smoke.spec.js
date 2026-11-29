// @ts-check
const {test, expect} = require('@playwright/test');
const {IDS, RAW_KEY, fakeReset, login, watchErrors, openAdmin} = require('./helpers');

const VIEWS = [
    {name: 'settings', hash: '/videooptimizer/settings', heading: {en: 'VideoOptimizer settings', de: 'VideoOptimizer-Einstellungen'}},
    {name: 'libraries', hash: '/videooptimizer/libraries', heading: {en: 'Libraries', de: 'Bibliotheken'}},
    {name: 'videos', hash: '/videooptimizer/videos?library=' + IDS.library, heading: {en: 'E2E Library', de: 'E2E Library'}},
    {name: 'video detail', hash: '/videooptimizer/videos?library=' + IDS.library + '&video=' + IDS.video, heading: {en: 'Details', de: 'Details'}},
    {name: 'library cockpit', hash: '/videooptimizer/libraries?library=' + IDS.library, heading: {en: 'E2E Library', de: 'E2E Library'}},
];

for (const locale of /** @type {const} */ (['en', 'de'])) {
    test.describe('admin smoke (' + locale + ')', () => {
        test.beforeEach(async ({page, request}) => {
            await fakeReset(request);
            await login(page, locale);
        });

        for (const view of VIEWS) {
            test(view.name + ' loads without errors and without raw translation keys', async ({page}) => {
                const errors = watchErrors(page);
                await openAdmin(page, view.hash);
                await expect(page.getByText(view.heading[locale], {exact: false}).first()).toBeVisible();
                // Let the lists and the toolbar settle.
                await page.waitForLoadState('networkidle');
                const text = await page.locator('body').innerText();
                expect(text.match(RAW_KEY), 'raw translation key on the page').toBeNull();
                expect(errors).toEqual([]);
            });
        }

        test('the toolbar offers the actions of the view', async ({page}) => {
            await openAdmin(page, '/videooptimizer/libraries');
            await expect(page.getByRole('button', {name: locale === 'de' ? 'Neue Bibliothek' : 'New library'})).toBeVisible();
            await openAdmin(page, '/videooptimizer/settings');
            await expect(page.getByRole('button', {name: locale === 'de' ? 'Speichern' : 'Save'}).first()).toBeVisible();
        });
    });
}
