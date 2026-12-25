# Daily post playbook for wiskrchef.com

This is the procedure for publishing one cooking-idea page a day under
`/cook/`. A cloud scheduled task follows it every morning. A person can
follow it by hand too.

The site moved from misocooks.org to wiskrchef.com on 24 December 2026
and the move is complete. Publish normally: Cloudflare Pages deploys every
push to `main`. Never repeat a migration step.

## Brand

- App: **Wiskr: Cooking with Miso**. Short name: Wiskr. Paid plan: Wiskr Plus. Free covers a cook's first five new recipes, and their saved recipes stay free to use. After that, new recipes need Plus. Never write that recipes are free without that limit.
- Miso is the AI chef cat in the app. Website: https://wiskrchef.com.
  Maker: Digital Dojo LLC.
- App Store: https://apps.apple.com/us/app/id6843461683
- Google Play: https://play.google.com/store/apps/details?id=com.renderwise.mise
- Never use the old names (Mise, Miso Cooks, misocooks.org) in a post,
  title, description or keyword.
- Some identifiers keep an old name on purpose, so analytics stay
  comparable and links keep working: the repository name,
  `utm_source=misocooks`, the `start_mise` event, `mise.renderwiseai.com`
  links, the Google Play ID and the social handles. Do not "fix" them.
- **Wiskr: Home Chef** (wiskr.app) is another developer's app. Never link
  to it, borrow its wording or describe its features as ours. In a
  listing, bio or byline, use our full name first so readers can tell the
  two apart.
- Posts target cooking searches. The homepage and app pages carry the
  brand and "AI recipe app" searches, so keep those out of the post queue.

## What a post is

A post answers one search like "what to cook with ground beef" with a
short intro and 5 to 7 dinner ideas. Every idea is a real mini recipe:
a name, a one-paragraph summary, minutes, servings, a full ingredient
list and numbered steps a home cook can follow. Posts end with Miso's
tips, a call to action for Wiskr, a short FAQ and links to related posts.

Posts are JSON files in `content/posts/<slug>.json`. `build-cook.mjs`
turns them into HTML, so never hand-edit anything under `cook/`.

## Voice

Miso is the chef cat in Wiskr: warm, direct, practical, a little playful,
never cutesy. Write like a good friend who cooks. Short sentences.
Specific amounts, times and temperatures. No filler phrases ("in
today's fast-paced world"), no exclamation marks in body text, no
claims about health benefits or nutrition numbers. Mention Wiskr once in
the intro or tips at most; the CTA block does the selling.

## Step by step

1. Read `content/signals.json` if it exists. The GitHub Actions
   workflow in `.github/workflows/signals.yml` writes it every day at
   09:30 UTC with the last 28 days of search and traffic numbers (see
   "Signals from Search Console and Analytics" below). Use it only when
   its `origin` is `https://wiskrchef.com` and `generatedAt` is today
   or yesterday in UTC. Otherwise, or when
   the file is missing, say "signals stale" or "signals missing" in
   your report and carry on without it. Do not run `signals.mjs`.
2. Read `content/queue.json`. Take the first item whose `status` is
   `todo`, unless a snapshot that passed step 1 has a `queueHints` entry with 20 or
   more impressions: then take the `todo` item with the most
   impressions. Its `keyword` is the primary keyword; `also` holds
   secondary phrasings to use naturally once or twice each.
3. Check `content/posts/` so you do not duplicate an existing topic.
4. Write `content/posts/<slug>.json`, where `slug` is the keyword with
   hyphens (for "what to cook with ground beef" use
   `what-to-cook-with-ground-beef`). Fields:

   ```json
   {
     "slug": "what-to-cook-with-ground-beef",
     "keyword": "what to cook with ground beef",
     "keywords": ["what can i make with ground beef"],
     "title": "What to Cook With Ground Beef: 7 Easy Dinners (25 to 65 chars)",
     "description": "70 to 160 characters, contains the keyword, reads like a search snippet.",
     "date": "YYYY-MM-DD (today, UTC)",
     "intro": ["1 to 3 paragraphs, 40 to 700 chars each. Use the keyword in the first one."],
     "ideas": [
       {
         "name": "Dish name",
         "summary": "40 to 500 chars on why it works and what makes it good.",
         "minutes": 20,
         "serves": 2,
         "ingredients": ["3 to 14 lines with amounts"],
         "steps": ["2 to 8 steps, 20 to 450 chars each, in cooking order"]
       }
     ],
     "tips": ["0 to 8 practical tips, 20 to 400 chars each"],
     "faq": [{ "q": "A question people search", "a": "40 to 700 chars" }],
     "related": ["slugs of 2 or 3 existing posts"]
   }
   ```

   Rules the build enforces: the title must contain the keyword
   (case-insensitive) and run 25 to 65 characters so it fits a search
   result; 4 to 8 ideas; 2 to 6 FAQ entries; at least 500 words, with
   900 to 1700 as the target (ingredient lines count).

   Rules the build cannot check, so you must: every recipe has to be
   cookable as written (amounts add up, steps match the ingredients,
   times are honest). Vary the ideas (different cuisines, methods and
   effort levels). Make the FAQ answer real questions, not restate the
   intro. Pick `related` from posts that actually exist.
5. Run `node build-cook.mjs --check`. Fix every error. Treat warnings
   as things to fix unless there is a reason not to. A `note:` line is
   not a warning: the "no photos yet" note is expected (see Photos).
6. Run `node build-cook.mjs`. It writes `cook/<slug>/index.html`,
   rebuilds `cook/index.html`, the recipe finder in
   `ai-recipe-generator/index.html`, `sitemap.xml`, the ideas list in
   `llms.txt` and the "Tonight's ideas" list on the homepage
   (`index.html`, between the `ideas:start` and `ideas:end` markers).
7. Run `node check-site.mjs` and fix any metadata or path errors before
   publication. Open `cook/<slug>/index.html` and read it once as a visitor would.
   Check the title, that each idea has ingredients and steps, and that
   the related links point at pages that exist.
8. In `content/queue.json`, set the item's `status` to `done` and add
   `slug` and `date`.
9. Commit only your files: the new post JSON, `content/queue.json`, the
   generated `cook/` pages, `ai-recipe-generator/index.html`,
   `sitemap.xml`, `llms.txt` and the
   `index.html` the build rewrote. Message:
   `Publish: <post title>`. Push to `main`. If the push is rejected
   because main moved, run `git pull --rebase origin main` and push
   again. If it still fails, push the commit to a branch named
   `cook/<slug>` instead and say so in your final report.

## Keeping the queue full

When fewer than 7 items are `todo`, add 10 more before you finish.
Start with `newQueryIdeas` only if the snapshot passed step 1:
each query with 10 or more impressions becomes an item with
`"source": "gsc"` and its `impressions`, because Google already shows
the site for it. Then prefer searches of the form "what to cook with
<ingredient>", "what can i make with <ingredient>" and "easy <x>
recipes with few ingredients". If a Semrush tool is available, use its
`phrase_fullsearch` report (database `us`, sorted by volume, columns
keyword, volume, keyword_difficulty) and record the numbers. If it is
not, add the keywords with `"volume": null, "kd": null` and a
`"source": "unverified"` field so nobody mistakes a guess for data.
Skip anything about word games, cooking oil, products or brands.

## Signals from Search Console and Analytics

`signals.mjs` reads Search Console (sc-domain:wiskrchef.com) and GA4
(property 569845718, filtered to wiskrchef.com) as the `miso-analytics-reader` Google service
account and writes `content/signals.json`. The GitHub Actions workflow
`.github/workflows/signals.yml` runs it every day at 09:30 UTC, before
this task, and commits the file. The key is the repository's Actions
secret `GOOGLE_SERVICE_ACCOUNT_KEY` and exists nowhere else: this task
has no Google credentials and only reads the committed file. For a run
on a laptop the script also accepts `GOOGLE_APPLICATION_CREDENTIALS` (a
path to a key file) or `GOOGLE_ACCESS_TOKEN`; with no credentials it
prints `skipped` and exits 0.

What the file holds and how to use it:

- `posts[]`: per published post, clicks, impressions, CTR and position
  from Search Console (its window ends 2 days ago because the data
  lags), GA4 sessions and users, whether Google has indexed the URL,
  and an `attention` list. Do not edit a post because of it; put every
  `attention` item in your report for a person to act on.
- `queueHints[]`: `todo` items that already get impressions for
  queries no post serves. 20 or more impressions moves that item to
  the front (step 2).
- `newQueryIdeas[]`: queries Google already shows the site for that no
  post or queue item covers. Use them first when refilling the queue.
- `searchConsole.sitemap`: submitted versus indexed URLs. If a post is
  older than 7 days and still not indexed, say so in the report.
- `migration`: daily clicks and impressions for misocooks.org and
  wiskrchef.com side by side. The old domain should fall as the new one
  rises, over several weeks. Report both totals. It is background only:
  never pick a topic from it.
- `notes[]`: anything that failed. Report it; do not retry in a loop.

"Not indexed" counts days from the later of the post's date and the move,
so older posts are not flagged for time spent on the old domain.

End your run report with one line from the file: Search Console clicks
and impressions, GA4 sessions, the indexed count, and the `attention`
items. If the file is missing or stale, say that instead.

## Live check

The IndexNow workflow in GitHub Actions opens every page a push changed and
fails unless it is live with the right canonical link. The cloud task's own
network may refuse wiskrchef.com. If it does, make one request only, do not
look for another route, and report "live check left to the IndexNow
workflow". That is not a failed publish.

## Semrush

The Semrush project for wiskrchef.com is 32491393. Its Position Tracking
campaign is `32491393_6043016` (Google, United States, desktop). Project
32371677 keeps the history of misocooks.org: never add to it. Never create
another project or campaign.

- Once the new post is pushed to main, add its `keyword` to the campaign with
  the tag `post`, using the `add_position_tracking_keywords` action. One keyword
  per run; it costs 100 API units.
- On Mondays, add two lines to the report. From the `info` report for the
  project: errors, warnings, notices, pages crawled and the date of the
  last audit (Semrush runs the audit itself every Monday). From
  `tracking_overview_organic` for the campaign, with the URL
  `*.wiskrchef.com/*`: how many keywords rank in the top 10 and top 100.
- Never run the Site Audit reports `snapshot` or `history`. They cost
  10,000 units each.
- If Semrush is missing or refuses a call, say so in the report and carry
  on. A post never waits for Semrush.

## Photos

Each post can have photos at `assets/cook/<slug>/`: `hero.jpg` (the ingredient, 1024 square) and `1.jpg`, `2.jpg` ... (one finished dish per idea, 900 square, numbered in the order of `ideas`). The build finds them by convention: the hero becomes the page image, the `og:image` and the Article image, each dish photo becomes its idea's Recipe image, and a missing file falls back to `assets/share.jpg`. The optional `heroAlt` field in the post JSON is the hero's alt text.

This task does not make photos. A separate agent adds them after each post is published, usually within the hour, in the house style (speckled off-white stoneware on a plain warm cream linen background, slightly elevated three-quarter angle, soft daylight from the upper left, no props, no text, no hands). So: publish without photos. `node build-cook.mjs --check` prints a `note:` line saying the post has no photos yet; that note is expected and is not a warning to fix. Never create, copy, move or edit anything under `assets/cook/`, and never add `heroAlt` yourself.

## Never

- Never hand-edit `index.html`, `style.css`, `landing.js`,
  `preview.js`, `build-cook.mjs` or another post. The only change to
  `index.html` is the ideas list the build writes for you. If the build
  script is broken, stop and report instead of patching it.
- Never publish more than one post per run.
- Never invent statistics, studies or quotes.
- Never leave the working tree with a half-written post.
- Never commit a Google key. Never edit or regenerate
  `content/signals.json`; the workflow owns it.
- Never rewrite a published post because of signals; report instead.
