[← README](../README.md)

# Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| The **VideoOptimizer navigation appears but clicking does nothing** / no view opens | The admin JS was not wired into the build | Run `bin/adminconsole scale:videooptimizer:install`, then `cd assets/admin && npm run build`, then hard-reload the admin |
| Views open but show **"…admin API is not reachable (404)"** | The proxy routes are not imported, or the cache is stale | Run `bin/adminconsole scale:videooptimizer:install` (imports the routes) then `bin/adminconsole cache:clear` |
| A view says **"No VideoOptimizer token is configured yet"** | No API token stored | Open **VideoOptimizer → Settings** and save your `vp_…` token |
| Settings shows an error but the form is still usable | Expected on a fresh/misconfigured install — the form never blocks so you can always enter the token | Enter the token and save; fix routes if the error mentions 404 |
| Saving a library asks to delete qualities | A codec or resolution was unticked; its files are deleted from all videos of the library as soon as you save | Cancel to keep them. A deleted quality comes back after selecting it again and reprocessing |
| A role sees no VideoOptimizer menu | The role has no VideoOptimizer permissions | Grant them under **Settings → User roles** |
| New labels show as raw keys, or old admin screens after an update | The admin build or caches are stale | Rebuild the admin, clear both kernels' caches, hard-reload |
| Subtitle upload fails with 413 | The web server's request size limit | Allow at least 4 MB for `/admin/api/` |
| A background video never starts in your own markup | The element lacks `data-vo-hls` or the assets are not included | See [Working with videos](usage.md) |
