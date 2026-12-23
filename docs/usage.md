[← README](../README.md)

# Working with videos

## The field and Twig functions

Add the field to a template (`config/templates/pages/*.xml`):

```xml
<property name="video" type="video_optimizer">
    <meta>
        <title lang="en">Video</title>
    </meta>
</property>
```

Render the CDN player in Twig:

```twig
{% if content.video and content.video.uuid %}
    {{ video_optimizer_embed(content.video, content.title) }}
{% endif %}
```

The stored value is `{ uuid, libraryId, title, posterUrl }`; the embed points at
`https://player.videooptimizer.eu/embed/<uuid>`.

## Structured data: `video_optimizer_schema()`

Prints a schema.org `VideoObject` (JSON-LD) for search engines: name, thumbnail, embed URL, duration and
upload date come from the video, the description from you:

```twig
{{ video_optimizer_schema(content.video, content.title, content.teaser) }}
```

The signature is `video_optimizer_schema(video, name = null, description = null, fallback = null)`. The name falls back to
the video's title. The description is text visible on the page next to the video (rich text is fine: tags
are stripped); it is left out when empty. The bundle's blocks pass their visible text (hero subline, media
split text, single video and spotlight caption).

When a block has no text of its own, the template that includes it can pass text shown elsewhere on the page,
e.g. an article lead right above the video, as `schema_description`. It is never printed; the block's own
text wins:

```twig
{{ include('@ScaleVideoOptimizer/blocks/vo_spotlight.html.twig', {block: block, schema_description: content.lead}) }}
```

The hero, media split, single video, spotlight and chapters blocks accept it (rich text is fine; escape plain
text that may contain `<` with `|e`). Pass only text the page shows and that describes the video: Google ignores
descriptions that visitors cannot see. The showcase page template passes the text of an intro block right
before a video block. In your own markup, the same rule is the fourth argument:
`video_optimizer_schema(video, name, description, fallback)`.

## Rendering your own markup: `video_optimizer_sources()`

The rendering functions above emit finished markup with fixed bundle classes. When your theme's
markup is bound to a design of its own, ask for the **data** instead and render it yourself:

```twig
{% set vo = video_optimizer_sources(content.video) %}
{% if vo %}
    <video class="my-hero__video" muted autoplay loop playsinline poster="{{ vo.poster }}"
           {% if vo.hlsUrl %}data-vo-hls data-hls="{{ vo.hlsUrl }}"{% endif %}>
        {% for source in vo.sources if source.type == 'video/mp4' %}
            <source src="{{ source.src }}" type="{{ source.type }}">
        {% endfor %}
    </video>
{% endif %}
```

Returns `null` when no video is selected, otherwise:

| Key | Type | Notes |
|---|---|---|
| `poster` | `string\|null` | falls back to the stored `posterUrl` |
| `srcset` | `string\|null` | responsive poster srcset |
| `hlsUrl` | `string\|null` | HLS master playlist |
| `sources` | `list` | each `{ src, type, label }` — HLS plus the MP4 renditions |
| `width` / `height` / `duration` | `int\|null` | native dimensions, seconds |
| `theme` | `array\|null` | the library's player theme overrides |
| `tracks` | `array` | subtitle tracks `{src, srclang, label, kind, default}` (WebVTT on the CDN); render them as `<track>` and add `crossorigin="anonymous"` to your `<video>` |

The entries keep the resolver's own key names — the vocabulary of an HTML `<source>` element. The
function passes data through; it does not adapt it to any particular consumer's field names.

> **⚠️ HLS on this path needs two things, and one of them is not the assets.** Automatic injection is
> gated on a sentinel that the *rendering* functions emit; a data payload cannot carry one. So for
> HLS playback in your own markup:
>
> 1. **Include the assets yourself** — `@ScaleVideoOptimizer/partials/assets.html.twig` from your
>    `{% block stylesheets %}`.
> 2. **Mark the element with `data-vo-hls`**, alongside `data-hls="{{ vo.hlsUrl }}"`.
>
> The second step is not optional. `vo-blocks.js` reads the playlist URL from `data-hls`, but it only
> *looks* at elements it has been pointed at: its own block class, and any `<video>` carrying the
> `data-vo-hls` opt-in marker. It deliberately does not wire every `<video>` with a `data-hls`
> attribute, because the native player path excludes facade and lazy-loading videos on purpose.
> Assets without the marker is the silent failure: the script loads, nothing claims the element, and
> the video simply never plays — with no console error.
>
> Markup that only uses the MP4 sources natively needs neither the CSS nor the JS, and no marker.
>
> Since 1.6.2 a background video is wired only when it is actually rendered: if your stylesheet hides
> it (`display:none`, e.g. below a breakpoint), it does not stream. It is wired as soon as it becomes
> rendered, so a viewport change still starts playback. Being *below the fold* does not count as
> hidden — such a video is wired immediately, exactly as before.
>
> Since 1.7.0 a background video is also wired only **after the page has finished loading** (or
> after 6 seconds, whichever comes first), so it does not compete with page content for bandwidth.
> The video then starts roughly 0.8 s (fast mobile) to 2.6 s (slow mobile) later. Add
> `data-vo-hls-eager` to start a single video right away; its absence is the default. In the
> `vo_background_hero` block, **"Prioritize loading"** (for an above-the-fold hero) implies this and
> additionally preloads the poster with `fetchpriority="high"`; **"Load video immediately"** only
> removes the deferral.

## Content blocks

Beyond the single field, the bundle ships eight ready-to-use **Sulu content blocks** for richer
video-driven pages — each delivered as an XML template fragment plus a matching Twig view, so there's
nothing to copy-paste.

| Block type          | Purpose                                          | Twig view                             |
|----------------------|--------------------------------------------------|----------------------------------------|
| `vo_media_split`     | Video beside text, `side` left/right             | `blocks/vo_media_split.html.twig`      |
| `vo_background_hero` | Full-bleed native `<video>` HLS background        | `blocks/vo_background_hero.html.twig`  |
| `vo_spotlight`       | Poster that opens the video in a lightbox         | `blocks/vo_spotlight.html.twig`        |
| `vo_video_grid`      | Repeatable grid of videos, each opening a lightbox | `blocks/vo_video_grid.html.twig`       |
| `vo_single_video`    | One video with headline and caption; format, focal point, mini player | `blocks/vo_single_video.html.twig` |
| `vo_video_chapters`  | Video with a row of scene previews that seek the player | `blocks/vo_video_chapters.html.twig` |
| `vo_video_list`      | Paged cards of the videos of a library            | `blocks/vo_video_list.html.twig`       |
| `vo_video_detail`    | The video named by `?vo_video=<uuid>` in the URL   | `blocks/vo_video_detail.html.twig`     |

### Video list and video detail

`vo_video_list` shows the finished videos of one library (**Library**, a select in the editor, empty = all libraries; optional **Tags**, comma-separated) as cards with poster, title and duration, 12 per page (3 to 24; videos that are still processing are skipped and up to three API pages are read per render, each asking only for the videos still missing, so a page is never longer than its size, the next link is exact and the page is not empty while older ready videos exist). **More videos** and **First page** links page through the API cursor with `?vo_cursor=`. **Detail page** (Sulu's page selection) is the page that holds a `vo_video_detail` block: cards link to `<page>?vo_video=<uuid>` (a plain URL stored by an earlier draft still works); without it a card opens the video in the lightbox. The library is chosen from a select of the token's libraries (the stored value is its id; an id that is no longer a library of the token shows no videos instead of every library). Each list page is cached for two minutes and the page's HTTP cache lifetime (`max-age`, `s-maxage`, `X-Reverse-Proxy-TTL`) is capped at 120 s, so new and processed videos show up within two minutes. A card uses the poster of the list item (a srcset only when the video's embed data is already cached), so rendering a list makes no per-video API call; without a detail page it opens the hosted embed in the lightbox (there is no player option on the list). The cards link with Sulu's `sulu_content_path` (locale prefix of your URL scheme), the pager keeps the base path and other query parameters except campaign/click-tracking ones (`utm_*`, `gclid`, `gbraid`, `wbraid`, `dclid`, `fbclid`, `msclkid`, `_gl`, `srsltid`, `mc_cid`, `mc_eid`, `_ga`, `_ke`, `yclid`), and `vo_cursor` must look like an API cursor (letters, digits and `_=+/.:-`, up to 200 characters), otherwise the first page is shown. Texts ("More videos", "Scene n", "not found" …) are the Symfony translation domain `scale_video_optimizer` (en, de): override keys in your project's `translations/scale_video_optimizer.<locale>.yaml`. A page with several list blocks shares one `vo_cursor`.

`vo_video_detail` shows the video from `?vo_video=<uuid>` (title, player, JSON-LD) or its **Default video** when the URL names none. A uuid from the URL is checked with the site's API token first (`GET /videos/{uuid}`: videos of other organizations and unknown ones answer 404; the result is cached for 24 hours, a negative one for five minutes; without a fresh ownership index (see "Video detail at scale") at most 30 new uuids per minute (`lookup_budget_site`) are looked up site-wide and one client (IPv4 address or IPv6 /64 as `Request::getClientIp()` reports it, so configure Symfony's trusted proxies behind a CDN or load balancer) may use at most 10 of them (`lookup_budget_client`); list follow-up pages with a `vo_cursor` and videos the index lists as not ready count against the same budget; a client over its share or a used-up pool gets "temporarily unavailable" without an API call) and, when the block's optional **Library** is set, against that library; only a ready video of your organization is shown, and nothing about any other one (title, poster, JSON-LD). A temporary state (budget used up, rate limit, API outage, a video that is not ready yet) shows "temporarily unavailable" and the page answers **HTTP 503 with `Retry-After: 60`** and no `noindex` (a crawler retries instead of dropping the page); its cache lifetime is capped at 60 s (a list follow-up page that cannot be shown answers the same). An invalid or unknown uuid shows a neutral "not found" text and the page answers **HTTP 404 with `X-Robots-Tag: noindex`** and a cache lifetime of at most five minutes, so random uuids do not become indexable pages (a page with several detail blocks is only 404 when none of them shows a video; the block cannot change the page title). A **Library** that is not one of the token's libraries makes every detail URL "not found": the bundle logs a warning (once per ten minutes) when that happens.

### Video detail at scale

The ownership index, its refresh and the lookup budgets: [Operations](operations.md#video-detail-at-scale).

### Chapters and scenes

`vo_video_chapters` shows the player directly with 3 to 10 scene previews below it (default 5, spread evenly over the video; scroll horizontally on small screens). The previews are the video's auto-generated thumbnails (`GET /videos/{uuid}/thumbnails/{0..9}`, public); a scene starts at `floor(duration / 11 * (index + 1))` seconds, so the row is left out while the duration is unknown. **Scene titles** (one per line) replace "Scene n". A click seeks the native player (the source is attached on the first click, nothing loads before) or restarts the hosted embed with `t=<seconds>&autoplay=1`, and marks the scene with `aria-current`. Autoplay defaults to off for new blocks.

### Play while scrolling

A native player with autoplay on (direct presentation) starts muted once it is at least half visible and pauses when it leaves the viewport. A pause by the visitor sticks until they press play again; with `prefers-reduced-motion` or Save-Data it does not autoplay at all: it fetches nothing but the poster and attaches the source (hls.js) on the first play. The hosted embed cannot be paused from outside and keeps playing.

### Format and focal point

`vo_single_video` and `vo_media_split` have a **Format** option: original (video ratio), 16:9, 9:16, 1:1, 4:5 or 21:9. The video fills the area (`object-fit: cover` for the native player and the poster, `fit=cover` for the hosted embed); 9:16 and 4:5 are at most 420px wide and centred. **Focal point X/Y** (percent, default 50) sets `object-position` for the native player and the poster; the hosted embed always crops centred. The lightbox always shows the whole video.

### Floating mini player

`vo_single_video` and `vo_video_chapters` have a **Floating mini player** option (direct presentation only). Once the video plays and scrolls out of view, it stays pinned bottom right (320px wide, 16:9 or its format) with a close button; a placeholder keeps the page height. Only CSS classes toggle, the `<video>`/`<iframe>` is never moved. Closing pauses a native player and reloads a hosted embed without autoplay; Escape unpins, scrolling back unpins. Not active below 600px viewport width or while the lightbox is open. It pins only after the visitor started or took over the video: any play, volume change or seek that the script did not cause itself counts (also on the browser's native control bar), as does a scene click; autoplay and play-while-scrolling alone never pin. A player the visitor took over is no longer paused by play-while-scrolling. A hosted embed counts after a click into it (the window loses focus to the iframe; tabbing into it, a key press within the last second, does not) or a scene click. Opening the lightbox unpins (and pauses a native player), and closing moves the focus back to the player.

### Fastest path: the shipped showcase template

The bundle ships a ready-to-use **"VideoOptimizer showcase"** page template with all eight blocks already
wired in and a self-contained view. It is **registered automatically** — nothing to copy. After
`bin/console assets:install`, pick it when creating a page, add blocks, publish, and you're done.

Use this to explore the blocks immediately, or as a reference for wiring them into your own templates
(below).

### Wiring blocks into your own templates

Prefer your own theme/template? The bundle registers its block directory globally, so all eight blocks
are available as **referenceable block types** in every page and snippet template — no XInclude, no
file paths to juggle. Add one `<type ref="…"/>` line per block wherever you define a block property:

```xml
<block name="content" default-type="intro" minOccurs="0">
    <types>
        <type name="intro">...</type>
        <type ref="vo_media_split"/>
        <type ref="vo_background_hero"/>
        <type ref="vo_spotlight"/>
        <type ref="vo_video_grid"/>
        <type ref="vo_single_video"/>
        <type ref="vo_video_chapters"/>
        <type ref="vo_video_list"/>
        <type ref="vo_video_detail"/>
    </types>
</block>
```

The `ref` keys match the blocks' `<key>` values (the first column of the table above). In the admin block picker they show up prefixed with `[VO]` so editors can tell
they come from this bundle. Because the block types are registered globally (via the bundle's DI
`prepend()`), there is nothing to copy and the same `ref` works in any template.

> Want the blocks available in **all** templates? Sulu has no single switch for that — each template
> lists its own block types. Add the `<type ref="…"/>` lines to every page/snippet template that
> should offer the VideoOptimizer blocks.

<details>
<summary><b>Registering assets & Twig dispatch</b></summary>

Publish the bundle's CSS/JS like any other bundle asset:

```bash
bin/console assets:install
```

**That's it — the assets load automatically.** The bundle's `AssetInjectionListener` injects the
stylesheet before `</head>` and the deferred script before `</body>` on any page that renders a
VideoOptimizer surface, and never twice. You don't hardcode asset paths or include a partial.

To opt out (`scale_video_optimizer.auto_inject_assets: false`), load them yourself from a page view's
`{% block stylesheets %}` — the bundle still owns the paths, so you never hardcode them:

```twig
{% block stylesheets %}{{ parent() }}
    {{ include('@ScaleVideoOptimizer/partials/assets.html.twig', { blocks: content.content }) }}
{% endblock %}
```

Omit the `blocks` argument to always emit the tags (e.g. on a template guaranteed to show the blocks).

Then dispatch the blocks to the bundle's views. Wrap them in a container with `data-vo-base` so
`vo-blocks.js` can locate the bundled `hls.light.min.js` (it otherwise falls back to
`/bundles/scalevideooptimizer/`):

```twig
<div class="vo-blocks" data-vo-base="{{ asset('bundles/scalevideooptimizer/') }}">
    {% for block in content.content %}
        {% include '@ScaleVideoOptimizer/blocks/' ~ block.type ~ '.html.twig' with { block: block } only %}
    {% endfor %}
</div>
```

</details>
