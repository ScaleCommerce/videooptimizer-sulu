<div align="center">

# VideoOptimizer for Sulu

**Videos that start fast, look sharp and set no cookies. Managed where you edit your pages.**

[![PHP](https://img.shields.io/badge/php-%E2%89%A5%208.2-777bb4.svg?logo=php&logoColor=white)](https://www.php.net/)
[![Sulu](https://img.shields.io/badge/Sulu-3.0-52b1e8.svg)](https://sulu.io/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

[**Start your free 30-day trial**](https://videooptimizer.eu/en/integrations/sulu) (no credit card) · [Pricing](https://videooptimizer.eu/en/pricing) · [Documentation](#documentation) · [Report a bug](https://github.com/ScaleCommerce/videooptimizer-sulu/issues)

![Sulu website page with a background video behind the headline and a video next to text](https://raw.githubusercontent.com/ScaleCommerce/videooptimizer-sulu/main/docs/screenshots/website.jpg)

</div>

Video shows what a picture cannot: how something moves, sounds and works. But an MP4 in the media library is one heavy
file for every device, and a YouTube embed brings Google, its logo and other people's videos onto your site.

[VideoOptimizer](https://videooptimizer.eu/) takes your original, encodes it in several qualities and delivers it through
a CDN. This bundle brings it into Sulu: upload a video, pick it in a page or snippet, publish.

## Why not just an MP4 or YouTube?

| | MP4 in the media library | YouTube embed | **VideoOptimizer** |
|---|---|---|---|
| Quality adapts to device and connection | No, one file for everyone | Yes | **Yes, 360p up to 4K** |
| Traffic | Comes from your server or its storage | YouTube | **CDN, not your web server** |
| Encoding, preview images | You do it by hand | Automatic | **Automatic, own preview image possible** |
| Cookies and tracking | None | Playback sends data to Google; visitor consent is usually required | **No cookies, no ad network** |
| Ads and suggested videos | None | Possible | **None** |
| Look | Your site | YouTube logo and controls | **Your site, your accent colour** |
| Subtitles | You build them into your template | Yes | **Yes** |
| Hosting | Your server | Google | **In the EU, by a German company** |

**Compared with an MP4:** a phone on mobile data gets a small version, a large screen a sharp one, and the player
switches while playing. With the native player, video data is fetched only when a visitor presses play, unless the video
plays by itself, and a campaign with many viewers does not load your web server.

**Compared with YouTube:** visitors stay on your site. No ad before your video, nobody else's video suggested after it,
and no consent overlay where the video should be. [More on the comparison](https://videooptimizer.eu/en/compare/youtube-alternative).

## Privacy: no cookies, made for the GDPR

- **No cookies.** Neither the bundle nor either of the two players sets one, so there is no video cookie to ask for.
- **Choose the player.** The default is the hosted player, which keeps a few technical entries in the browser (no
  cookies). The native player stores nothing: select it as **Default player** in the settings. A video list without a
  detail page and `video_optimizer_embed()` always use the hosted player.
- **No third parties in the player:** no advertising network, no external trackers. Videos come from
  `videooptimizer.eu` hosts only.
- **Hosted in the EU**, contract with ScaleCommerce GmbH in Berlin, data processing agreement (DPA/AVV) available.
- **Your API token stays on the server**, stored encrypted, and never reaches a browser.

What exactly is transmitted, what loads before play and how to check it yourself: [Privacy and data protection](https://github.com/ScaleCommerce/videooptimizer-sulu/blob/main/docs/privacy.md).

## What you get

**A video field for every template.** Add `video_optimizer` to pages, snippets or articles. Editors pick a video in a
dialog with title search, or upload one right there.

**Eight content blocks.** Media split, background hero, spotlight, video grid, single video, video with clickable
chapters, video list and video detail, plus a ready-made showcase page template. Shown directly, behind a preview image
or in a lightbox.

**Everything in the Sulu admin.** Libraries and their codecs and resolutions, upload with progress or import from a URL,
preview image from suggested frames, your computer or the media library, subtitles, tags and metadata, roles and
permissions.

**Light on your pages.** The bundle's assets are added only to pages that show a video, the native player loads hls.js
only when needed, and scroll-triggered players wait until they are visible.

**Good for search engines.** Videos are described as schema.org `VideoObject` with name, preview image and duration.

**Accessible.** Keyboard operation, subtitles, a pause button for moving videos, and no autoplay of background and
native videos for visitors who prefer reduced motion.

<div align="center">

![Video grid of a library in the Sulu admin](https://raw.githubusercontent.com/ScaleCommerce/videooptimizer-sulu/main/docs/screenshots/videos.jpg)

<sub>All videos of a library, right in the Sulu admin.</sub>

![Detail view of a video with player, title, tags, player options and tabs for preview image and subtitles](https://raw.githubusercontent.com/ScaleCommerce/videooptimizer-sulu/main/docs/screenshots/video-detail.jpg)

<sub>Player, tags and metadata of a video, with its preview image and subtitles one tab away.</sub>

![Sulu page form with VideoOptimizer content blocks next to the live preview](https://raw.githubusercontent.com/ScaleCommerce/videooptimizer-sulu/main/docs/screenshots/editor.jpg)

<sub>The content blocks in the page form, with the preview beside them.</sub>

</div>

## Quick start

You need Sulu 3.0.13 or later, Symfony 6.4, 7 or 8, PHP 8.2 or later with `ext-sodium`, and a VideoOptimizer account
([free 30-day trial](https://videooptimizer.eu/en/integrations/sulu)).

1. **Install the bundle** (Symfony Flex registers it; without Flex add it to `config/bundles.php`)
   ```bash
   composer require scalecommerce/videooptimizer-sulu
   bin/adminconsole scale:videooptimizer:install   # routes, admin JS, database tables, permissions
   bin/adminconsole cache:clear
   bin/console assets:install
   (cd assets/admin && npm install && npm run build)
   ```
2. **Connect your account.** Create an API token (`vp_...`) in VideoOptimizer and save it under
   **VideoOptimizer → Settings**. It needs `library:view` to list videos and `video:create` to upload them; add the
   create, edit and delete permissions for what your team should do in Sulu.
3. **Upload a video** under **VideoOptimizer → Videos**.
4. **Show it:** create a page with the **VideoOptimizer showcase** template, or add the blocks and the field to your own
   templates.

Do not use `sulu:admin:update-build` for this: it can overwrite `package.json` and remove the bundle's admin
dependency. All steps in detail: [Installation and configuration](https://github.com/ScaleCommerce/videooptimizer-sulu/blob/main/docs/configuration.md).

## Documentation

| Topic | Content |
|---|---|
| [Working with videos](https://github.com/ScaleCommerce/videooptimizer-sulu/blob/main/docs/usage.md) | Field, Twig functions, content blocks, video list and detail, search engines |
| [Installation and configuration](https://github.com/ScaleCommerce/videooptimizer-sulu/blob/main/docs/configuration.md) | Install steps, settings, roles, bundle configuration |
| [Privacy and data protection](https://github.com/ScaleCommerce/videooptimizer-sulu/blob/main/docs/privacy.md) | Players, cookies, storage, connections, data sent by your server |
| [Operations](https://github.com/ScaleCommerce/videooptimizer-sulu/blob/main/docs/operations.md) | Webhooks, ownership index, caching, upgrading, uninstalling |
| [Theme integration](https://github.com/ScaleCommerce/videooptimizer-sulu/blob/main/docs/theming.md) | CSS properties, player theme, pause button, texts |
| [Troubleshooting](https://github.com/ScaleCommerce/videooptimizer-sulu/blob/main/docs/troubleshooting.md) | Symptoms, causes, fixes |
| [Development](https://github.com/ScaleCommerce/videooptimizer-sulu/blob/main/docs/development.md) | Tests and builds |

VideoOptimizer itself: [documentation](https://videooptimizer.eu/en/docs) · [API](https://api.videooptimizer.eu/)

## Update and uninstall

```bash
composer update scalecommerce/videooptimizer-sulu
bin/console assets:install
(cd assets/admin && npm run build)
bin/adminconsole cache:clear
bin/console cache:clear
```

Read the [upgrade notes](UPGRADE.md) first and hard-reload the admin afterwards
(`Cmd+Shift+R` / `Ctrl+Shift+R`).

`bin/adminconsole scale:videooptimizer:uninstall` removes the admin and website routes and the admin wiring, and drops
the settings table (API token) and the webhook table (signing secret), asking before each. Then remove the bundle from
`config/bundles.php`, run `composer remove scalecommerce/videooptimizer-sulu` and rebuild the admin. Your videos stay
in your VideoOptimizer account.

## Contributing

Issues and pull requests are welcome at
[github.com/ScaleCommerce/videooptimizer-sulu](https://github.com/ScaleCommerce/videooptimizer-sulu/issues).
See [CONTRIBUTING.md](CONTRIBUTING.md); security reports: [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE), © [ScaleCommerce GmbH](https://scale.sc/), the company behind VideoOptimizer. Ships
[hls.js](https://github.com/video-dev/hls.js) (Apache License 2.0), see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
