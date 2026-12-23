[← README](../README.md)

# Privacy and data protection

VideoOptimizer is made for sites that have to follow the GDPR: hosting in the EU, a German contracting party
(ScaleCommerce GmbH, Berlin), no advertising network and no third-party trackers. A data processing agreement (DPA/AVV)
is available from VideoOptimizer support.

## Which player a page uses

The bundle knows two players: the **native player** (a `<video>` element with hls.js, served from your site) and the
**hosted player** (an iframe from `player.videooptimizer.eu`).

**The hosted player is the default.** To switch, set **Default player** to **Native player** under
**VideoOptimizer → Settings**; every block whose player option is left at inherit follows.

These always use the hosted player, whatever the setting says:

- a video list without a **Detail page** (its lightbox)
- `video_optimizer_embed()` in your own templates
- blocks whose player option is set to **Hosted player (iframe)**

The background hero is always a native `<video>`.

## What happens in the visitor's browser

| | Native player | Hosted player (default) |
|---|---|---|
| Cookies | none | none |
| Browser storage | nothing from VideoOptimizer | technical entries of the player inside its iframe (`nuxt-color-mode`, `vo_tab_id`, `vue-router:scroll`) |
| Connections | `*.videooptimizer.eu` for preview images and video files | `*.videooptimizer.eu` for player, preview images and video files |
| Third parties such as ad networks | none | none |

*Measured on the live service in December 2026 in Chrome. The bundle's own frontend code (`vo-blocks.js` and the
shipped `hls.light.min.js`) uses no cookies, `localStorage`, `sessionStorage` or IndexedDB. You can check your site in
the developer tools of your browser (Application and Network).*

Like every image or video from a CDN, a request transmits the visitor's IP address and browser details to the delivery
network. Name VideoOptimizer in your privacy policy. Cookies that Sulu or your theme set are not affected by the bundle.

## What loads before a visitor presses play

- **Preview images** (and the scene previews of the chapters block, from `api.videooptimizer.eu`) load with the page or
  as they come near the viewport.
- **Hosted player:** with a thumbnail presentation (click to play, lightbox) the iframe is created on click. With
  **direct** presentation it loads without a click: as it comes near the viewport, or right away with
  "Prioritize loading". The video detail block is direct by default and loads its player right away, and
  `video_optimizer_embed()` is a lazy-loading iframe. Its storage entries then exist before any click.
- **Native player:** no video data before play, unless the video plays by itself (autoplay, also on scroll). A
  prioritised player may read the video's metadata.
- **Background hero:** streams without a click once the page has loaded (right away when prioritised or set to load
  immediately), not for visitors who prefer reduced motion.

For a site where nothing is stored in the browser: set the default player to native, leave no block on the hosted
player, give every video list a detail page and do not use `video_optimizer_embed()`.

## What your server sends

- API requests to VideoOptimizer: with the token for everything editors do, and for video lists and the check of a
  video named in a detail page URL; without it for the public embed data used while rendering pages.
- Every request identifies the bundle with a `User-Agent` such as
  `VideoOptimizer-Sulu/2.4.5 (Sulu 3.0.13; PHP 8.3.14; +https://www.example.com)`: bundle, Sulu and PHP version and
  your site's public URL, so VideoOptimizer can show which versions an organization runs.
- Visitor data is not forwarded. To limit lookups of unknown videos, the video detail block keeps a hash of the client
  address in your site's own cache for two minutes.

## API token

The token is stored encrypted (libsodium `secretbox`) in your database and is never sent back to a browser. The admin
talks to VideoOptimizer through your Sulu installation; for uploads the editor's browser only receives short-lived
presigned URLs.

*This page describes the technology and is not legal advice.*
