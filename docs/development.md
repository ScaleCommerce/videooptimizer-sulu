[← README](../README.md)

# Development

```bash
composer install
vendor/bin/phpunit
```

<details>
<summary><b>Working on the admin UI</b></summary>

The admin UI source lives under `src/Resources/js` (React 17 + MobX). It is shipped **pre-compiled**
to `src/Resources/js/dist` (via Babel, mirroring Sulu's own config) so consumers don't need to widen
their webpack babel config. **After editing the source, rebuild the compiled output and commit it:**

```bash
cd src/Resources/js && npm install && npm run build   # regenerates dist/
```

CI verifies `dist/` is in sync with the source, so a stale build fails the pipeline. State mutations in
admin field/view handlers must be wrapped in MobX `@action` (the Sulu production build enforces actions).

</details>

<details>
<summary><b>End-to-end tests (Playwright)</b></summary>

`e2e/` holds Playwright specs for the admin (smoke in English and German, library and video flows, upload with
progress, rejected-token state), the page editor (block previews, visible conditions, save and publish), the
frontend (facade, lightbox, chapters, native playback, video detail, unknown uuid) and an axe-core scan. They run
against a **fake VideoOptimizer API** (`e2e/fake-api/server.js`, no dependencies: OpenAPI-shaped fixtures, a storage
stub for the uploads, a tiny HLS and MP4) and need no API token. The directory is not part of the Composer package.

The bundle only talks to the fake API in the `e2e` kernel environment with `scale_video_optimizer.e2e_mode: true`
(plain-http local URLs); the option is refused in every other environment and the base URL checks stay as they are.

- **Locally** (dev repo `videooptimizer-sulu-dev`): `just e2e` starts the fake API and a second Sulu instance in the
  `e2e` environment (own database) and runs the specs; `just e2e --grep axe` passes arguments to Playwright.
- **CI**: the `e2e` job builds a fresh `sulu/skeleton` with this bundle (`e2e/ci/prepare-site.sh`) and runs the specs, on the latest Sulu 3.0 and on the minimum supported version (`SULU_VERSION=3.0.13`).
- **Live smoke** (optional): the `live-smoke` job (nightly and on demand) creates a temporary
  "Plugin QA <date> sulu e2e" library on the real API, uploads a tiny video, waits for `ready` and deletes the library.
  It runs only when the repository secret `VO_E2E_TOKEN` exists (an API token with library and video permissions;
  add it under Settings > Secrets and variables > Actions) and is skipped otherwise.

</details>

## Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md): run `vendor/bin/phpunit` and `vendor/bin/phpstan analyse` before opening a pull request.
