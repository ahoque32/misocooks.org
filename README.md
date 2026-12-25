# Wiskr: Cooking with Miso

[wiskrchef.com](https://wiskrchef.com/) introduces Miso, the chef cat in Wiskr. Its welcome screen shares the artwork, copy, and layout of [Wiskr for the web](https://mise.renderwiseai.com/first). The three recipes run entirely in the browser in English, Spanish, and French. This page uses Google Analytics and has no API credentials. The page loads minified copies of `style.css`, `landing.js` and `preview.js`. After editing any of them, run `./minify.sh` (needs Node; it fetches a pinned esbuild from npm) and bump the `?v=` query on the three tags in `index.html` so browsers fetch the new files.

## App links

Get started opens `https://mise.renderwiseai.com/first?start=1`. Cuisine links add a code such as `&cuisine=mx` from the supported list in the app. Only the app handles sign-in or saves cooking preferences. The site remembers the selected language locally. Visitors can open, swipe, and read all three recipes without an account.

Keep the cuisine codes, translations, illustrations, and layout aligned with the Wiskr app’s `apps/app/src/components/landing` and `apps/app/public/meet-miso` directories. The recipe preview and FAQ are specific to this site.

## Cooking ideas

Pages under `/cook/` answer searches such as "what to cook with eggs" with a short intro and five to seven mini recipes. Each page is a JSON file in `content/posts/`; `node build-cook.mjs` validates the posts and renders the pages, `cook/index.html`, `sitemap.xml`, the ideas list in `llms.txt` and the "Tonight's ideas" list on the homepage (between the `ideas:start` and `ideas:end` markers in `index.html`). Never edit the generated files under `cook/` by hand. `content/queue.json` is the keyword backlog, with Semrush volume and difficulty figures, and `content/PLAYBOOK.md` is the procedure a cloud scheduled task follows every morning to publish one new page. The page styles live in `cook.css`, minified with the rest.

`signals.mjs` pulls the last 28 days of Search Console and GA4 numbers for the site and each `/cook/` page into `content/signals.json` and prints a summary. The workflow in `.github/workflows/signals.yml` runs it on `main` at 09:30 UTC once `SIGNALS_LIVE_HOST` is set to `wiskrchef.com` as the `miso-analytics-reader` service account, using the repository's Actions secret `GOOGLE_SERVICE_ACCOUNT_KEY` (the key file's JSON as one line), and commits the file; the daily post task then reads it, so the queue order and the run report reflect real search demand. For a run on a laptop the script also accepts `GOOGLE_APPLICATION_CREDENTIALS` or `GOOGLE_ACCESS_TOKEN`; with no credentials it prints `skipped` and exits 0. The key lives only in that secret, never in the repo or in a cloud environment's variables.

## AI recipe generator page

`/ai-recipe-generator/` targets people looking for an AI recipe generator or app. `ai-page.mjs` holds its copy, app facts and recipe finder, and `build-cook.mjs` writes the page with every build so the finder includes each new post. The finder searches the recipes on this site and is not AI, so keep saying that on the page. Links to the app's start page carry the picked foods as `&have=eggs,rice`, which the app reads in `apps/app/src/lib/linkedPantry.ts` in the `mise-kitchen` repository. Take app facts only from the store listings, the privacy policy and the app itself. Change `UPDATED` in `ai-page.mjs` when the copy changes. Never edit the generated HTML by hand.

## Support, privacy and terms

`support/index.html`, `privacy/index.html` and `terms/index.html` are hand-written like `index.html`. They share the header, footer and stylesheets of the `/cook/` pages (the `legal` rules at the end of `cook.css`), and `build-cook.mjs` lists them in `sitemap.xml` through its `PAGES` constant. The privacy and terms pages carry the policy and terms published for the app word for word; when either changes, update the page, its `Last updated` line and the `dateModified` in its JSON-LD.

## Featured In

`/featured-in/` lists live directory pages for Wiskr. The listings live in `content/featured-in.json`. Edit that file, then run `node build-featured-in.mjs` to rewrite `featured-in/index.html`. Keep the original directory URLs. Use `originalListingName` to retain a previous app name without displaying it on the card and `listingName` for a public listing label. Set `visible` to false to hide an entry. Only `status: "live"` entries with `section: "featured"` belong in the featured groups. Directories that still need a link back use `section: "partners"`. Scheduled launches, pending submissions, and our own profiles stay in the file with `visible` set to false. After editing `featured-in.css`, run `./minify.sh`. `build-cook.mjs` keeps `/featured-in/` in `sitemap.xml`.

## Preview and publish

Run `node build-pages.mjs` followed by `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist` from the repository root and open [the local preview](http://127.0.0.1:8000/). Check the layout on mobile and desktop. Try swiping a photo, choosing a recipe with the arrow buttons, viewing the ingredients, and closing the dialog with Escape.

### Cloudflare Pages migration

**Status: complete on 24 December 2026.** Cloudflare Pages publishes `main` to `https://wiskrchef.com`, so every push to `main` deploys. Each `misocooks.org` URL answers with one 301 to the same path and query on the new domain. GitHub Pages keeps a rollback copy from the `rollback/misocooks-459ff7a` branch, so leave that branch, `CNAME` and the old domain's DNS in place. The rest of this section records how the move was done. Do not repeat it.

| Setting in the staged Cloudflare Pages project | Value after deployment approval |
| --- | --- |
| Project | `wiskrchef` |
| Framework preset | None |
| Root directory | Repository root (leave blank) |
| Build command | `node build-pages.mjs` |
| Build output directory | `dist` |
| Dependencies and secrets | None. Set `NODE_VERSION=22` and `SKIP_DEPENDENCY_INSTALL=1` for both build environments. |
| Branch during verification | Keep production builds off. Allow previews only from `codex/wiskrchef-domain` after approval. |

The build regenerates the pages and validates their metadata. It recreates `dist/` from a list of public files, including the checked-in minified bundles, images, fonts, licenses, root IndexNow verification file, 404 page and Pages header rules. Keep the output directory disposable. Never publish the repository root on Cloudflare. The GitHub Pages `CNAME`, dotfiles, source files, workflows, analytics snapshot, content JSON and documentation stay outside the artifact. The public Git repository remains independently readable. Keep credentials out of it.

`site.mjs` supplies the origin for both generators, Signals and IndexNow, and the `ORG` record that describes the app in structured data. `check-site.mjs` fails if the homepage's copy differs. Keep the handwritten pages, `content/featured-in.json`, `robots.txt`, `llms.txt` and share image aligned. The new host uses the same route tree, campaign parameters, app links and store IDs. Keep the historical `utm_source=misocooks`, third-party directory slugs and social handles.

#### Local release checks

```sh
node build-cook.mjs --check
node build-featured-in.mjs --check
node build-pages.mjs
node test-indexnow.mjs
node indexnow.mjs --sitemap --dry-run
git diff --check
```

With an existing Wrangler installation, run `wrangler pages dev dist --ip 127.0.0.1 --port 18175`, then `node test-pages.mjs` in another terminal. All requests in the test stay on loopback. The original sitemap paths should return 200 directly. Keep the top-level `404.html` to prevent the homepage from serving as a successful response for missing routes.

#### Alias handling on Pages

The build generates exact [200 rewrites](https://developers.cloudflare.com/pages/configuration/redirects/) in `dist/_redirects` for each sitemap page's explicit `index.html` and each non-root slashless spelling. The host redirect can preserve the original path and query in one hop. The browser keeps that URL while Pages serves the matching canonical HTML. Unknown paths have no rewrite. Avoid catch-all rewrites and keep internal links, sitemap entries and canonicals on the trailing-slash URLs.

On the apex, each alias serves the same HTML with one absolute canonical pointing to the trailing-slash page. Keep aliases crawlable and out of the sitemap. [Google recommends canonical links](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) for same-site duplicates. Google may still select another URL. Redirecting directly to the slash URL would change the required first-hop path. Keep the separate noindex and CSP rules for Pages hosts. Check both headers and canonicals at the edge before switching traffic.

#### Parallel verification and cutover

1. Before any deployment, check the project's actual Pages hostname, Git branch controls and build settings. Keep production builds disabled while staging. After approval, publish only the candidate as a preview. Enable Pages **Settings → General → Enable access policy** for previews and restrict access to reviewers. Confirm anonymous requests cannot read the preview. Access limits sharing and automated testing. It does not secure the bare project hostname or make a public repository private.
2. Keep `_headers` in every build. Its HTTPS rules match both `<project>.pages.dev` and `<version>.<project>.pages.dev`, covering hash and branch aliases. They set `X-Robots-Tag: noindex` and prevent the page from loading external analytics scripts. They do not match the custom apex. Inspect the actual responses after deployment, including authenticated previews. Avoid a global noindex, global robots block or shared meta tag. Crawlers must be able to read noindex on public pages. A noindex header does not restrict access. If Pages Functions are introduced later, handle their headers separately.
3. After the gated preview passes and a parallel deployment is approved, promote the tested revision to the new project’s production deployment without changing GitHub main. Verify the bare project URL sends noindex. With separate approval for domain changes, associate the new apex through Pages custom domains, validate DNS and HTTPS, and route new www to the apex. Leave the old site online. Verify the new apex serves all sitemap paths directly, with matching canonical and social URLs, no preview restrictions, a crawlable robots file and working verification key. Check real 404s and absence of source/config files. Keep HTML transformations limited to the email markup verified by the IndexNow check. Reconcile any new production posts or photos and repeat QA before switching.
4. After the custom apex passes, add a **301 Bulk Redirect** from the exact project hostname (expected `wiskrchef.pages.dev`, confirm first) to `https://wiskrchef.com`. Enable subpath matching, preserve path suffix and preserve query string. Leave **Include subdomains off** to keep protected previews usable. Retain the Pages-only noindex rules as fallback. A redirect consolidates links but removes direct browsing on the bare project URL and can be cached. Test for loops and confirm the apex stays indexable. Keep distinct preview URLs private, or turn off previews if unused.
5. At approved cutover, isolate the GitHub Pages publishing source on a saved old revision before merging. Retain a working old origin for rollback. Make Cloudflare follow the reviewed production branch. Route both old-domain hosts in one permanent hop to the new apex, preserving path and raw query. Test HTTP and HTTPS, query repeats, escaped characters, blank values and anchors. On failure, disable affected redirects, restore the previous build and keep submissions off. Cached permanent redirects may outlast a rollback.
6. Only after public verification, submit the new sitemap and Change of Address in Search Console. Enable the two workflow variables independently. Verify reader access to `sc-domain:wiskrchef.com` before enabling Signals. Keep GA4 property `569845718` and measurement ID `G-J2WYK3QXDJ`. Reports filter by hostname. Ignore old-origin data when planning posts. Monitor both domains for crawl errors, traffic and conversion changes. Retain old-host HTTPS and redirects for at least a year.

References include [Pages builds](https://developers.cloudflare.com/pages/configuration/build-configuration/), [build environment](https://developers.cloudflare.com/pages/configuration/build-image/), [branch controls](https://developers.cloudflare.com/pages/configuration/branch-build-controls/), [routing](https://developers.cloudflare.com/pages/configuration/serving-pages/), [headers](https://developers.cloudflare.com/pages/configuration/headers/), [preview access](https://developers.cloudflare.com/pages/configuration/preview-deployments/), [custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/), [Bulk Redirects](https://developers.cloudflare.com/pages/how-to/redirect-to-custom-domain/), [Google noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing) and [site moves](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes).

## Assets

The character and dish photographs are from Wiskr. Store badges come from Apple and Google. The page uses locally served [Nunito](assets/nunito-LICENSE.txt). The original share image uses [Fredoka](assets/fredoka-LICENSE.txt). Both fonts use the SIL Open Font License. The cuisine flags come from [flag-icons](assets/flags/LICENSE.txt) under the MIT license.

## IndexNow

The workflow runs on page changes and manual dispatches on `main` only when the repository variable `INDEXNOW_LIVE_HOST` equals `wiskrchef.com`. Leave it unset until cutover is verified. Then dispatch once with an empty URL list for the whole sitemap. Subsequent pushes send changed pages. The public root `<key>.txt` must match the key, live pages must serve the checked HTML without redirects or noindex headers, and removed pages must return 404 or 410. A timeout cancels the batch. The CLI defaults to offline output without the matching environment variable. `--dry-run` always stays offline.

IndexNow accepts only canonical page URLs. On Support, Privacy and Terms it also accepts the observed [Cloudflare email protection](https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/) markup when both email values match the checked-in address, the expected decoder script is in place and the entire resulting HTML matches. A different transformation still stops submission. Review any future markup change against the served page before updating the check.

## Photos

Each cooking page can carry photos under `assets/cook/<slug>/`: `hero.jpg` is the ingredient (1024 square) and `1.jpg`, `2.jpg` ... are the finished dishes, one per idea in order (900 square). `build-cook.mjs` finds them by convention and uses the hero as the page image, `og:image` and the Article image, and each dish photo as its idea's Recipe image; a missing file falls back to `assets/share.jpg`, and the validator only warns. The optional `heroAlt` field in the post JSON is the hero's alt text. A separate agent adds the photos after each daily post is published; the first batches were generated in the Figma file "Miso cook images" in the site's house style (speckled off-white stoneware on a warm cream linen background, slightly elevated three-quarter angle, soft daylight from the upper left, no props or text) and encoded with `sips` as JPEG, hero at quality 64 and dishes at 62.
