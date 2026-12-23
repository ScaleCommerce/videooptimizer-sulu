# Changelog

All notable changes to this package. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versioning: [SemVer](https://semver.org/).

## [Unreleased]

### Upgrade
- Rebuild the Sulu admin (`bin/adminconsole cache:clear`, then the admin asset build) and hard-reload the admin so the changed library form is served ([#61](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/61)(https://github.com/ScaleCommerce/videooptimizer-sulu/issues/C))

### Changed
- A library that uses all resolutions can be narrowed with resolutions the plan does not include still selected: the API accepts them ([#61](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/61)(https://github.com/ScaleCommerce/videooptimizer-sulu/issues/C))

### Added
- `UPGRADE.md`: what existing installations have to do, per version ([#60](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/60))

## [2.4.6] - 2026-12-23

### Upgrade
- Rebuild the Sulu admin (`bin/adminconsole cache:clear`, then the admin asset build) and hard-reload the admin so the changed library form is served ([#58](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/58))

### Changed
- Saving a library asks before removing codecs or resolutions and names them; a library without stored resolutions shows all of them as selected, and resolutions the plan does not include have to be unticked before it can be narrowed ([#58](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/58))
- README rewritten as an introduction, the reference moved to `docs/` ([#59](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/59))

### Fixed
- Saving a library, even a rename, no longer sends codecs and resolutions that were not changed, which could delete renditions of all its videos; the admin proxy rejects empty codec or resolution lists ([#58](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/58))

## [2.4.5] - 2026-12-23

### Upgrade
- Update Sulu to 3.0.13 or later before updating this bundle: it now requires `sulu/sulu ^3.0.13`, every 3.0 release up to 3.0.12 has security advisories ([#57](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/57))
- Sulu 3.0.13 answers the admin password reset with 501 until `TRUSTED_HOSTS` is configured: set it as described in Sulu's `UPGRADE-3.x.md` ([#57](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/57))
- Sulu 3.0.13 requires `bin/adminconsole sulu:admin:update-build`: let it overwrite `package.json` but not `app.js`, answer `n` to the build, then run `bin/adminconsole scale:videooptimizer:install` (restores the removed `videooptimizer-sulu` dependency) and build with `cd assets/admin && npm install && npm run build` ([#57](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/57))

### Changed
- Minimum Sulu version raised to 3.0.13 (security advisories in 3.0.0–3.0.12; Composer 2.9+ refuses to install those versions); CI tests on 3.0.13 and the latest 3.0 ([#57](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/57))

## [2.4.4] - 2026-12-15

### Added
- Block templates: optional variable `schema_description`, passed by the including template (e.g. an article lead shown above the video) and used as the JSON-LD `description` when the block's own text is empty as plain text; never printed (hero, media split, single video, spotlight, chapters) ([#56](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/56))
- `video_optimizer_schema(video, name, description, fallback)`: optional fourth argument, the description when the third one is empty as plain text ([#56](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/56))

### Changed
- Showcase page template: the text of an intro block right before a video block is passed as `schema_description` ([#56](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/56))

## [2.4.3] - 2026-12-11

### Upgrade
- Update Sulu to 3.0.11 or later before updating this bundle: it now requires `sulu/sulu ^3.0.11`, every 3.0 release up to 3.0.10 has security advisories ([#55](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/55))
- Rebuild the Sulu admin (`bin/adminconsole cache:clear`, then the admin asset build) and hard-reload the admin so the new admin UI is served ([#53](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/53), [#54](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/54))

### Added
- Videos view: "Change preview image" on ready videos, for users who may edit videos; it opens the video on its Poster tab ([#54](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/54))

### Changed
- Minimum Sulu version raised to 3.0.11 (security advisories in 3.0.0–3.0.10; Composer 2.9+ refuses to install those versions); CI tests on 3.0.11 and the latest 3.0 ([#55](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/55))
- URL import (Videos view and video picker): a YouTube link gets an info hint that explains why it cannot be imported and what to do instead; the API's refusal of such a link is shown as info, not as an error ([#53](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/53))
- Video detail: poster frames show a loading state until their image has arrived and a "could not be loaded" state when it fails ([#54](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/54))

## [2.4.2] - 2026-12-01

### Upgrade
- Republish the bundle assets (`assets:install`) so the new `vo-blocks.js` is served ([#52](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/52))
- The embed cache key changed (`vo_embed_v5_`): every video is fetched from the embed API once more after the update ([#51](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/51))

### Added
- `video_optimizer_schema(video, name, description)`: optional third argument, printed as the JSON-LD `description` (plain text) when not empty; the blocks pass their visible text (hero subline, media split text, single video and spotlight caption) ([#51](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/51))
- Option `playback_toggle` (default on) and the attribute `data-vo-no-toggle` (on the video or an ancestor) to switch off the pause/play button of background videos and autoplaying native players ([#52](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/52))

### Fixed
- JSON-LD: the `VideoObject` carries the `uploadDate` from the embed response; Google Search Console reported it missing (a video without it is not shown as a video result) ([#51](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/51))
- JSON-LD: a block without a headline printed a `VideoObject` without `name`; the name now falls back to the video's title ([#51](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/51))

## [2.4.1] - 2026-11-29

### Upgrade
- Requires Sulu 3.0.8 (was 3.0.0): all earlier 3.0 releases have published security advisories; update Sulu first (`composer update sulu/sulu`) ([#50](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/50))
- The service definitions moved from `Resources/config/services.xml` to `Resources/config/services.php` (service ids and arguments unchanged); a project that imports or copies the bundle's `services.xml` must follow ([#49](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/49))

### Added
- Symfony 8 support ([#49](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/49))
- CI: PHPUnit on Sulu 3.0.8 with Symfony 6.4, PHPStan and PHPUnit on PHP 8.4 and 8.5 (Symfony 8), the E2E suite on Sulu 3.0.8 as well as on the latest 3.0 ([#49](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/49), [#50](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/50))

### Changed
- The DI extension extends `Symfony\Component\DependencyInjection\Extension\Extension` instead of the HttpKernel class deprecated in Symfony 8.1 ([#49](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/49))

## [2.4.0] - 2026-11-29

### Upgrade
- Rebuild the Sulu admin (`bin/adminconsole cache:clear`, then the admin asset build) so the new admin UI is served; without the rebuild, pages with list or detail blocks cannot be edited in the admin (unknown field type `video_optimizer_library`) ([#47](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/47))
- The `libraryId` property of the "Video list" and "Video detail" blocks has the field type `video_optimizer_library` (a library select) instead of `text_line`; the stored value stays the library id, a project that copies the block XML should switch the type ([#47](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/47))
- The block templates mark the focal point fields (`visibleCondition` on `format`), the mini player (`presentation`) and the block preview (`sulu.block_preview` tag); projects that copy the block XML get the same behaviour by taking these attributes over ([#47](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/47))
- New admin translation keys: `open_settings`, `default_library_help`, `default_library_none`, `upload_poster`, `tags_known`, `tab_details`, `tab_poster`, `subtitle_choose_file`, `subtitle_file_type`, `search_loaded_only`, `no_libraries`, `library_all`, `subtitle_language`, `subtitle_kind`, `error_not_found`, `error_routes_missing`; `select_or_create_hint` is gone ([#46](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/46), [#47](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/47))
- New bundle option `e2e_mode` (default off, refused outside the `e2e` kernel environment); nothing to do unless you run the E2E tests ([#48](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/48))

### Added
- Admin: library and video detail are deep links (`?library=…&video=…`) and work with the browser's back button ([#47](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/47))
- Admin: `video_optimizer_library` field (library select) for the list and detail blocks; blocks show the picked video's poster and title when collapsed ([#47](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/47))
- Admin: slow-processing hint in the video picker's upload dialog; inline validation of metadata keys and values while typing ([#46](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/46))
- Playwright E2E tests with a fake API (admin, editor, frontend, axe-core), `e2e` CI job, optional nightly live smoke against a temporary library ([#48](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/48))

### Changed
- Admin: an unknown video or library (HTTP 404 of the proxy, code `not_found`) is reported as such, the "routes missing" hint only appears for a 404 without it; a deep link to a deleted or unknown video or library is corrected without leaving the invalid address in the browser history ([#47](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/47))
- Admin: all views use Sulu components (Input, SingleSelect, Checkbox, FileUploadButton, Tabs); Save, Delete, Back, Upload, Reprocess and "New library" are in the Sulu toolbar; a library opens as its own page; the video detail has Details, Poster and Subtitles tabs ([#47](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/47))
- Admin: the default library is a select; one error state (reason, link to the settings, retry) when the token is missing or rejected instead of empty states and actions; the video picker has a search hint, tabs and top feedback ([#47](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/47))
- Admin: subtitle messages appear in the top feedback region; labels of the subtitle and picker fields are associated ([#46](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/46))
- Block forms hide the focal point fields for the original format and the mini player unless the presentation is direct ([#47](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/47))

## [2.3.1] - 2026-11-29

### Upgrade
- A video detail page with an invalid or unknown `?vo_video=` uuid now answers 404 with `X-Robots-Tag: noindex` instead of 200; adjust monitoring or tests that expect 200 there ([#43](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/43))
- Frames and facade/lightbox buttons carry a `data-vo-title` attribute; a theme that overrides `blocks/_video.html.twig` should add it to get titled iframes ([#44](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/44))
- Rebuild the Sulu admin (`bin/adminconsole cache:clear`, then the admin asset build) so the new admin UI is served ([#45](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/45))
- The admin texts `library_videos_count`, `videos_count`, `reprocess_queued`, `subtitle_cues`, `test_ok` and `subtitle_saved_skipped` are ICU plurals now; a project that overrides them must use the `{count, plural, ...}` form ([#45](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/45))
- New admin translation keys: `play_video`, `video_saved`, `library_saved`, `library_created`, `webhook_saved`, `webhook_removed`, `processing_slow_hint`, `thumbnail_n`, `load_failed`, `retry` ([#45](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/45))

### Added
- Admin: success feedback after saving a video, a library or the webhook secret, in Sulu's Snackbar at the top of the view; own Save for the webhook secret; hint after three minutes of processing an upload or URL import ([#45](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/45))

### Changed
- Admin: errors and success messages appear at the top of Videos, Libraries, Settings and the video detail (sticky, announced as alert/status) instead of below the content; a failed load (e.g. rejected token) no longer shows "no videos yet" or "New library" but a retry hint; numbers and dates follow the Sulu user locale; counts use plurals and locale-aware numbers; the detail preview button reads "Play video"; form labels are associated with their fields, chips and the poster pick have `aria-pressed`, thumbnails are named "Frame n"; the Settings card fits 420 px ([#45](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/45))

### Fixed
- Iframes inserted by `vo-blocks.js` (facade, autoload, lightbox, chapters) have a `title`, and activating a facade moves the focus to the player instead of `<body>` ([#44](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/44))
- Unknown or invalid video detail uuids are no longer indexable soft 404 pages: 404 with `noindex`, cached for at most five minutes, and only when no detail block of the page shows a video; a detail block whose Library ID is not one of the token's libraries logs a warning ([#43](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/43))

## [2.3.0] - 2026-11-29

### Upgrade
- Build the ownership index regularly: add `bin/websiteconsole videooptimizer:index` to the system cron (every 15 minutes) or install `symfony/scheduler` and run `messenger:consume scheduler_videooptimizer`; without either, the first video detail render that finds the index due refreshes it after the response, once per interval ([#42](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/42))
- New bundle options `ownership_index_interval` (minutes, default 15, 5-1440), `lookup_budget_site` (default 30) and `lookup_budget_client` (default 10), both 1-1000; the budgets apply to the per-uuid fallback (index missing, stale or incomplete), to videos the index lists as not ready and to list cursors ([#42](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/42))
- The index lives in the bundle's cache pool (`vo_idx_v1_<token hash>`, no expiry): a custom `cache_pool` must be persistent and shared by the admin and website kernels, as for the embed data; the `video.deleted` webhook event now also updates the index ([#42](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/42))
- A video detail uuid that is not in a fresh complete index is "not found" without a lookup: a video uploaded outside the admin without a `video.ready` webhook appears with the next refresh (cached for five minutes at most) ([#42](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/42))

### Added
- Ownership index: a snapshot of all video uuids of the token's organization (library, ready state) built from `GET /videos`, so a video detail page makes no API call and the lookup budget no longer limits visitors or crawlers; `videooptimizer:index` (with `--status`) command, optional Symfony Scheduler schedule, refresh after the response when due, updates from webhooks (`video.ready`, `video.failed`, `video.deleted`, `library.deleted`) and admin actions ([#42](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/42))
- Bundle options `lookup_budget_site`, `lookup_budget_client` and `ownership_index_interval` ([#42](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/42))

### Changed
- The per-uuid lookup with its budget is now only the fallback when no fresh complete snapshot exists ([#42](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/42))

## [2.2.2] - 2026-11-29

### Fixed
- A video whose embed lookup answers 404 (deleted without a webhook) loses its cached ownership verdict, so the next render says "not found" instead of an unplayable player for up to 24 h; a list cursor the API rejects with 400 shows the first page like an invalid cursor instead of a 503 ([#41](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/41))

## [2.2.1] - 2026-11-29

### Upgrade
- Behind a CDN or load balancer configure Symfony's trusted proxies (`framework.trusted_proxies`/`trusted_headers`): the per-client lookup limit uses `Request::getClientIp()`, without it all visitors share one client's 10 lookups per minute ([#33](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/33))
- Rebuild the Sulu admin assets and hard-reload the admin for the upload retry change ([#40](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/40))
- Scene buttons are named "<time> <title>" ("0:10 Intro", untitled "0:10 Scene 1") in the visible order: the translation keys `scene` and `scene_title` changed to `%time% Scene %n%` / `%time% %title%`, overrides of them must follow ([#39](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/39))
- Native `<video>` elements carry `aria-label` (title, else the translated "Video"; `video_optimizer_native()` takes `label` and `locale` as 5th/6th argument); the facade/lightbox button is named "Play: <title>" (new translation keys `play_title` and `video`) and the `play` text is "Play" / "Abspielen" (was "Play video"/"Video abspielen"): translation overrides and tests that match the old text must change ([#37](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/37))
- A native player that autoplays while its native controls are off now has a pause/play button (`.vo-bg-toggle` inside `.vo-frame`, marker `data-vo-toggle` on the `<video>`): republish the assets (`assets:install`); style or hide the button in your theme if needed ([#36](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/36))
- A temporarily unavailable video detail (budget used up, rate limit, outage, video not ready, 400/403) and a list follow-up page that cannot be shown now answer HTTP 503 with `Retry-After: 60` instead of 200 with `X-Robots-Tag: noindex`; monitoring or cache rules that expect 200 there must accept 503 ([#34](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/34))

### Security
- Uncached video lookups: one client (IPv4 address or IPv6 /64, from `Request::getClientIp()`, so configure trusted proxies) may use at most 10 of the 30 per minute, a client over its share does not consume the pool; verified videos are remembered for 24 h instead of 1 h; list follow-up pages (`vo_cursor`) share the same budget ([#33](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/33))

### Fixed
- A hosted mini player is armed by a click or touch tap into the iframe, not by keyboard focus: a window blur onto the iframe is ignored when a key was pressed within the last second, unless the pointer is over it ([#38](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/38))
- Browser upload no longer retries a part that storage refuses with a 4xx other than 408/429 (expired or wrong presigned URL); the error keeps the status ("Part upload failed (403)") ([#40](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/40))
- Chapter scene buttons' accessible name starts with the visible time and title in the visible order (WCAG 2.5.3) ([#39](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/39))
- Native players have an accessible name and the facade button names the action and the title ("Play: <title>") ([#37](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/37))
- Autoplaying native players without native controls (theme, block option or `interactive: false`) get the hero's pause/play button (WCAG 2.2.2) ([#36](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/36))
- Video list paging links drop `utm_*`, `gclid`, `gbraid`, `wbraid`, `dclid`, `fbclid`, `msclkid`, `_gl`, `srsltid`, `mc_cid`, `mc_eid`, `_ga`, `_ke` and `yclid` instead of copying them from the request ([#35](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/35))
- Temporary states answer 503 with `Retry-After: 60` and never `noindex` ([#34](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/34))

### Changed
- CI runs the GitHub actions and the JavaScript toolchain on Node.js 24 ([#32](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/32))

## [2.2.0] - 2026-11-28

### Upgrade
- Republish the bundle assets (`assets:install`) for the new `vo-blocks.js`/`vo-blocks.css`; add `<type ref="vo_single_video"/>`, `vo_video_chapters`, `vo_video_list` and `vo_video_detail` to your own page templates to offer the new blocks (the showcase template has them); rebuild the Sulu admin assets and hard-reload the admin for the encoding quality note ([#25](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/25), [#31](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/31))
- `duration` returned by `video_optimizer_sources()` and `getSources()` is a float now (e.g. `12.9`, was cut to `12`): custom templates that compare it with an int or print it must cast it ([#26](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/26))
- Embed cache key is `vo_embed_v4_<uuid>` (it carries the title now; `duration` is a float, scene times use it unrounded): cached embeds are looked up again once after the update ([#25](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/25))
- Native autoplay-on-scroll now pauses off screen and ignores Save-Data (see Changed); the video list block stores its detail page as a page selection (a plain URL saved by an earlier draft still works), card links go through `sulu_content_path`; pages with a video list get a reverse-proxy lifetime of at most 120 s; the list has no `player` option and always opens the hosted embed in the lightbox ([#25](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/25))
- The lightbox shows a native player letterboxed (`object-fit: contain`) instead of cropped; custom CSS for `.vo-lightbox .vo-native` is unaffected ([#27](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/27))

### Changed
- Native players with autoplay on pause when they leave the viewport (half visible starts them) unless the visitor took over, a visitor's pause sticks, and Save-Data/reduced-motion visitors get no autoplay (hls.js is attached on the first play); before they kept playing once started ([#25](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/25))

### Added
- Frontend texts are the translation domain `scale_video_optimizer` (en, de, overridable); `video_optimizer_t` takes `%name%` placeholders ([#25](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/25))
- Blocks `vo_single_video`, `vo_video_list` (library, tags, cursor paging, link to a detail page or lightbox) and `vo_video_detail` (`?vo_video=<uuid>` with default video, neutral not-found); `VideoListProvider` (2 min cache) and Twig functions `video_optimizer_videos|uuid|title|detail_url|duration|t` ([#25](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/25))
- Block `vo_video_chapters`: 3 to 10 scene previews (thumbnails 0..9, start `floor(duration / 11 * (i + 1))`) that seek the native player or restart the hosted embed with `t`; Twig function `video_optimizer_scenes()` ([#26](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/26))
- Format (original, 16:9, 9:16, 1:1, 4:5, 21:9) and focal point options on `vo_single_video` and `vo_media_split`; the hosted embed URL gets `fit=cover`; Twig functions `video_optimizer_format()` ([#27](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/27))
- Floating mini player option on `vo_single_video` and `vo_video_chapters`: a direct player the visitor started or took over (a play, volume change or seek the script did not cause, also on the native control bar; a scene click) stays pinned bottom right when scrolled out of view, with close button, Escape, focus return and a placeholder; off below 600px, unpinned by a lightbox ([#28](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/28))
- Permanent note next to the encoding quality field: a changed quality only applies to existing videos after a reprocess with "Re-encode all qualities" ([#31](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/31))

### Security
- Video detail verifies a uuid from the URL with the site's token (404 for videos of other organizations), optionally against a library, before rendering anything about it; positive results are cached for an hour, negative ones for five minutes, uncached lookups are limited to 30 per minute site-wide; an exhausted budget, an outage and a video that is not ready yet say "temporarily unavailable" (page cache at most 60 s, tagged with the video so `video.ready` refreshes it); temporary states send `X-Robots-Tag: noindex`; listed ready videos are remembered as verified (a list link costs no lookup); verdicts are scoped to the token and dropped by webhooks and admin changes of the video; during an outage it says "temporarily unavailable" ([#25](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/25))

### Fixed
- Video list reads up to three API pages to fill a page with ready videos; follow-up calls request only the missing number, so a page never exceeds its size and the next cursor is exact ([#25](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/25))
- Reprocess answers 400 when `force` is present but not a boolean instead of silently treating it as false ([#30](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/30))

## [2.1.0] - 2026-11-28

### Upgrade
- Admin permissions: re-run `bin/adminconsole scale:videooptimizer:install` after the update. It grants the new contexts (videos, libraries, settings) with all permissions to every Sulu admin role, once: it is skipped as soon as any role holds one of the contexts, so roles created later stay without access until you grant it. Existing users keep working; then restrict roles under Settings > User roles > VideoOptimizer. Without the re-run, users lose access to the VideoOptimizer views and admin routes until a role is granted the contexts; rebuild the Sulu admin assets and clear both kernels' caches ([#29](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/29))
- Republish the bundle assets (`assets:install`) so the new `vo-blocks.js`/`vo-blocks.css` are served; the lightbox element is now `<dialog class="vo-lightbox">` and opens via the `open` attribute instead of `data-open="true"`: custom CSS or JS targeting `.vo-lightbox[data-open]` must change; the hero gets a `.vo-bg-toggle` button, style or hide it in your theme if needed ([#24](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/24))
- The native player now follows the player theme of the API: `controls: false`/`interactive: false` hide the controls of a video that autoplays (never of one the visitor has to start), `autoplay`/`mutedStart`/`loopButton` apply where the block leaves the option on "inherit" (which counts as autoplay on for blocks, as before), a block's `controls` option now also applies to it, and a player with autoplay off no longer starts on scroll: it fetches nothing but the poster until the visitor presses play; the inline style carries `--vo-accent` next to `--vo-player-accent`. Theme overrides of `renderNative()` markup are unaffected ([#22](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/22))

### Added
- Sulu security contexts `sulu.videooptimizer.videos|libraries` (view, add, edit, delete) and `sulu.videooptimizer.settings` (view, edit); all admin proxy routes check them (`_vo_permission` route default, 403 `forbidden` otherwise), navigation and views follow the view permission and the admin UI hides actions the role does not allow ([#29](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/29))
- Looping background videos get a pause/play button (labels follow `html lang`, or `data-vo-label-pause`/`data-vo-label-play`; custom markup opts in with `data-vo-toggle`); with `prefers-reduced-motion` they start paused until the visitor presses play ([#24](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/24))
- Native player renders the subtitle tracks of the embed as `<track>` (kind, srclang, label, default) and sets `crossorigin="anonymous"` on the `<video>` when there are tracks; `video_optimizer_sources()` and `getPlayable()` return `tracks` ([#23](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/23))

### Changed
- Frontend asset URLs carry `?v=<hash of the files>` so a browser never mixes old JS with new CSS after an update ([#24](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/24))
- Lightbox is a native modal `<dialog>` (`showModal()`): the page is inert while it is open, focus stays inside, Escape closes it; browsers without `showModal()` get an `inert` fallback with Escape and a Tab focus trap; the dialog and close button are labelled in the page language (en, de) ([#24](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/24))
- Embed cache key is `vo_embed_v3_<uuid>`: cached embeds are looked up again once after the update ([#23](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/23))
- Native player applies the theme keys `controls`, `interactive`, `autoplay`, `mutedStart`, `loopButton`, `preload` and `accentColor` (`--vo-accent`); other keys are ignored and listed in the README ([#22](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/22))

## [2.0.0] - 2026-11-27

### Upgrade
- Webhooks (optional): re-run `bin/adminconsole scale:videooptimizer:install` (creates the `vo_webhook` table and `config/routes/scale_videooptimizer_website.yaml`) and clear both kernels' caches, or import `@ScaleVideoOptimizerBundle/Resources/config/routing_website.yaml` yourself; nothing changes without it; rebuild the Sulu admin assets (`cd assets/admin && npm run build`) and hard-reload the admin for the new views, and exempt `/_videooptimizer/webhook` from any firewall, basic auth or WAF in front of the website ([#17](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/17))
- Admin proxy routes answer an upstream 401/403 as HTTP 502 with `code` `token_rejected`/`token_forbidden` (and an unreachable API as 502 `unreachable`) instead of passing 401/403 through: custom admin code that branches on those statuses must use the `code` ([#20](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/20))
- Uncached videos are not looked up for 60 s after the API failed (transport error, 429, 502, 503, 504): affected pages render without the video and stay cacheable for at most 60 s ([#20](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/20))

### Added
- Webhook receiver `POST /_videooptimizer/webhook` (HMAC-SHA256 signature, 5-minute replay window, duplicate detection, 1 MiB body limit) refreshes the embed cache and the HTTP-cached pages of a video on `video.ready`/`video.failed` (answers `webhook.test`); Settings shows the URL to copy, takes the encrypted signing secret and shows the last delivery ([#17](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/17))
- Libraries view shows the savings: optimized videos, file-size reduction and the estimated bandwidth saved (last 30 days and all time); route `GET videooptimizer/savings` ([#16](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/16))
- Video detail: edit tags (with suggestions) and metadata key/value entries (e.g. CMS IDs), validated like the API does; video lists can be filtered by tag; `PATCH` of a video validates `tags`/`metadata` and `GET videooptimizer/tags` lists the tags ([#15](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/15))
- Video detail: list, upload (.srt/.vtt, kind, default track), download and delete subtitles per video; Settings: manage the organization's subtitle languages, deleting a language that is still in use is explained ([#14](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/14))
- Admin proxy routes `videos/{uuid}/subtitles[/{language}]` and `subtitle-languages[/{code}]` (the route import already covers them) ([#14](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/14))
- Admin uploads show the progress, retry a failing part up to three times with backoff and can be cancelled with a button ([#18](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/18))
- Admin video lists (Videos view and selection overlay) load 60 videos per page with "Load more"; edits, deletions and uploads keep the loaded pages ([#19](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/19))
- `VideoOptimizerClient::listVideosPage()` and `GET /videooptimizer/videos?limit=&cursor=&tags=` return one page plus `next_cursor`/`has_more`; without `limit`/`cursor` the route still returns every video ([#19](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/19))
- Admin explains rejected tokens and missing permissions in the editor's language and keeps the API's own message for plan limits and suspended organizations ([#20](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/20))
- JavaScript tests (Vitest) for the admin API service and `vo-blocks.js`, run in CI next to PHPUnit and PHPStan ([#21](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/21))

### Changed
- Rendered videos tag the page with the video UUID in Sulu's reference store (when the HTTP cache bundle is present) ([#17](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/17))
- `scale:videooptimizer:install`/`uninstall` also handle the website route import and the `vo_webhook` table ([#17](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/17))
- Selection overlay and Videos view filter by library on the API side; "ready only" and the title search apply to the loaded pages ([#19](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/19))
- API transport errors and timeouts become a neutral 502 message (the upstream URL is only logged); embed lookups while rendering no longer wait for `Retry-After` ([#20](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/20))

## [1.8.2] - 2026-11-27

### Upgrade
- `api_base_url` and `embed_base_url` must be public https URLs (no credentials, query, localhost or private IPs), checked at runtime: otherwise videos are not shown and the admin reports a configuration error ([#12](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/12))
- Pages whose video has no playable sources, or whose embed lookup failed, are cached for at most 60 s ([#9](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/9))

### Fixed
- Pages rendered while a video embed is degraded (API failure, no sources yet) are cached for at most 60 s (`s-maxage`, `max-age`, `X-Reverse-Proxy-TTL`) instead of the template's cache lifetime ([#9](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/9))
- Native and background players fall back to MP4 on fatal HLS errors or missing HLS support and start playback only after the source is attached ([#11](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/11))
- Admin: closing the video selection overlay or leaving the Videos view aborts a running part upload; no video is created unless the upload already completed ([#10](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/10))
- Admin: poster from the Sulu media library falls back to the media's `mimeType` or file extension when the response has a generic Content-Type ([#13](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/13))
- API client validates the base URL, does not follow redirects and reports an unexpected redirect as an error ([#12](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/12))

## [1.8.1] - 2026-11-27

### Upgrade
- Hosted embeds without an explicit `embed_base_url` now load from `https://player.videooptimizer.eu`: allow it in your CSP `frame-src` and consent tools, or set `embed_base_url: 'https://videooptimizer.eu'` ([#1](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/1))

### Added
- Libraries: show and set the quality mode (`encoding_quality`: performance or quality) and re-encode finished renditions with a forced reprocess ([#3](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/3))
- Failed videos and URL imports show the reason reported by the API ([#2](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/2))
- URL import: hint next to the URL field and a clear message for rejected video platform links such as YouTube ([#5](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/5))

### Changed
- Embed data is cached in a dedicated pool shared by the admin and website kernels (`var/share`, or `kernel.share_dir`); set `scale_video_optimizer.cache_pool` to use your own pool, e.g. Redis ([#6](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/6))
- Embed lookups are cached for 1 hour (was 24 hours), for 60 seconds when a video has no sources yet or the API fails, and are dropped when a video or its library is changed, deleted or reprocessed in the admin ([#6](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/6))
- Custom poster upload no longer calls `poster/select`; the admin waits until the API has activated the poster ([#4](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/4))
- Bundled hls.js updated to 1.7.4 ([#8](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/8))

### Fixed
- Block poster image uses the current poster from the embed data instead of the one stored in the page ([#7](https://github.com/ScaleCommerce/videooptimizer-sulu/issues/7))

## [1.8.0] - 2026-11-27

### Added
- API requests send a `User-Agent: VideoOptimizer-Sulu/<version> (Sulu …; PHP …; +<site url>)` header.

## [1.7.2] - 2026-09-29

### Fixed
- Background hero "Prioritize loading" now implies eager loading and preloads the poster; `video_optimizer_background()` with `priority: true` implies `eager`.
- German background hero help texts showed transliterations instead of umlauts.
- `vo-blocks.js` initialises when it runs after `DOMContentLoaded`.

## [1.7.1] - 2026-09-29

### Fixed
- Background heroes saved before 1.7.0 no longer cause an HTTP 500.

## [1.7.0] - 2026-09-11

### Breaking
- Background videos now load after the page by default; tick "Load video immediately" per video to restore the old behaviour.

### Added
- Block checkbox "Load video immediately" and `eager` argument (default `false`) for `video_optimizer_background()`.
- Deferred background videos start at the latest 6 seconds after setup, even if `load` never fires.

### Changed
- Help text of "Prioritize loading (above the fold)" corrected.

## [1.6.2] - 2026-09-11

### Fixed
- Background videos hidden with `display:none` are no longer streamed; they load once they become visible.

## [1.6.1] - 2026-09-11

### Fixed
- `video_optimizer_background()` sets `aria-hidden="true"` on its `<video>`.

## [1.6.0] - 2026-09-11

### Added
- Twig function `video_optimizer_sources(video)` returns resolved sources as data for custom markup.
- `data-vo-hls` attribute wires HLS playback on custom `<video data-hls>` markup.

## [1.5.2] - 2026-07-24

### Added
- Frontend CSS/JS is injected automatically on pages with a VideoOptimizer surface; disable with `scale_video_optimizer.auto_inject_assets: false`.

## [1.5.1] - 2026-07-23

### Fixed
- A failed encoding after upload or URL import shows a "processing failed" message instead of "Connection failed".

## [1.5.0] - 2026-07-20

### Added
- `@ScaleVideoOptimizer/partials/assets.html.twig` loads the frontend assets; pass `blocks` to load them only when a `vo_*` block is rendered.

## [1.4.0] - 2026-07-20

### Breaking
- Block XML files are now standalone templates: replace `xi:include` of them with `<type ref="vo_media_split"/>` (likewise `vo_background_hero`, `vo_spotlight`, `vo_video_grid`).

### Added
- The four blocks are global, referenceable block types.

### Changed
- Block titles carry a `[VO]` prefix in the admin block picker.

## [1.3.2] - 2026-07-17

### Fixed
- `scale:videooptimizer:install` no longer crashes on shutdown; run `bin/adminconsole cache:clear` afterwards.

## [1.3.1] - 2026-07-17

### Fixed
- Admin API routes are reachable right after install (no 404 until `cache:clear`).

## [1.3.0] - 2026-07-17

### Added
- Command `scale:videooptimizer:uninstall` (supports `--force` and `--dry-run`).
- Config keys `api_base_url` and `embed_base_url` under `scale_video_optimizer`.

## [1.2.0] - 2026-07-17

### Added
- Command `scale:videooptimizer:install` sets up routes, admin JS and the `vo_settings` table (supports `--dry-run`).

## [1.1.0] - 2026-07-17

### Changed
- Admin JS ships pre-compiled; the `webpack.config.js` babel-exclude edit is no longer needed.

## [1.0.2] - 2026-07-17

### Changed
- Passes PHPStan level max.

## [1.0.1] - 2026-07-17

### Fixed
- Showcase template no longer breaks Sulu live preview.

## [1.0.0] - 2026-07-17

### Added
- "VideoOptimizer showcase" page template with all four blocks.

## [0.3.0] - 2026-07-17

### Added
- "Remove token" action on the Settings page.
- Symfony Flex recipe.

### Changed
- Settings form always renders; views show actionable messages for a missing token (428) or unreachable admin API (404).

## [0.2.0] - 2026-07-17

### Breaking
- Run `doctrine:schema:update` (or a migration) for the new `default_player` column.

### Added
- Encoding options (codec and resolution chips) and library cockpit (video count, storage, ladder, reprocess).
- Video upload and remote-URL ingest from the Videos view.
- Video management: thumbnail selection, custom poster (upload or Sulu media), title and player options, delete.
- Dedicated Videos view and management panel in the selection overlay.
- Per-block player choice (hosted embed or native `<video>`) with lazy loading, plus a global default player setting.
- Per-block `muted` option.
- Videos browsable as library folder tiles.

### Changed
- Libraries view redesigned in Sulu media style; delivery-only libraries are read-only.
- Videos load through `GET /videos` with cursor pagination.
- VideoOptimizer is a top-level navigation section.
- Selection overlay uses the form's locale.
- Video detail shows facts and the live poster with an embedded player on click.

### Fixed
- Switching back to an uploaded custom poster no longer requires re-upload.
- Portrait posters and thumbnails are no longer cropped.
- Admin previews bypass the CDN cache.
- Uniform video grid in the selection overlay.
- Video detail title field label.

## [0.1.0] - 2026-07-14

### Added
- `video_optimizer` field type, selection/upload overlay and library management.
- Blocks `vo_media_split`, `vo_background_hero`, `vo_spotlight`, `vo_video_grid` with facade/lightbox/direct modes.
- Server-side encrypted API token with proxy routes.
- Presigned multipart upload.
