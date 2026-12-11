#!/usr/bin/env bash
# Builds the Sulu site the E2E specs run against in CI: a fresh sulu/skeleton with this bundle (path repository), the
# `e2e` environment pointing to the fake API, a demo page with all blocks and the admin build. Not for local use:
# locally `just e2e` in the dev repo does the same with the dev environment.
#
#   BUNDLE_DIR=$PWD SITE_DIR=$RUNNER_TEMP/site DATABASE_URL=mysql://… bash e2e/ci/prepare-site.sh
# SULU_VERSION=3.0.11 pins Sulu (and the skeleton) to that version, e.g. the minimum supported one; default: latest 3.0.
set -euo pipefail

BUNDLE_DIR="$(cd "${BUNDLE_DIR:-.}" && pwd)"
SITE_DIR="${SITE_DIR:?SITE_DIR is required}"
OVERLAY="$BUNDLE_DIR/e2e/ci/site"

SULU_VERSION="${SULU_VERSION:-}"
composer create-project sulu/skeleton "$SITE_DIR" "${SULU_VERSION:-~3.0}" --no-interaction --no-progress --no-scripts
cd "$SITE_DIR"

composer config repositories.vo "{\"type\":\"path\",\"url\":\"$BUNDLE_DIR\",\"options\":{\"symlink\":true}}"
composer config minimum-stability dev
composer config prefer-stable true
# The skeleton of a patch release requires ~3.0.<patch>, which also allows later patches: pin Sulu itself.
composer require ${SULU_VERSION:+"sulu/sulu:$SULU_VERSION"} "scalecommerce/videooptimizer-sulu:@dev" --with-all-dependencies --no-interaction --no-progress --no-scripts
# No Composer scripts: the auto-scripts run the website console in the e2e environment (the job sets APP_ENV=e2e), whose
# portal environment only exists once the overlay below is in place. The steps they would do follow explicitly.
composer install --no-interaction --no-progress --no-scripts

# The demo webspace, page templates, commands and the e2e configuration replace the skeleton's.
rm -f config/webspaces/*.xml config/templates/pages/*.xml
cp -R "$OVERLAY"/. .
# No Flex recipe for the bundle: register it by hand.
grep -q ScaleVideoOptimizerBundle config/bundles.php || php -r '$f = "config/bundles.php"; file_put_contents($f, preg_replace("/\\];\\s*$/", "    Scale\\\\VideoOptimizerBundle\\\\ScaleVideoOptimizerBundle::class => [\"all\" => true],\n];\n", file_get_contents($f)));'
# The web server (php -S) may not see the job's environment variables (variables_order without E): the e2e values also
# go into the dotenv files, so the web process and the CLI steps below agree on the environment and the database.
{
  echo "APP_ENV=e2e"
  echo "APP_DEBUG=0"
  [ -z "${DATABASE_URL:-}" ] || echo "DATABASE_URL=\"$DATABASE_URL\""
  [ -z "${DEFAULT_URI:-}" ] || echo "DEFAULT_URI=$DEFAULT_URI"
  echo "APP_SECRET=e2e-secret-not-for-production"
} > .env.local
grep -v '^APP_ENV=' .env.local > .env.e2e.local
export APP_ENV=e2e APP_DEBUG=0
php bin/adminconsole cache:clear -q
php bin/adminconsole sulu:build dev --no-interaction
# Registers the routes and the admin JS and creates the settings table (needs the database, so after the build).
php bin/adminconsole scale:videooptimizer:install --no-interaction
php bin/adminconsole cache:clear -q
php bin/adminconsole doctrine:schema:update --force --no-interaction
VO_API_TOKEN=vp_e2e_fake_token php bin/adminconsole app:vo:token
VO_DEMO_VIDEO_UUID=e2e00000-0000-4000-8000-0000000000b1 php bin/adminconsole app:vo:demo-content

(cd assets/admin && npm install --no-audit --no-fund && npm run build)
php bin/adminconsole assets:install --no-interaction
php bin/adminconsole cache:clear -q
php bin/websiteconsole cache:clear -q
