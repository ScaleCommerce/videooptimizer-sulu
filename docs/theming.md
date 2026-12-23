[← README](../README.md)

# Theme integration

## CSS custom properties

`vo-blocks.css` scopes all block styling under `.vo-blocks` via CSS custom properties, so a host theme
can restyle everything without touching the bundle's CSS:

| Property         | Purpose                          |
|-------------------|----------------------------------|
| `--vo-accent`     | Accent color (links, controls)   |
| `--vo-text`       | Primary text color               |
| `--vo-muted`      | Secondary/muted text color       |
| `--vo-bg`         | Block background color           |
| `--vo-surface`    | Card/surface background color    |
| `--vo-radius`     | Corner radius for cards/media    |
| `--vo-gap`        | Vertical rhythm between sections |
| `--vo-max-width`  | Max content width                |
| `--vo-overlay`    | Gradient overlay on media/hero   |
| `--vo-shadow`     | Drop shadow for cards/media      |
| `--vo-font`       | Font family (defaults to `inherit`) |

## Accessibility

Looping background videos get a pause/play button (WCAG 2.2.2) and stay paused for visitors with `prefers-reduced-motion` until they press play. Labels follow `<html lang>` (en, de) or `data-vo-label-pause` / `data-vo-label-play` on the `<video>`; custom markup opts in with `data-vo-toggle`. A native player that autoplays while its controls are off (theme `controls`/`interactive: false` or the block's controls option) gets the same button (labels "Pause video" / "Play video", `data-vo-label-pauseVideo` / `-playVideo`), also with `interactive: false`; a click on it counts as the visitor starting the video for the mini player. Every native `<video>` is named for screen readers (`aria-label`: the video's title, else "Video") and the facade/lightbox button reads "Play: <title>" (translation keys `play_title`, `video`). The lightbox is a native modal `<dialog>`: the page behind it is inert, focus stays inside and Escape closes it.

**Switching the pause/play button off.** A theme that brings its own control can drop the button: for the
whole site with `scale_video_optimizer.playback_toggle: false` (the bundle's background videos and
autoplaying native players then carry `data-vo-no-toggle`), or for single videos with `data-vo-no-toggle`
on the `<video>` or any ancestor (a section, or `<body>`). The attribute works by its presence, its value is
ignored. The option only marks markup the bundle renders: custom markup (e.g. with `data-vo-toggle`) sets
the attribute itself. Players that do not play by themselves never get the button, so nothing changes for them.

WCAG 2.2.2 still applies: moving content that plays longer than five seconds needs a way to pause it, so the
theme has to provide one. A theme control that pauses a video sets `data-vo-user-paused` on
the `<video>` (and removes it when it plays again): the bundle never starts a video carrying it by itself,
not even when the source is attached after the page load. Without the button, a background video stays on its poster for visitors with
`prefers-reduced-motion` (it is not wired), and an autoplaying native player without controls stays still
with reduced motion or Save-Data.

## Player theme and subtitles in the native player

The native `<video>` player applies the organization's player theme from `GET /embed/{uuid}` and the video's subtitle tracks. A block's own player option (controls, autoplay, loop, muted) wins over the theme.

| Theme key | Native player |
|---|---|
| `controls`, `interactive` | `controls` attribute; `false` only takes effect on a video that autoplays (eager or on scroll), otherwise visitors keep the controls to start, pause and unmute (`interactive: false` also blocks clicks) |
| `autoplay`, `mutedStart` | autoplay (always muted) on an eager player or on scroll, `muted` attribute. A block's autoplay "inherit" counts as on; with autoplay off the player never starts by itself and loads its source on the first play |
| `loopButton` | `loop` attribute |
| `preload` | capped: video data is never loaded before playback. Click-to-play and scroll-triggered players stay `none`; only an explicitly prioritised (eager) player uses the theme value, where the default `auto` is kept and `metadata`/`none` are honoured |
| `accentColor` | CSS custom property `--vo-accent` on the `<video>` (tints the controls) |

Other keys (`controlBarBg`, `playButton*`, `bigPlayButton`, `fullscreenButton`, `pictureInPicture`, `playbackSpeed`, `qualitySelector`, `volumeControl`, `timeDisplay`) have no native counterpart and are ignored. The hosted embed applies all of them.

Subtitles are rendered as `<track kind srclang label src [default]>`; the `<video>` then gets `crossorigin="anonymous"` (the CDN allows any origin).

## Texts

Frontend texts ("More videos", "Scene n", "not found" …) are the Symfony translation domain `scale_video_optimizer` (en, de). Override keys in your project's `translations/scale_video_optimizer.<locale>.yaml`.
