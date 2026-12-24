# Wiskr: Cooking with Miso

[misocooks.org](https://misocooks.org/) introduces Miso, the chef cat in Wiskr. Its welcome screen shares the artwork, copy, and layout of [Wiskr for the web](https://mise.renderwiseai.com/first). The three recipes run entirely in the browser in English, Spanish, and French. This page uses Google Analytics and has no API credentials. The page loads minified copies of `style.css`, `landing.js` and `preview.js`. After editing any of them, run `./minify.sh` (needs Node; it fetches a pinned esbuild from npm) and bump the `?v=` query on the three tags in `index.html` so browsers fetch the new files.

## App links

Get started opens `https://mise.renderwiseai.com/first?start=1`. Cuisine links add a code such as `&cuisine=mx` from the supported list in the app. Only the app handles sign-in or saves cooking preferences. The site remembers the selected language locally. Visitors can open, swipe, and read all three recipes without an account.

Keep the cuisine codes, translations, illustrations, and layout aligned with the Wiskr app’s `apps/app/src/components/landing` and `apps/app/public/meet-miso` directories. The recipe preview and FAQ are specific to this site.

## Cooking ideas

Pages under `/cook/` answer searches such as "what to cook with eggs" with a short intro and five to seven mini recipes. Each page is a JSON file in `content/posts/`; `node build-cook.mjs` validates the posts and renders the pages, `cook/index.html`, `sitemap.xml`, the ideas list in `llms.txt` and the "Tonight's ideas" list on the homepage (between the `ideas:start` and `ideas:end` markers in `index.html`). Never edit the generated files under `cook/` by hand. `content/queue.json` is the keyword backlog, with Semrush volume and difficulty figures, and `content/PLAYBOOK.md` is the procedure a cloud scheduled task follows every morning to publish one new page. The page styles live in `cook.css`, minified with the rest.

`signals.mjs` pulls the last 28 days of Search Console and GA4 numbers for the site and each `/cook/` page into `content/signals.json` and prints a summary. The workflow in `.github/workflows/signals.yml` runs it every day at 09:30 UTC as the `miso-analytics-reader` service account, using the repository's Actions secret `GOOGLE_SERVICE_ACCOUNT_KEY` (the key file's JSON as one line), and commits the file; the daily post task then reads it, so the queue order and the run report reflect real search demand. For a run on a laptop the script also accepts `GOOGLE_APPLICATION_CREDENTIALS` or `GOOGLE_ACCESS_TOKEN`; with no credentials it prints `skipped` and exits 0. The key lives only in that secret, never in the repo or in a cloud environment's variables.

## Support, privacy and terms

`support/index.html`, `privacy/index.html` and `terms/index.html` are hand-written like `index.html`. They share the header, footer and stylesheets of the `/cook/` pages (the `legal` rules at the end of `cook.css`), and `build-cook.mjs` lists them in `sitemap.xml` through its `PAGES` constant. The privacy and terms pages carry the policy and terms published for the app word for word; when either changes, update the page, its `Last updated` line and the `dateModified` in its JSON-LD.

## Featured In

`/featured-in/` lists live directory pages for Wiskr. The listings live in `content/featured-in.json`. Edit that file, then run `node build-featured-in.mjs` to rewrite `featured-in/index.html`. Keep the original directory URLs. Use `originalListingName` to retain a previous app name without displaying it on the card and `listingName` for a public listing label. Set `visible` to false to hide an entry. Only `status: "live"` entries with `section: "featured"` belong in the featured groups. Directories that still need a link back use `section: "partners"`. Scheduled launches, pending submissions, and our own profiles stay in the file with `visible` set to false. After editing `featured-in.css`, run `./minify.sh`. `build-cook.mjs` keeps `/featured-in/` in `sitemap.xml`.

## Preview and publish

Run `python3 -m http.server 8000 --bind 127.0.0.1` from this folder and open [the local preview](http://127.0.0.1:8000/). Check the layout on mobile and desktop. Try swiping a photo, choosing a recipe with the arrow buttons, viewing the ingredients, and closing the dialog with Escape.

GitHub Pages publishes the repository root from `main`. Keep the `CNAME` file and `.nojekyll` in place. Namecheap is the registrar. Cloudflare provides authoritative DNS, with DNS-only A and AAAA records at the apex and a www CNAME to `ahoque32.github.io`. GitHub Pages serves HTTPS and redirects www to the apex.

## Assets

The character and dish photographs are from Wiskr. Store badges come from Apple and Google. The page uses locally served [Nunito](assets/nunito-LICENSE.txt). The original share image uses [Fredoka](assets/fredoka-LICENSE.txt). Both fonts use the SIL Open Font License. The cuisine flags come from [flag-icons](assets/flags/LICENSE.txt) under the MIT license.

## IndexNow

`.github/workflows/indexnow.yml` runs on every push to `main` that changes `index.html`, a `cook/` page, `support/` or `privacy/`, waits until the changed pages are live on GitHub Pages, and submits them to IndexNow, which feeds Bing, Yandex and the other engines that share it. Google ignores IndexNow and relies on the sitemap. The key is the `<key>.txt` file at the site root; it is public by design, since IndexNow verifies ownership by fetching it. To resubmit everything in `sitemap.xml`, run `gh workflow run indexnow.yml`; to submit specific pages, pass them as the `urls` input. Locally, `node indexnow.mjs --sitemap --dry-run` prints the request without sending it.

## Photos

Each cooking page can carry photos under `assets/cook/<slug>/`: `hero.jpg` is the ingredient (1024 square) and `1.jpg`, `2.jpg` ... are the finished dishes, one per idea in order (900 square). `build-cook.mjs` finds them by convention and uses the hero as the page image, `og:image` and the Article image, and each dish photo as its idea's Recipe image; a missing file falls back to `assets/share.jpg`, and the validator only warns. The optional `heroAlt` field in the post JSON is the hero's alt text. A separate agent adds the photos after each daily post is published; the first batches were generated in the Figma file "Miso cook images" in the site's house style (speckled off-white stoneware on a warm cream linen background, slightly elevated three-quarter angle, soft daylight from the upper left, no props or text) and encoded with `sips` as JPEG, hero at quality 64 and dishes at 62.
