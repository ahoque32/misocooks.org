# AI-answer visibility audit

AI answers start naming a product once they can find it, on its own pages or
on the sources they usually cite. This audit measures that the same way every
time, so two runs can be compared. The method is the one in the Miso SEO plan
(AI-search section) and in the Oversight repository's audit, which came from a
friend's launch playbook: a fixed question list, fixed engines and settings, a
CSV log, read as totals.

## Brand since 2026-12-24

The app is Wiskr: Cooking with Miso (Wiskr for short, paid plan Wiskr Plus) at
wiskrchef.com. It was called Mise, at misocooks.org, which now redirects.
From the next run on:

- `named_us` is yes for Wiskr or for Mise when it is clearly our app. Note
  which name the answer used in `settings`.
- `cited_our_page` counts either domain. Write the domain with the path.
- An answer that mixes us up with Wiskr: Home Chef (wiskr.app, another
  developer) goes in `errors_vs_fact_sheet`.
- Compare non-brand totals (questions 1 to 18) with the first run. Score the
  old brand pair (19, 20) and the new set (21 to 23) separately.

The 2026-12-15 run and the notes about it below keep the old name.

## Method

- **The questions are fixed:** the 23 in `questions.md`, 18 non-brand (6
  category, 4 competitor, 8 ingredient) and 5 brand, scored apart. Change the
  list only by adding at the end, with the date.
- **The engines and settings are fixed:** ChatGPT (temporary chat, web search
  on), Claude (incognito chat, web search on), Gemini, Google AI Mode,
  Perplexity and Microsoft Copilot. Four need accounts; use the same one each
  time and record the settings in the `settings` column. Ask each question
  once per engine, in a fresh chat, pasted exactly.
- **The scoring is fixed:** one row per question per engine in `log.csv`.
  `named_us` yes or no; `cited_our_page` the path, or no;
  `other_domains_cited` and `competitors_named` separated by semicolons;
  `errors_vs_fact_sheet` what the answer got wrong about Mise, checked against
  the product facts in the plan (App Store listing: "Mise: AI Cooking", free,
  Mise Plus at $4.99 and $29.99, Digital Dojo LLC, marketing site
  misocooks.org), blank if nothing; `searched_web` yes, no or unknown.
- **Read it as a sample.** One answer per engine per question varies from run
  to run. Compare the totals (non-brand answers naming us, out of the number
  asked) and the list of domains cited, not single rows.
- **Cadence:** every two weeks, same weekday, about two hours (ChatGPT on a
  slow model takes most of it). If a run slips, make it a scheduled task
  rather than promising to catch up.

## What to do with the result

- The `other_domains_cited` column is the off-page list: the "best app to cook
  with what you have" comparison pages, app directories and Reddit threads the
  engines already trust. Ask to be included there before anywhere else, with
  the fact sheet attached, and track each attempt in a listings file.
- **The name collision is the brand problem.** Four other products are called
  Mise (getmise.org, mise.cooking, themiseapp.com, usemise.app, plus
  recipemise.com). On the pricing question every engine but ChatGPT priced
  getmise.org's "Mise Plus" at $9.99 a month. The fix is on our side: one
  entity everywhere (Organization schema with legalName Digital Dojo LLC and
  sameAs to both store listings, misocooks.org as the marketing URL in both
  listings, an About page naming the maker, a pricing line on the homepage
  and in the FAQ), so "Mise" plus "Miso the chef cat" resolves to us.
- A brand answer that says the app does not exist (Google AI Mode, Q19) means
  the engine found no page it trusted. More readable, quotable pages on
  misocooks.org, indexed in Google and Bing, are the fix.
- misocooks.org was cited 0 times in 100 answers; the engines that did find
  Mise quoted the App Store, Google Play and the privacy policy on
  renderwiseai.com. Until the site has indexed pages the stores are our
  listing of record, so keep their descriptions aligned with the fact sheet.

## Runs

| Date | Questions × engines | Non-brand answers naming us | Brand answers | Notes |
| --- | --- | --- | --- | --- |
| 2026-12-15 | 20 x 5 (Perplexity, Google AI Mode, ChatGPT, Copilot, Gemini) | 0 of 90 | 4 of 10 named Mise (Perplexity Q19, Gemini Q19, ChatGPT Q19 and Q20); 0 of 10 cited misocooks.org. ChatGPT got both answers right, Q20 with the $4.99 and $29.99 prices from the App Store; Gemini and ChatGPT named Digital Dojo LLC / RenderWise as the developer. Perplexity Q19 described Mise from the Google Play listing without price or developer. Google AI Mode Q19 said no verified AI cooking app named Mise with a chef cat named Miso exists. Copilot Q19 described a different Android app named Mise. On Q20 Perplexity, Google AI Mode, Copilot and Gemini all priced getmise.org's Mise Plus ($9.99/mo, $79.99/yr). | Not run: Claude (claude.ai is blocked for Claude in Chrome, and the built-in browser attempt was refused by the session's permission check). All five run in the owner's Chrome profile, signed in. Perplexity: free plan, default search. Google AI Mode: signed in, udm=50 URL, no traffic check. ChatGPT: Pro, temporary chat, web search on, model 6 Pro (the account default; 2 to 5.5 minutes an answer). Copilot: Auto mode; clarifying-question wizard skipped where it appeared; ingredient questions 11, 12 and 14 to 18 answered without web sources. Gemini: work account, Neon mode, chats saved (no temporary chat); ingredient questions 11 to 18 answered from the model with YouTube video chips only; Q5 and Q10 showed no sources; Q6, Q8, Q14 and Q17 needed a resend or a two-minute wait. SuperCook was named in 35 of 100 answers, DishGen in 25, ChefGPT, Samsung Food and MyFridgeFood in 16 each. |

## Domains cited most

Domains by the number of answers citing them, across every engine and
question of the latest run (2026-12-15: five engines, 100 answers).
App-store and competitor domains are kept for completeness; the off-page
targets are the editorial, review and directory pages. Gemini, Perplexity and
Copilot sources were partly recorded from citation-chip names, so a few are
publisher names rather than domains.

1. play.google.com - 21 (all five engines)
2. apps.apple.com - 21 (four engines; not Copilot)
3. youtube.com - 15 (Gemini and Google AI Mode video chips on ingredient questions)
4. reddit.com - 14 (Perplexity, Google AI Mode, Gemini)
5. samsungfood.com - 13 (ChatGPT, Copilot, Google AI Mode; its "best apps" pages and Food+ pricing)
6. Pantry Pic (pantrypic) - 10 (four engines; its "best apps to cook with what you have" posts)
7. escoffieronline.com - 7 (three engines; "best cooking apps" article)
8. bbcgoodfood.com - 7 (ChatGPT, Google AI Mode; ingredient recipes)
9. budgetbytes.com - 7 (ChatGPT only; ingredient recipes)
10. Tied at 6 each: seriouseats.com, allrecipes.com, pann-app.com (its SuperCook comparison posts), google.com (Copilot's own search)

Just below: supercook.com, pntrypal, delish.com and innerbuddies (5);
getmise.org, mise.cooking, wellstockd, foodnetwork.com, myfridgefood.com,
chefgpt.xyz, souschef.app, reciply.us, pantryai.io, dishgen.com, ask.usda.gov,
and Google AI Mode's sponsored Pinterest and Kroger chips (4).

Off-page targets from this list, in order: Pantry Pic, pann-app.com,
escoffieronline.com, innerbuddies, wellstockd, pntrypal, souschef.app,
reciply.us and pantryai.io (each runs a "best apps to cook with what you have"
or "SuperCook alternatives" page that four or more answers quoted), then the
r/Cooking and r/EatCheapAndHealthy threads Perplexity and Google AI Mode cite.
