# Upgrade notes

What existing installations have to do or check, newest version first. When you skip versions, follow every section above
your current version, starting with the oldest. Versions without a section need no action beyond the normal update. All
changes: [CHANGELOG](CHANGELOG.md).

## 2.4.7

- Rebuild the Sulu admin (`bin/adminconsole cache:clear`, then the admin asset build) and hard-reload the admin so the changed library form is served ([#61](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/61)(https://github.com/ScaleCommerce/videooptimizer-sulu/issues/C))

## 2.4.6

- Rebuild the Sulu admin (`bin/adminconsole cache:clear`, then the admin asset build) and hard-reload the admin so the changed library form is served ([#58](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/58))

## 2.4.5

- Update Sulu to 3.0.13 or later before updating this bundle: it now requires `sulu/sulu ^3.0.13`, every 3.0 release up to 3.0.12 has security advisories ([#57](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/57))
- Sulu 3.0.13 answers the admin password reset with 501 until `TRUSTED_HOSTS` is configured: set it as described in Sulu's `UPGRADE-3.x.md` ([#57](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/57))
- Sulu 3.0.13 requires `bin/adminconsole sulu:admin:update-build`: let it overwrite `package.json` but not `app.js`, answer `n` to the build, then run `bin/adminconsole scale:videooptimizer:install` (restores the removed `videooptimizer-sulu` dependency) and build with `cd assets/admin && npm install && npm run build` ([#57](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/57))

## 2.4.3

- Update Sulu to 3.0.11 or later before updating this bundle: it now requires `sulu/sulu ^3.0.11`, every 3.0 release up to 3.0.10 has security advisories ([#55](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/55))
- Rebuild the Sulu admin (`bin/adminconsole cache:clear`, then the admin asset build) and hard-reload the admin so the new admin UI is served ([#53](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/53), [#54](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/54))

## 2.4.2

- Republish the bundle assets (`assets:install`) so the new `vo-blocks.js` is served ([#52](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/52))
- The embed cache key changed (`vo_embed_v5_`): every video is fetched from the embed API once more after the update ([#51](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/51))

## 2.4.1

- Requires Sulu 3.0.8 (was 3.0.0): all earlier 3.0 releases have published security advisories; update Sulu first (`composer update sulu/sulu`) ([#50](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/50))
- The service definitions moved from `Resources/config/services.xml` to `Resources/config/services.php` (service ids and arguments unchanged); a project that imports or copies the bundle's `services.xml` must follow ([#49](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/49))

## 2.4.0

- Rebuild the Sulu admin (`bin/adminconsole cache:clear`, then the admin asset build) so the new admin UI is served; without the rebuild, pages with list or detail blocks cannot be edited in the admin (unknown field type `video_optimizer_library`) ([#47](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/47))
- The `libraryId` property of the "Video list" and "Video detail" blocks has the field type `video_optimizer_library` (a library select) instead of `text_line`; the stored value stays the library id, a project that copies the block XML should switch the type ([#47](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/47))
- The block templates mark the focal point fields (`visibleCondition` on `format`), the mini player (`presentation`) and the block preview (`sulu.block_preview` tag); projects that copy the block XML get the same behaviour by taking these attributes over ([#47](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/47))
- New admin translation keys: `open_settings`, `default_library_help`, `default_library_none`, `upload_poster`, `tags_known`, `tab_details`, `tab_poster`, `subtitle_choose_file`, `subtitle_file_type`, `search_loaded_only`, `no_libraries`, `library_all`, `subtitle_language`, `subtitle_kind`, `error_not_found`, `error_routes_missing`; `select_or_create_hint` is gone ([#46](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/46), [#47](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/47))
- New bundle option `e2e_mode` (default off, refused outside the `e2e` kernel environment); nothing to do unless you run the E2E tests ([#48](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/48))

## 2.3.1

- A video detail page with an invalid or unknown `?vo_video=` uuid now answers 404 with `X-Robots-Tag: noindex` instead of 200; adjust monitoring or tests that expect 200 there ([#43](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/43))
- Frames and facade/lightbox buttons carry a `data-vo-title` attribute; a theme that overrides `blocks/_video.html.twig` should add it to get titled iframes ([#44](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/44))
- Rebuild the Sulu admin (`bin/adminconsole cache:clear`, then the admin asset build) so the new admin UI is served ([#45](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/45))
- The admin texts `library_videos_count`, `videos_count`, `reprocess_queued`, `subtitle_cues`, `test_ok` and `subtitle_saved_skipped` are ICU plurals now; a project that overrides them must use the `{count, plural, ...}` form ([#45](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/45))
- New admin translation keys: `play_video`, `video_saved`, `library_saved`, `library_created`, `webhook_saved`, `webhook_removed`, `processing_slow_hint`, `thumbnail_n`, `load_failed`, `retry` ([#45](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/45))

## 2.3.0

- Build the ownership index regularly: add `bin/websiteconsole videooptimizer:index` to the system cron (every 15 minutes) or install `symfony/scheduler` and run `messenger:consume scheduler_videooptimizer`; without either, the first video detail render that finds the index due refreshes it after the response, once per interval ([#42](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/42))
- New bundle options `ownership_index_interval` (minutes, default 15, 5-1440), `lookup_budget_site` (default 30) and `lookup_budget_client` (default 10), both 1-1000; the budgets apply to the per-uuid fallback (index missing, stale or incomplete), to videos the index lists as not ready and to list cursors ([#42](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/42))
- The index lives in the bundle's cache pool (`vo_idx_v1_<token hash>`, no expiry): a custom `cache_pool` must be persistent and shared by the admin and website kernels, as for the embed data; the `video.deleted` webhook event now also updates the index ([#42](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/42))
- A video detail uuid that is not in a fresh complete index is "not found" without a lookup: a video uploaded outside the admin without a `video.ready` webhook appears with the next refresh (cached for five minutes at most) ([#42](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/42))

## 2.2.1

- Behind a CDN or load balancer configure Symfony's trusted proxies (`framework.trusted_proxies`/`trusted_headers`): the per-client lookup limit uses `Request::getClientIp()`, without it all visitors share one client's 10 lookups per minute ([#33](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/33))
- Rebuild the Sulu admin assets and hard-reload the admin for the upload retry change ([#40](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/40))
- Scene buttons are named "<time> <title>" ("0:10 Intro", untitled "0:10 Scene 1") in the visible order: the translation keys `scene` and `scene_title` changed to `%time% Scene %n%` / `%time% %title%`, overrides of them must follow ([#39](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/39))
- Native `<video>` elements carry `aria-label` (title, else the translated "Video"; `video_optimizer_native()` takes `label` and `locale` as 5th/6th argument); the facade/lightbox button is named "Play: <title>" (new translation keys `play_title` and `video`) and the `play` text is "Play" / "Abspielen" (was "Play video"/"Video abspielen"): translation overrides and tests that match the old text must change ([#37](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/37))
- A native player that autoplays while its native controls are off now has a pause/play button (`.vo-bg-toggle` inside `.vo-frame`, marker `data-vo-toggle` on the `<video>`): republish the assets (`assets:install`); style or hide the button in your theme if needed ([#36](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/36))
- A temporarily unavailable video detail (budget used up, rate limit, outage, video not ready, 400/403) and a list follow-up page that cannot be shown now answer HTTP 503 with `Retry-After: 60` instead of 200 with `X-Robots-Tag: noindex`; monitoring or cache rules that expect 200 there must accept 503 ([#34](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/34))

## 2.2.0

- Republish the bundle assets (`assets:install`) for the new `vo-blocks.js`/`vo-blocks.css`; add `<type ref="vo_single_video"/>`, `vo_video_chapters`, `vo_video_list` and `vo_video_detail` to your own page templates to offer the new blocks (the showcase template has them); rebuild the Sulu admin assets and hard-reload the admin for the encoding quality note ([#25](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/25), [#31](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/31))
- `duration` returned by `video_optimizer_sources()` and `getSources()` is a float now (e.g. `12.9`, was cut to `12`): custom templates that compare it with an int or print it must cast it ([#26](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/26))
- Embed cache key is `vo_embed_v4_<uuid>` (it carries the title now; `duration` is a float, scene times use it unrounded): cached embeds are looked up again once after the update ([#25](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/25))
- Native autoplay-on-scroll now pauses off screen and ignores Save-Data (see Changed); the video list block stores its detail page as a page selection (a plain URL saved by an earlier draft still works), card links go through `sulu_content_path`; pages with a video list get a reverse-proxy lifetime of at most 120 s; the list has no `player` option and always opens the hosted embed in the lightbox ([#25](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/25))
- The lightbox shows a native player letterboxed (`object-fit: contain`) instead of cropped; custom CSS for `.vo-lightbox .vo-native` is unaffected ([#27](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/27))

## 2.1.0

- Admin permissions: re-run `bin/adminconsole scale:videooptimizer:install` after the update. It grants the new contexts (videos, libraries, settings) with all permissions to every Sulu admin role, once: it is skipped as soon as any role holds one of the contexts, so roles created later stay without access until you grant it. Existing users keep working; then restrict roles under Settings > User roles > VideoOptimizer. Without the re-run, users lose access to the VideoOptimizer views and admin routes until a role is granted the contexts; rebuild the Sulu admin assets and clear both kernels' caches ([#29](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/29))
- Republish the bundle assets (`assets:install`) so the new `vo-blocks.js`/`vo-blocks.css` are served; the lightbox element is now `<dialog class="vo-lightbox">` and opens via the `open` attribute instead of `data-open="true"`: custom CSS or JS targeting `.vo-lightbox[data-open]` must change; the hero gets a `.vo-bg-toggle` button, style or hide it in your theme if needed ([#24](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/24))
- The native player now follows the player theme of the API: `controls: false`/`interactive: false` hide the controls of a video that autoplays (never of one the visitor has to start), `autoplay`/`mutedStart`/`loopButton` apply where the block leaves the option on "inherit" (which counts as autoplay on for blocks, as before), a block's `controls` option now also applies to it, and a player with autoplay off no longer starts on scroll: it fetches nothing but the poster until the visitor presses play; the inline style carries `--vo-accent` next to `--vo-player-accent`. Theme overrides of `renderNative()` markup are unaffected ([#22](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/22))

## 2.0.0

- Webhooks (optional): re-run `bin/adminconsole scale:videooptimizer:install` (creates the `vo_webhook` table and `config/routes/scale_videooptimizer_website.yaml`) and clear both kernels' caches, or import `@ScaleVideoOptimizerBundle/Resources/config/routing_website.yaml` yourself; nothing changes without it; rebuild the Sulu admin assets (`cd assets/admin && npm run build`) and hard-reload the admin for the new views, and exempt `/_videooptimizer/webhook` from any firewall, basic auth or WAF in front of the website ([#17](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/17))
- Admin proxy routes answer an upstream 401/403 as HTTP 502 with `code` `token_rejected`/`token_forbidden` (and an unreachable API as 502 `unreachable`) instead of passing 401/403 through: custom admin code that branches on those statuses must use the `code` ([#20](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/20))
- Uncached videos are not looked up for 60 s after the API failed (transport error, 429, 502, 503, 504): affected pages render without the video and stay cacheable for at most 60 s ([#20](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/20))

## 1.8.2

- `api_base_url` and `embed_base_url` must be public https URLs (no credentials, query, localhost or private IPs), checked at runtime: otherwise videos are not shown and the admin reports a configuration error ([#12](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/12))
- Pages whose video has no playable sources, or whose embed lookup failed, are cached for at most 60 s ([#9](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/9))

## 1.8.1

- Hosted embeds without an explicit `embed_base_url` now load from `https://player.videooptimizer.eu`: allow it in your CSP `frame-src` and consent tools, or set `embed_base_url: 'https://videooptimizer.eu'` ([#1](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/1))
