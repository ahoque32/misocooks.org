#!/bin/sh
# Regenerates the minified stylesheet and scripts that index.html loads.
# Run it after editing style.css, landing.js or preview.js, then bump the
# ?v= query on the three tags in index.html so browsers fetch the new files.
# Needs Node. The first run downloads the pinned esbuild from npm.
set -eu
cd "$(dirname "$0")"
npx --yes esbuild@0.28.2 --minify --charset=utf8 --log-level=warning \
  --outdir=. '--out-extension:.css=.min.css' '--out-extension:.js=.min.js' \
  style.css cook.css featured-in.css landing.js preview.js
ls -l style.min.css cook.min.css featured-in.min.css landing.min.js preview.min.js
