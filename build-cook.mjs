#!/usr/bin/env node
// Renders the cooking-idea pages under /cook/ from content/posts/*.json,
// then rewrites cook/index.html, ai-recipe-generator/index.html, sitemap.xml (which also lists the hand-written
// support and privacy pages), the ideas list in llms.txt and the Tonight's
// ideas list in index.html.
//   node build-cook.mjs          build everything
//   node build-cook.mjs --check  validate the post files and stop
// No dependencies. See content/PLAYBOOK.md for the post format.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ORG, ORIGIN as SITE } from "./site.mjs";
import { PATH as AI_PAGE, UPDATED as AI_UPDATED, render as renderAiPage } from "./ai-page.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const IMAGE = `${SITE}/assets/share.jpg?v=2`;
// Photos are found by convention, so the daily task needs no image fields:
// assets/cook/<slug>/hero.jpg is the ingredient, <n>.jpg is idea n. Both are
// square JPEGs (hero 1024px, ideas 900px). A missing file falls back to the share image.
const photo = (slug, name) => existsSync(join(root, "assets", "cook", slug, `${name}.jpg`)) ? `/assets/cook/${slug}/${name}.jpg` : null;
// Hand-written pages outside /cook/ that the sitemap lists after the homepage.
const PAGES = ["/support/", "/privacy/", "/terms/", "/featured-in/"];
// Every link into the web app and the stores carries UTM parameters so GA4 can tell these pages apart.
const utm = (campaign, medium) => `utm_source=misocooks&amp;utm_medium=${medium}&amp;utm_campaign=${campaign}`;
const links = (campaign, medium = "cook") => ({
  app: `https://mise.renderwiseai.com/first?start=1&amp;${utm(campaign, medium)}`,
  plus: `https://mise.renderwiseai.com/plus?${utm(campaign, medium)}`,
  ios: `https://apps.apple.com/app/id6843461683?${utm(campaign, medium)}`,
  android: `https://play.google.com/store/apps/details?id=com.renderwise.mise&amp;${utm(campaign, medium)}`,
});
const postsDir = join(root, "content", "posts");
const checkOnly = process.argv.includes("--check");

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const words = s => String(s).trim().split(/\s+/).filter(Boolean).length;
const prettyDate = d => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
const has = (text, kw) => text.toLowerCase().includes(kw.toLowerCase());

// ---------- validation ----------
function validate(post, file) {
  const errors = [], warnings = [], notes = [];
  const need = (cond, msg) => { if (!cond) errors.push(msg); };
  const warn = (cond, msg) => { if (!cond) warnings.push(msg); };
  const str = (v, min, max) => typeof v === "string" && v.trim().length >= min && v.trim().length <= max;

  need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(post.slug || ""), "slug must be lowercase words joined by hyphens");
  need(file === `${post.slug}.json`, `file name must be ${post.slug}.json`);
  need(str(post.keyword, 5, 80), "keyword is required (5-80 chars)");
  need(str(post.title, 25, 65), "title must be 25-65 chars");
  need(str(post.description, 70, 160), "description must be 70-160 chars");
  need(/^\d{4}-\d{2}-\d{2}$/.test(post.date || ""), "date must be YYYY-MM-DD");
  need(post.updated === undefined || (/^\d{4}-\d{2}-\d{2}$/.test(post.updated) && post.updated >= post.date), "updated must be YYYY-MM-DD, on or after date");
  need(Array.isArray(post.intro) && post.intro.length >= 1 && post.intro.length <= 4, "intro must hold 1-4 paragraphs");
  (post.intro || []).forEach((p, i) => need(str(p, 40, 700), `intro paragraph ${i + 1} must be 40-700 chars`));
  need(Array.isArray(post.ideas) && post.ideas.length >= 4 && post.ideas.length <= 8, "ideas must hold 4-8 items");
  const names = new Set();
  (post.ideas || []).forEach((idea, i) => {
    const tag = `idea ${i + 1}`;
    need(str(idea.name, 3, 80), `${tag}: name must be 3-80 chars`);
    need(!names.has(idea.name), `${tag}: duplicate name`); names.add(idea.name);
    need(str(idea.summary, 40, 500), `${tag}: summary must be 40-500 chars`);
    need(Number.isInteger(idea.minutes) && idea.minutes >= 5 && idea.minutes <= 120, `${tag}: minutes must be an integer 5-120`);
    need(idea.serves === undefined || (Number.isInteger(idea.serves) && idea.serves >= 1 && idea.serves <= 8), `${tag}: serves must be 1-8`);
    need(Array.isArray(idea.ingredients) && idea.ingredients.length >= 3 && idea.ingredients.length <= 14, `${tag}: 3-14 ingredients`);
    (idea.ingredients || []).forEach((s, j) => need(str(s, 3, 160), `${tag}: ingredient ${j + 1} must be 3-160 chars`));
    need(Array.isArray(idea.steps) && idea.steps.length >= 2 && idea.steps.length <= 8, `${tag}: 2-8 steps`);
    (idea.steps || []).forEach((s, j) => need(str(s, 20, 450), `${tag}: step ${j + 1} must be 20-450 chars`));
  });
  need(post.tips === undefined || (Array.isArray(post.tips) && post.tips.length <= 8), "tips must be a list of up to 8 strings");
  (post.tips || []).forEach((t, i) => need(str(t, 20, 400), `tip ${i + 1} must be 20-400 chars`));
  need(Array.isArray(post.faq) && post.faq.length >= 2 && post.faq.length <= 6, "faq must hold 2-6 questions");
  (post.faq || []).forEach((f, i) => { need(str(f.q, 10, 160), `faq ${i + 1}: q must be 10-160 chars`); need(str(f.a, 40, 700), `faq ${i + 1}: a must be 40-700 chars`); });
  need(post.related === undefined || (Array.isArray(post.related) && post.related.every(s => typeof s === "string")), "related must be a list of slugs");
  need(post.keywords === undefined || (Array.isArray(post.keywords) && post.keywords.every(s => typeof s === "string")), "keywords must be a list of strings");
  need(post.heroAlt === undefined || str(post.heroAlt, 10, 160), "heroAlt must be 10-160 chars when present");
  if (!existsSync(join(root, "assets", "cook", post.slug || "", "hero.jpg"))) notes.push(`no photos yet at assets/cook/${post.slug}/; a separate agent adds them after publication, so publish without them (the page uses the share image until then)`);

  if (post.keyword) {
    need(has(post.title || "", post.keyword), "title must contain the keyword");
    warn(has(post.description || "", post.keyword) || has((post.intro || []).join(" "), post.keyword), "keyword does not appear in the description or intro");
  }
  const total = words([...(post.intro || []), ...(post.ideas || []).flatMap(i => [i.summary, ...(i.ingredients || []), ...(i.steps || [])]), ...(post.tips || []), ...(post.faq || []).flatMap(f => [f.q, f.a])].join(" "));
  need(total >= 500, `post has ${total} words; at least 500 are required`);
  warn(total >= 900, `post has ${total} words; 900-1700 is the target`);
  warn(total <= 1800, `post has ${total} words; over 1800 reads as padding`);
  return { errors, warnings, notes, total };
}

// ---------- load ----------
const files = readdirSync(postsDir).filter(f => f.endsWith(".json")).sort();
const posts = [];
let failed = false;
for (const file of files) {
  let post;
  try { post = JSON.parse(readFileSync(join(postsDir, file), "utf8")); }
  catch (e) { console.error(`${file}: invalid JSON (${e.message})`); failed = true; continue; }
  const { errors, warnings, notes, total } = validate(post, file);
  notes.forEach(n => console.log(`${file}: note: ${n}`));
  warnings.forEach(w => console.warn(`${file}: warning: ${w}`));
  errors.forEach(e => console.error(`${file}: error: ${e}`));
  if (errors.length) failed = true; else { post.wordCount = total; posts.push(post); console.log(`${file}: ${total} words`); }
}
if (failed) { console.error("Fix the errors above."); process.exit(1); }
posts.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));
const bySlug = new Map(posts.map(p => [p.slug, p]));
console.log(`${posts.length} post(s) valid.`);
if (checkOnly) process.exit(0);

// ---------- shared markup ----------
const ga = `  <script async src="https://www.googletagmanager.com/gtag/js?id=G-J2WYK3QXDJ"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-J2WYK3QXDJ');</script>`;
// Reports clicks into Wiskr and the app stores as GA4 events, as landing.js does on the homepage.
const track = `<script>document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||typeof gtag!=='function')return;const page_path=location.pathname;if(a.hostname==='mise.renderwiseai.com')gtag('event','start_mise',{link_url:a.href,page_path});else if(a.hostname==='apps.apple.com')gtag('event','store_click',{store:'app_store',page_path});else if(a.hostname==='play.google.com')gtag('event','store_click',{store:'google_play',page_path})});</script>`;
const icons = `<svg width="0" height="0" hidden xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <symbol id="clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 6.5V12l3.5 2"/></symbol>
    <symbol id="serves" viewBox="0 0 24 24"><path d="M4 15a8 8 0 0 1 16 0M2 16h20M5 20h14M12 7V4m-1.5 0h3"/></symbol>
  </svg>`;
const header = l => `<header>
    <div class="mise-width">
      <a href="/" class="brand-link" aria-label="Wiskr home"><span class="mise-wordmark" aria-hidden="true">
      <svg viewBox="0 0 58 58" aria-hidden="true">
        <g transform="rotate(-14 29 29)" fill="currentColor">
          <path d="M8 34 10 14 24 24Q29 22 34 24L48 14 50 34Q56 53 29 55T8 34" />
          <path d="M21 21V14C13 14 13 3 23 5Q29-3 35 5C45 3 45 14 37 14V21Z" />
          <path d="m8 37-6-1m6 6-6 2m48-7 6-1m-6 6 6 2" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" />
          <path d="M19 35v2m20-2v2m-14 6q2 3 4 0 2 3 4 0" fill="none" stroke="white" stroke-width="3.7" stroke-linecap="round"/>
        </g>
      </svg>
      Wiskr<span>.</span>
    </span></a>
      <a class="mise-cta compact" href="${l.app}">Get started</a>
    </div>
  </header>`;
const footer = l => `<footer>
    <div class="mise-width mise-links">
      <div><h3>Wiskr</h3><a href="${l.app}">Get started</a><a href="/#recipes">Recipes</a><a href="/cook/">Cooking ideas</a><a href="${AI_PAGE}">AI recipe generator</a><a href="${l.plus}">Wiskr Plus</a></div>
      <div><h3>Get the app</h3><a href="${l.ios}">iOS</a><a href="${l.android}">Android</a></div>
      <div><h3>Help &amp; support</h3><a href="/#faq">FAQ</a><a href="/support/">Support</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/featured-in/">Featured In</a><span class="footer-social"><a href="https://www.instagram.com/wiskrchef/" target="_blank" rel="noopener noreferrer" aria-label="Wiskr on Instagram">Instagram</a><a href="https://www.linkedin.com/company/wiskrchef/" target="_blank" rel="noopener noreferrer" aria-label="Wiskr on LinkedIn">LinkedIn</a><a href="https://x.com/wiskrchef" target="_blank" rel="noopener noreferrer" aria-label="Wiskr on X">X</a><a href="https://www.youtube.com/@wiskrchef" target="_blank" rel="noopener noreferrer" aria-label="Wiskr on YouTube">YouTube</a></span></div>
    </div>
    <div class="mise-width copyright">© ${new Date().getUTCFullYear()} Digital Dojo LLC</div>
  </footer>`;
const cta = l => `<section class="cook-cta">
      <h2>Cook it with Miso</h2>
      <p>Tell Miso what’s in your fridge and get a recipe built for you, one step at a time. Free to start, in your browser.</p>
      <a class="mise-cta" href="${l.app}">Get started</a>
      <p class="more"><a href="${AI_PAGE}">How the AI recipe generator works</a></p>
    </section>`;
const head = ({ title, description, url, type, jsonld, image = IMAGE, imageAlt = "Miso the chef cat beside a creamy tomato pasta recipe in Wiskr.", imageSize = [1200, 630] }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#ffffff">
  <title>${esc(title)} · Wiskr</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url}">
  <meta property="og:title" content="${esc(title)} · Wiskr: Cooking with Miso">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="${type}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:width" content="${imageSize[0]}">
  <meta property="og:image:height" content="${imageSize[1]}">
  <meta property="og:image:alt" content="${esc(imageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)} · Wiskr: Cooking with Miso">
  <meta name="twitter:image" content="${image}">
  <link rel="icon" href="/assets/miso.png">
  <link rel="apple-touch-icon" href="/assets/miso.png">
  <link rel="preload" href="/assets/nunito.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/style.min.css?v=5">
  <link rel="stylesheet" href="/cook.min.css?v=4">
  <script type="application/ld+json">${JSON.stringify(jsonld)}</script>
${ga}
</head>`;
const crumbs = items => ({ "@type": "BreadcrumbList", itemListElement: items.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) });
const ideaId = (idea, i) => `idea-${i + 1}-` + idea.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// ---------- post pages ----------
for (const post of posts) {
  const url = `${SITE}/cook/${post.slug}/`;
  const l = links(post.slug);
  const related = (post.related || []).map(s => bySlug.get(s)).filter(Boolean).filter(p => p.slug !== post.slug);
  const fallback = posts.filter(p => p.slug !== post.slug && !related.includes(p)).slice(0, 3 - related.length);
  const more = [...related, ...fallback];
  const hero = photo(post.slug, "hero");
  const heroUrl = hero ? SITE + hero : IMAGE;
  const dish = i => photo(post.slug, i + 1);
  const dishUrl = i => dish(i) ? SITE + dish(i) : heroUrl;
  const jsonld = { "@context": "https://schema.org", "@graph": [
    { "@type": "Article", "@id": `${url}#article`, headline: post.title, description: post.description, image: heroUrl,
      datePublished: post.date, dateModified: post.updated || post.date, inLanguage: "en", mainEntityOfPage: url,
      keywords: [post.keyword, ...(post.keywords || [])].join(", "),
      author: { "@type": "Organization", name: "Wiskr", url: `${SITE}/` }, publisher: ORG },
    crumbs([["Wiskr", `${SITE}/`], ["Cooking ideas", `${SITE}/cook/`], [post.title, url]]),
    { "@type": "ItemList", name: post.title, itemListElement: post.ideas.map((idea, i) => ({ "@type": "ListItem", position: i + 1, item: {
      "@type": "Recipe", name: idea.name, url: `${url}#${ideaId(idea, i)}`, description: idea.summary, image: dishUrl(i), author: { "@type": "Organization", name: "Wiskr", url: `${SITE}/` },
      datePublished: post.date, totalTime: `PT${idea.minutes}M`, recipeYield: `${idea.serves || 2} servings`, recipeCategory: "Dinner",
      recipeIngredient: idea.ingredients, recipeInstructions: idea.steps.map(text => ({ "@type": "HowToStep", text })) } })) },
    { "@type": "FAQPage", mainEntity: post.faq.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ] };
  const html = `${head({ title: post.title, description: post.description, url, type: "article", jsonld, image: heroUrl, imageAlt: hero ? post.heroAlt || post.keyword : undefined, imageSize: hero ? [1024, 1024] : [1200, 630] })}
<body class="mise-landing cook">
  ${icons}
  ${header(l)}
  <main class="mise-width cook-article">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Wiskr</a> › <a href="/cook/">Cooking ideas</a></nav>
    <h1>${esc(post.title)}</h1>
    <p class="byline">By Miso, the chef cat in Wiskr · <time datetime="${post.date}">${prettyDate(post.date)}</time>${post.updated ? ` · Updated <time datetime="${post.updated}">${prettyDate(post.updated)}</time>` : ""} · ${post.ideas.length} ideas</p>
${hero ? `    <img class="hero" src="${hero}" width="1024" height="1024" alt="${esc(post.heroAlt || post.keyword)}" fetchpriority="high" decoding="async">\n` : ""}${post.intro.map(p => `    <p>${esc(p)}</p>`).join("\n")}
    <nav class="picks" aria-label="Ideas on this page">
      <h2>On this page</h2>
      <ol>${post.ideas.map((idea, i) => `<li><a href="#${ideaId(idea, i)}">${esc(idea.name)}</a> · ${idea.minutes} min</li>`).join("")}</ol>
    </nav>
${post.ideas.map((idea, i) => `    <section class="idea" id="${ideaId(idea, i)}">
      <h2>${i + 1}. ${esc(idea.name)}</h2>
${dish(i) ? `      <img class="dish" src="${dish(i)}" width="900" height="900" alt="${esc(idea.name)}" loading="lazy" decoding="async">\n` : ""}      <p class="stats"><span><svg class="icon" aria-hidden="true"><use href="#clock"/></svg> ${idea.minutes} min</span><span><svg class="icon" aria-hidden="true"><use href="#serves"/></svg> ${idea.serves || 2} servings</span></p>
      <p>${esc(idea.summary)}</p>
      <h3>Ingredients</h3>
      <ul>${idea.ingredients.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
      <h3>Steps</h3>
      <ol>${idea.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
    </section>`).join("\n")}
${post.tips?.length ? `    <section class="tips"><h2>Miso’s tips</h2><ul>${post.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul></section>\n` : ""}    ${cta(l)}
    <section class="faq"><h2>Questions</h2>
${post.faq.map(f => `      <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n")}
    </section>
${more.length ? `    <section class="related"><h2>More ideas</h2><ul>${more.map(p => `<li><a href="/cook/${p.slug}/">${esc(p.title)}</a></li>`).join("")}<li><a href="/cook/">All cooking ideas</a></li></ul></section>\n` : ""}  </main>
  ${footer(l)}
  ${track}
</body>
</html>
`;
  mkdirSync(join(root, "cook", post.slug), { recursive: true });
  writeFileSync(join(root, "cook", post.slug, "index.html"), html);
}

// ---------- index page ----------
{
  const url = `${SITE}/cook/`;
  const l = links("cook-index");
  const title = "What to cook with the ingredients you have";
  const description = "Ideas for what to cook with what is already in your fridge and pantry: eggs, ground beef, chicken, leftovers and more, each with a quick recipe from Miso.";
  const jsonld = { "@context": "https://schema.org", "@graph": [
    { "@type": "CollectionPage", "@id": url, url, name: title, description, inLanguage: "en", isPartOf: { "@type": "WebSite", url: `${SITE}/`, name: "Wiskr" } },
    crumbs([["Wiskr", `${SITE}/`], ["Cooking ideas", url]]),
    { "@type": "ItemList", itemListElement: posts.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/cook/${p.slug}/`, name: p.title })) },
  ] };
  const html = `${head({ title, description, url, type: "website", jsonld })}
<body class="mise-landing cook">
  ${header(l)}
  <main class="mise-width cook-article">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Wiskr</a> › Cooking ideas</nav>
    <h1>${esc(title)}</h1>
    <p>Not sure what to cook with the ingredients you have? Start with whatever is in the fridge. Each page below takes one ingredient or one situation, like a pack of ground beef or an empty-looking pantry, and gives you a handful of dinners with real ingredient lists and steps.</p>
    <p>When you want a recipe built around exactly what you have, tell Miso, the chef cat in Wiskr. Miso turns your ingredients into a personal recipe and cooks along with you one step at a time.</p>
    <ul class="post-list">
${posts.map(p => `      <li>${photo(p.slug, "hero") ? `<a href="/cook/${p.slug}/" tabindex="-1" aria-hidden="true"><img src="${photo(p.slug, "hero")}" width="88" height="88" alt="" loading="lazy" decoding="async"></a>` : ""}<div><h2><a href="/cook/${p.slug}/">${esc(p.title)}</a></h2><p>${esc(p.description)}</p><time datetime="${p.date}">${prettyDate(p.date)}</time></div></li>`).join("\n")}
    </ul>
    ${cta(l)}
  </main>
  ${footer(l)}
  ${track}
</body>
</html>
`;
  mkdirSync(join(root, "cook"), { recursive: true });
  writeFileSync(join(root, "cook", "index.html"), html);
}

// ---------- AI recipe generator page ----------
{
  const dir = join(root, AI_PAGE.slice(1));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), renderAiPage({ posts, ideaId, esc, head, header, footer, track, crumbs, links }));
}

// ---------- sitemap ----------
{
  const latest = posts[0]?.date;
  const rows = [
    `  <url><loc>${SITE}/</loc></url>`,
    `  <url><loc>${SITE}${AI_PAGE}</loc><lastmod>${AI_UPDATED}</lastmod></url>`,
    ...PAGES.map(p => `  <url><loc>${SITE}${p}</loc></url>`),
    `  <url><loc>${SITE}/cook/</loc>${latest ? `<lastmod>${latest}</lastmod>` : ""}</url>`,
    ...posts.map(p => `  <url><loc>${SITE}/cook/${p.slug}/</loc><lastmod>${p.updated || p.date}</lastmod></url>`),
  ];
  writeFileSync(join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`);
}

// ---------- llms.txt ----------
{
  const path = join(root, "llms.txt");
  const start = "<!-- cook:start -->", end = "<!-- cook:end -->";
  const text = readFileSync(path, "utf8");
  const a = text.indexOf(start), b = text.indexOf(end);
  if (a === -1 || b === -1 || b < a) throw new Error("llms.txt needs the cook:start and cook:end markers");
  const section = `${start}\n## Cooking ideas\n\n- [What to cook with the ingredients you have](${SITE}/cook/): every idea page\n${posts.map(p => `- [${p.title}](${SITE}/cook/${p.slug}/): ${p.description}`).join("\n")}\n${end}`;
  writeFileSync(path, text.slice(0, a) + section + text.slice(b + end.length));
}
// ---------- Tonight's ideas on the homepage ----------
{
  const path = join(root, "index.html");
  const start = "<!-- ideas:start -->", end = "<!-- ideas:end -->";
  const text = readFileSync(path, "utf8");
  const a = text.indexOf(start), b = text.indexOf(end);
  if (a === -1 || b === -1 || b < a) throw new Error("index.html needs the ideas:start and ideas:end markers");
  const range = ideas => { const m = ideas.map(i => i.minutes), lo = Math.min(...m), hi = Math.max(...m); return lo === hi ? `${lo} min` : `${lo} to ${hi} min`; };
  const items = posts.slice(0, 5).map(p => `          <li><a href="/cook/${p.slug}/">${esc(p.title)}</a><span>${p.ideas.length} ideas · ${range(p.ideas)}</span></li>`);
  writeFileSync(path, text.slice(0, a) + `${start}\n${items.join("\n")}\n          ${end}` + text.slice(b + end.length));
}
console.log(`Built cook/index.html, ${posts.length} post page(s), the AI recipe generator page, sitemap.xml, llms.txt and the ideas list in index.html.`);
