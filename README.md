# Miso

[misocooks.org](https://misocooks.org/) introduces Miso, the chef cat in Mise. Its welcome screen shares the artwork, copy, and layout of [Mise for the web](https://mise.renderwiseai.com/first). The three recipes run entirely in the browser in English, Spanish, and French. This page uses Google Analytics and has no API credentials. The page loads minified copies of `style.css`, `landing.js` and `preview.js`. After editing any of them, run `./minify.sh` (needs Node; it fetches a pinned esbuild from npm) and bump the `?v=` query on the three tags in `index.html` so browsers fetch the new files.

## App links

Get started opens `https://mise.renderwiseai.com/first?start=1`. Cuisine links add a code such as `&cuisine=mx` from the supported list in the app. Only the app handles sign-in or saves cooking preferences. The site remembers the selected language locally. Visitors can open, swipe, and read all three recipes without an account.

Keep the cuisine codes, translations, illustrations, and layout aligned with the Mise app’s `apps/app/src/components/landing` and `apps/app/public/meet-miso` directories. The recipe preview and FAQ are specific to this site.

## Cooking ideas

Pages under `/cook/` answer searches such as "what to cook with eggs" with a short intro and five to seven mini recipes. Each page is a JSON file in `content/posts/`; `node build-cook.mjs` validates the posts and renders the pages, `cook/index.html`, `sitemap.xml`, the ideas list in `llms.txt` and the "Tonight's ideas" list on the homepage (between the `ideas:start` and `ideas:end` markers in `index.html`). Never edit the generated files under `cook/` by hand. `content/queue.json` is the keyword backlog, with Semrush volume and difficulty figures, and `content/PLAYBOOK.md` is the procedure a cloud scheduled task follows every morning to publish one new page. The page styles live in `cook.css`, minified with the rest.

`node signals.mjs` pulls the last 28 days of Search Console and GA4 numbers for the site and each `/cook/` page into `content/signals.json` (ignored by git) and prints a summary. It authenticates as the `miso-analytics-reader` service account through `GOOGLE_SERVICE_ACCOUNT_KEY` (the key file's JSON as one string), `GOOGLE_APPLICATION_CREDENTIALS` or `GOOGLE_ACCESS_TOKEN`; with none of them it prints `skipped` and exits 0. The daily task runs it first so the queue order and the run report reflect real search demand; the key belongs only in the cloud environment's secrets.

## Preview and publish

Run `python3 -m http.server 8000 --bind 127.0.0.1` from this folder and open [the local preview](http://127.0.0.1:8000/). Check the layout on mobile and desktop. Try swiping a photo, choosing a recipe with the arrow buttons, viewing the ingredients, and closing the dialog with Escape.

GitHub Pages publishes the repository root from `main`. Keep the `CNAME` file and `.nojekyll` in place. Namecheap is the registrar. Cloudflare provides authoritative DNS, with DNS-only A and AAAA records at the apex and a www CNAME to `ahoque32.github.io`. GitHub Pages serves HTTPS and redirects www to the apex.

## Assets

The character and dish photographs are from Mise. Store badges come from Apple and Google. The page uses locally served [Nunito](assets/nunito-LICENSE.txt). The original share image uses [Fredoka](assets/fredoka-LICENSE.txt). Both fonts use the SIL Open Font License. The cuisine flags come from [flag-icons](assets/flags/LICENSE.txt) under the MIT license.
