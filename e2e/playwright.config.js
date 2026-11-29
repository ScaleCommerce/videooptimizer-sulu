// @ts-check
const {defineConfig, devices} = require('@playwright/test');

// E2E_BASE_URL: the Sulu instance in the "e2e" environment (admin: /admin, admin/admin); FAKE_API_URL: the fake API as
// the browser reaches it. `just e2e` (dev repo) and the CI job set both.
const baseURL = process.env.E2E_BASE_URL || 'http://localhost:8096';

module.exports = defineConfig({
    testDir: './specs',
    timeout: 60_000,
    expect: {timeout: 10_000},
    // The specs share one Sulu instance and one fake API state: run them one after the other.
    fullyParallel: false,
    workers: 1,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [['list'], ['html', {open: 'never'}]] : 'list',
    use: {
        baseURL,
        viewport: {width: 1440, height: 900},
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        video: 'off',
    },
    projects: [
        // Chrome (with H.264) where installed; the bundled Chromium plays the fake API's media through hls.js/MP4 too.
        {name: 'chromium', use: {...devices['Desktop Chrome'], channel: process.env.E2E_CHROME_CHANNEL || undefined}},
    ],
});
