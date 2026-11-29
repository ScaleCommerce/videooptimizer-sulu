// @ts-check
const {expect} = require('@playwright/test');

const FAKE = process.env.FAKE_API_URL || 'http://localhost:4010';
const IDS = {
    library: 'e2e00000-0000-4000-8000-0000000000a1',
    deliveryLibrary: 'e2e00000-0000-4000-8000-0000000000a2',
    video: 'e2e00000-0000-4000-8000-0000000000b1',
    video2: 'e2e00000-0000-4000-8000-0000000000b2',
};
const RAW_KEY = /\b(scale_videooptimizer|sulu_admin|sulu_page|sulu_media)\.[a-z0-9_.]+/;

async function fakeReset(request) {
    await request.post(FAKE + '/__e2e/reset');
}

async function fakeMode(request, mode) {
    await request.post(FAKE + '/__e2e/mode', {data: {mode}});
}

async function fakeState(request) {
    return (await request.get(FAKE + '/__e2e/state')).json();
}

// Logs in through the admin's own login route (session cookie) and sets the interface language of the user.
async function login(page, locale = 'en') {
    const login = await page.request.post('/admin/login', {data: {username: 'admin', password: 'admin'}});
    // On failure say what the site answered (status, final URL, start of the body): "not ok" alone hides the cause.
    expect(login.ok(), 'POST /admin/login -> ' + login.status() + ' ' + login.url() + '\n' + (await login.text()).slice(0, 400)).toBeTruthy();
    const profileResponse = await page.request.get('/admin/api/profile');
    expect(profileResponse.ok(), 'GET /admin/api/profile -> ' + profileResponse.status() + ' (not logged in?)\n' + (await profileResponse.text()).slice(0, 400)).toBeTruthy();
    const profile = await profileResponse.json();
    const saved = await page.request.put('/admin/api/profile', {
        data: {firstName: profile.firstName, lastName: profile.lastName, username: profile.username, email: profile.email, locale},
    });
    expect(saved.ok()).toBeTruthy();
}

// Console errors and uncaught exceptions of a page (failed resource loads of the media are not app errors).
function watchErrors(page) {
    const errors = [];
    page.on('pageerror', (error) => errors.push('pageerror: ' + error.message));
    page.on('console', (message) => {
        if (message.type() === 'error' && !/Failed to load resource/.test(message.text())) {
            errors.push('console: ' + message.text());
        }
    });

    return errors;
}

// The thumbnails of the chapters block point at the API host the server uses (fakeapi inside Docker): the browser
// reaches the fake API under another name.
async function mapFakeHost(page) {
    await page.route('http://fakeapi:4010/**', (route) => route.fulfill({status: 302, headers: {location: route.request().url().replace('http://fakeapi:4010', FAKE)}}));
}

async function openAdmin(page, hash) {
    await page.goto('/admin/#' + hash);
    await page.locator('.vo-page, .vo-formfield, .vo-empty, h1').first().waitFor();
}

module.exports = {FAKE, IDS, RAW_KEY, fakeReset, fakeMode, fakeState, login, watchErrors, mapFakeHost, openAdmin};
