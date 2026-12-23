[← README](../README.md)

# Installation and configuration

## Installation step by step

**1. Install**

```bash
composer require scalecommerce/videooptimizer-sulu
```

**2. Register the bundle.** Symfony Flex does this automatically on `composer require`. Only if you run
without Flex, add it to `config/bundles.php` yourself:

```php
Scale\VideoOptimizerBundle\ScaleVideoOptimizerBundle::class => ['all' => true],
```

**3. Run the installer.** The bundle ships a console command that does the steps a plain
`composer require` cannot — it imports the admin API routes, wires its (pre-compiled) admin JS into
`assets/admin`, and creates the settings table:

```bash
bin/adminconsole scale:videooptimizer:install
bin/adminconsole cache:clear                 # so the freshly imported routes are served
```

The installer is idempotent (safe to re-run) and only fills in what's missing; add `--dry-run` to
preview. The `cache:clear` is a separate command on purpose — clearing the cache from inside the
running installer would delete the cache it is still using.

<details>
<summary>What it does — or set it up by hand instead</summary>

- **Admin API routes** — creates `config/routes/scale_videooptimizer_admin.yaml`:

  ```yaml
  scale_videooptimizer_api:
      resource: "@ScaleVideoOptimizerBundle/Resources/config/routing_admin.yaml"
      prefix: /admin/api
  ```

- **Admin JS wiring** — adds the dependency to `assets/admin/package.json` and imports it in
  `assets/admin/app.js` (the JS ships pre-compiled, so no `webpack.config.js` change is needed):

  ```json
  "videooptimizer-sulu": "file:../../vendor/scalecommerce/videooptimizer-sulu/src/Resources/js"
  ```
  ```js
  import 'videooptimizer-sulu';
  ```

- **Settings table** — creates `vo_settings` from the `VideoOptimizerSettings` entity. If your team
  tracks schema through migrations, run `bin/adminconsole doctrine:migrations:diff` then `:migrate`
  instead.

</details>

**4. Build the admin frontend:**

```bash
cd assets/admin && npm install && npm run build
```

This is Sulu's standard admin build — the admin is a webpack app compiled in your project, so it's a
plain `npm run build` (use `npm run watch` while developing). `bin/console sulu:build` is unrelated — it
builds the data layer (database/content), not the admin JS.

> **Do not use `sulu:admin:update-build` to install this bundle.** That command syncs `assets/admin`
> with the official Sulu skeleton (it either downloads the pre-built skeleton assets — which do *not*
> include this bundle's JS — or offers to overwrite your `assets/admin` files). Its default for
> `package.json` is to overwrite, which would strip the `videooptimizer-sulu` dependency that
> `scale:videooptimizer:install` added. Always build the admin JS with `cd assets/admin && npm install
> && npm run build`.

> After updating the bundle, hard-reload the admin (the build hash changes) so the browser doesn't run
> the stale bundle.

**5. Add your token.** In the Sulu admin, open **VideoOptimizer → Settings** and paste your `vp_…` API
token. It is stored encrypted and never returned to the browser.

**6. See the blocks in action (optional).** Run `bin/console assets:install`, then create a page with the
**"VideoOptimizer showcase"** template (shipped by the bundle, no setup) — it already has all eight
content blocks wired up and renders them on a self-contained page. See [Content blocks](usage.md#content-blocks).

> **Optional:** a [Symfony Flex recipe](#optional-zero-config-install-with-symfony-flex) is included that
> can register the bundle (step 2) automatically.

## Optional: zero-config install with Symfony Flex

A [Symfony Flex](https://symfony.com/doc/current/setup/flex.html) recipe is included in the repository
under [`.recipe/`](../.recipe/). It is **not published** to
[`symfony/recipes-contrib`](https://github.com/symfony/recipes-contrib) — the steps above are the
supported path. If you want a Flex-enabled project to register the bundle in `config/bundles.php` and
import the admin routes on `composer require`, you can submit the recipe yourself; see
[`.recipe/README.md`](../.recipe/README.md). The `scale:videooptimizer:install` command still handles the
admin JS wiring and the settings table.

## Admin settings, roles and token permissions

**VideoOptimizer → Settings** holds the API token, the default library (preselected in the video picker), the **Default player** used by every block whose own player option is left at inherit (**Hosted player (iframe)** unless you change it to **Native player**) and the webhook signing secret.

Who may see and do what is set per Sulu role under **Settings → User roles → VideoOptimizer**: Videos and Libraries (view, add, edit, delete) and Settings (view, edit). `scale:videooptimizer:install` grants them to every admin role once, while no role holds any of them; roles created later get access only when you grant it.

The API token needs `library:view` to list videos and `video:create` to upload them; add the create, edit and delete permissions for what your team should do in Sulu.

## Bundle configuration (optional)

The API and embed base URLs default to VideoOptimizer's production hosts. Override them (e.g. to point
at a staging API) under the `scale_video_optimizer` key:

```yaml
# config/packages/scale_video_optimizer.yaml
scale_video_optimizer:
    api_base_url: 'https://api.videooptimizer.eu/api/v1'
    embed_base_url: 'https://player.videooptimizer.eu'
    cache_pool: null           # service id of your own cache pool (e.g. Redis); default: a pool in the shared directory both kernels use
    auto_inject_assets: true   # default; set false to load the frontend CSS/JS manually (see below)
    playback_toggle: true      # default; set false to drop the pause/play button (see "Accessibility" in theming.md)
    ownership_index_interval: 15   # minutes between refreshes of the ownership index, 5-1440 (see "Video detail at scale" in operations.md)
    lookup_budget_site: 30         # uncached video lookups per minute, site-wide, 1-1000 (index missing/incomplete, index "not ready" videos, list cursors)
    lookup_budget_client: 10       # the share of that budget one client may use per minute, 1-1000
```

### Frontend assets load automatically

Once the bundle assets are published (`bin/console assets:install`), the frontend CSS/JS load
automatically on any page that renders a VideoOptimizer surface — **no template edit required**. A
`kernel.response` listener injects the stylesheet before `</head>` and the deferred script before
`</body>`, only when the page actually contains a VideoOptimizer block or embed, and never twice.

Set `auto_inject_assets: false` to opt out (e.g. strict CSP or ESI setups where you need full control
over the `<head>`), then load the assets yourself from a page view's `{% block stylesheets %}`:

```twig
{% block stylesheets %}{{ parent() }}
    {{ include('@ScaleVideoOptimizer/partials/assets.html.twig', { blocks: content.content }) }}
{% endblock %}
```
