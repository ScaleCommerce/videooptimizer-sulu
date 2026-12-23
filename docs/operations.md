[← README](../README.md)

# Operations

## Webhooks (optional)

By default a changed video shows up on the website when its cached data expires (one hour; a minute for videos
that are not ready yet). With a webhook VideoOptimizer tells your site right away, and the cached video data and
the HTTP-cached pages that show the video are refreshed on `video.ready` and `video.failed` (the only events the API
sends; `video.deleted` and `library.deleted` are handled should they ever arrive; `webhook.test` is answered with 200).

1. Run `bin/adminconsole scale:videooptimizer:install` (imports the website route and creates the `vo_webhook`
   table) and clear the caches of both kernels (`bin/adminconsole cache:clear`, `bin/websiteconsole cache:clear`).
2. In VideoOptimizer, create a webhook under **Integrations → Webhooks** with the URL shown under
   **VideoOptimizer → Settings → Webhook** (`https://<your-site>/_videooptimizer/webhook`).
3. Paste the webhook's signing secret into the same settings page (stored encrypted, like the token) and use
   "Send test" in VideoOptimizer: the settings page shows the last delivery.

The receiver must be reachable by VideoOptimizer: exempt `/_videooptimizer/webhook` from any firewall, basic
auth, WAF or bot protection in front of the website. Subtitle uploads reach the admin proxy as base64 JSON (a 2 MB
file is about 2.7 MB), so raise `client_max_body_size` (nginx) or the equivalent limit to at least 4 MB for
`/admin/api/`, or uploads fail with 413 before they reach Sulu.

The receiver is fail-closed: without a secret it answers 503. Deliveries are verified with HMAC-SHA256
(`X-VideoOptimizer-Signature` over `{timestamp}.{body}`), older than five minutes are rejected, retries and replays
are acknowledged once, and bodies above 1 MiB are refused. Page invalidation uses Sulu's HTTP cache tags (the tag is
the video UUID).

## Video detail at scale

To verify a uuid from the URL the bundle keeps an **ownership index**: a snapshot of every video of the token's organization (uuid, library, ready), built from `GET /videos` (100 per page, all libraries: 1,000 videos are 10 calls; at most 200 pages or 20 s per build) and stored in the bundle's cache pool, scoped by token (about 90 bytes per video). While a fresh complete snapshot exists, a detail page makes **no API call**: a uuid in the snapshot is found (library and ready state included), any other one is "not found" (a random or crafted uuid costs nothing), and the lookup budget above no longer limits real visitors or crawlers. The per-uuid lookup with its budget stays as the fallback when there is no fresh snapshot (first install, refresh failing), and for uuids not in a snapshot that was cut off by the page or time budget (a warning is logged).

- **Refresh:** every `ownership_index_interval` minutes (default 15, 5-1440) by `bin/websiteconsole videooptimizer:index`, from the system cron (`*/15 * * * * …`) or, with `symfony/scheduler` installed, the bundled `videooptimizer` schedule (`bin/websiteconsole messenger:consume scheduler_videooptimizer`). `videooptimizer:index --status` shows the count, build time and freshness. Without a cron or scheduler the first video detail render that finds the snapshot due refreshes it once per interval after the response has been sent (`kernel.terminate`), never inside a visitor's request. One build runs at a time and a failed build keeps the previous snapshot. A snapshot older than twice the interval counts as missing.
- **Updates in between:** the `video.ready`, `video.failed` and `video.deleted` webhooks update the one video, admin uploads, URL imports, edits and deletions update it, a library deletion removes its videos and a reprocess refreshes the index after the response. Without webhooks a video uploaded outside the admin appears with the next refresh; until then its detail page says "not found" and answers 404 with `noindex` (a page with that answer is cached for five minutes at most).
- The two budgets are bundle configuration (see Configuration), validated to 1-1000, and are only used while the index is missing or incomplete.

## Caching

The website renders from cached embed data: one hour for playable videos, one minute for errors and videos without sources, in the bundle's own cache pool `scale_video_optimizer.cache`, which the admin and website kernels share. Editing or deleting a video, changing a library's codecs or resolutions, deleting or reprocessing it in the admin drops the affected entries. With several web servers, set `cache_pool` to a shared pool.

## How requests work

The API token is stored **once**, organization-wide, encrypted with libsodium's `secretbox`. Editors
never see or handle it. Every call to VideoOptimizer is proxied through the bundle's admin controllers
so the token stays server-side — the browser only ever receives short-lived **presigned URLs** for the
direct-to-storage part uploads. List endpoints are cursor-paginated and resolved server-side into a flat
array; rate limits (`429`) are retried once, honoring `Retry-After`.

Each API request identifies the bundle with a `User-Agent` header, e.g.
`VideoOptimizer-Sulu/2.4.5 (Sulu 3.0.13; PHP 8.3.14; +https://www.example.com)`, so VideoOptimizer can see
which bundle versions are in use. The site URL comes from `framework.router.default_uri` (`DEFAULT_URI`;
`localhost` is ignored), else from the current request's host; without either it is left out.

## Upgrading

Because this package follows semantic versioning, the constraint written by `composer require`
(`^2.x`) receives every later 2.x feature and fix — updating is a one-liner plus a rebuild:

```bash
# 1. Pull the latest release
composer update scalecommerce/videooptimizer-sulu

# 2. Republish the bundle's frontend assets (new/changed CSS/JS land in public/)
bin/console assets:install

# 3. Rebuild the compiled admin UI so new views/labels ship
cd assets/admin && npm run build

# 4. Clear the caches (admin translations + website container/routes)
bin/adminconsole cache:clear
bin/console cache:clear
```

Then **hard-reload the admin** in your browser (the build hash changes, so a normal reload may serve
the old bundle). Skipping step 2 leaves stale frontend assets in `public/`; skipping step 3 or 4 makes
new admin labels show their raw translation key.

> **Check the [CHANGELOG](../CHANGELOG.md)** before upgrading across a minor version — it lists every
> notable change, and any manual follow-up (e.g. a new config option or a migration) is called out there.
> To pin a specific version instead of tracking the major version, set the exact constraint in your `composer.json`
> (e.g. `"scalecommerce/videooptimizer-sulu": "2.4.5"`).

## Uninstalling

```bash
bin/adminconsole scale:videooptimizer:uninstall   # add --force to skip both drop-table confirmations
```

Removes the admin and website route imports and the admin-JS wiring, and drops two tables, each after its own
confirmation: `vo_settings` (encrypted API token and settings) and `vo_webhook` (encrypted webhook signing secret).
`--dry-run` previews. Afterwards remove the bundle from `config/bundles.php`, run
`composer remove scalecommerce/videooptimizer-sulu` and rebuild the admin.
