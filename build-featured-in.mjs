#!/usr/bin/env node
// Renders featured-in/index.html from content/featured-in.json.
// Add or hide a directory by editing that file, then run:
//   node build-featured-in.mjs
//   node build-featured-in.mjs --check
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ORIGIN as SITE } from "./site.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const checkOnly = process.argv.includes("--check");
const data = JSON.parse(readFileSync(join(root, "content", "featured-in.json"), "utf8"));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const errors = [];
const need = (cond, msg) => { if (!cond) errors.push(msg); };
need(data.page?.title && data.page?.description && data.page?.canonical, "page needs title, description, and canonical");
need(data.page?.canonical === `${SITE}/featured-in/`, "featured-in canonical must match the landing origin");
need(Array.isArray(data.categories) && data.categories.length, "categories must be a non-empty list");
need(Array.isArray(data.entries), "entries must be a list");
const ids = new Set();
for (const entry of data.entries || []) {
  const tag = entry.id || "(missing id)";
  need(entry.id && !ids.has(entry.id), `${tag}: id must be unique`);
  ids.add(entry.id);
  for (const key of ["name", "url", "category", "description", "status", "section", "dateAdded", "rel"]) {
    need(typeof entry[key] === "string" && entry[key].length, `${tag}: ${key} is required`);
  }
  need(typeof entry.priority === "number", `${tag}: priority must be a number`);
  need(typeof entry.visible === "boolean", `${tag}: visible must be true or false`);
  need(/^https:\/\//.test(entry.url || ""), `${tag}: url must be https`);
  need(/^\d{4}-\d{2}-\d{2}$/.test(entry.dateAdded || ""), `${tag}: dateAdded must be YYYY-MM-DD`);
  if (entry.visible && entry.logo) {
    const logoPath = join(root, entry.logo.replace(/^\//, ""));
    need(existsSync(logoPath), `${tag}: logo file missing at ${entry.logo}`);
  }
  if (entry.badge) {
    need(existsSync(join(root, entry.badge.replace(/^\//, ""))), `${tag}: badge file missing at ${entry.badge}`);
  }
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
if (checkOnly) {
  console.log(`featured-in.json ok, ${data.entries.length} entries`);
  process.exit(0);
}

const visible = section => data.entries
  .filter(e => e.visible && e.section === section)
  .sort((a, b) => b.priority - a.priority || a.name.localeCompare(b.name));

const featured = visible("featured");
const partners = visible("partners");
const upcoming = visible("upcoming");
const profiles = visible("profiles");
const media = visible("media");

const link = (entry, label) => {
  const rel = entry.rel ? ` rel="${esc(entry.rel)}"` : "";
  return `<a href="${esc(entry.url)}"${rel}>${label}</a>`;
};

const card = entry => {
  const logo = entry.logo
    ? `<img src="${esc(entry.logo)}" width="48" height="48" alt="${esc(entry.logoAlt || "")}" loading="lazy" decoding="async">`
    : "";
  const listed = entry.listingName && entry.listingName !== entry.name
    ? `<p class="listed">Listed as ${esc(entry.listingName)}</p>`
    : "";
  const badge = entry.badge
    ? `<p class="partner-badge">${link(entry, `<img src="${esc(entry.badge)}" width="${entry.badgeWidth || 140}" height="${entry.badgeHeight || 40}" alt="${esc(entry.badgeAlt || entry.name)}" loading="lazy" decoding="async">`)}</p>`
    : "";
  return `<li class="feature-card">
        ${logo}
        <div>
          <h3>${link(entry, esc(entry.name))}</h3>
          ${listed ? listed + "\n          " : ""}<p>${esc(entry.description)}</p>
          ${badge}
          <p class="card-link">${link(entry, entry.section === "partners" ? `Visit ${esc(entry.name)}` : `View the ${esc(entry.name)} listing`)}</p>
        </div>
      </li>`;
};

const categoryBlocks = data.categories.map(cat => {
  const items = featured.filter(e => e.category === cat.id);
  if (!items.length) return "";
  return `<section class="feature-group" aria-labelledby="cat-${esc(cat.id)}">
      <h2 id="cat-${esc(cat.id)}">${esc(cat.title)}</h2>
      <p class="group-intro">${esc(cat.description)}</p>
      <ul class="feature-grid">${items.map(card).join("")}</ul>
    </section>`;
}).filter(Boolean).join("\n    ");

const optionalSection = (id, title, intro, items) => items.length ? `<section class="feature-group" aria-labelledby="${id}">
      <h2 id="${id}">${title}</h2>
      <p class="group-intro">${intro}</p>
      <ul class="feature-grid">${items.map(card).join("")}</ul>
    </section>` : "";

const itemList = featured.map((e, i) => ({
  "@type": "ListItem",
  position: i + 1,
  name: e.listingName ? `${e.name}: ${e.listingName}` : e.name,
  url: e.url,
}));

const jsonld = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${data.page.canonical}#webpage`,
      url: data.page.canonical,
      name: data.page.title,
      description: data.page.description,
      inLanguage: "en",
      isPartOf: { "@id": `${SITE}/#website` },
      about: { "@id": `${SITE}/#organization` },
      publisher: { "@id": `${SITE}/#organization` },
      breadcrumb: { "@id": `${data.page.canonical}#breadcrumb` },
      dateModified: data.updated,
    },
    { "@type": "WebSite", "@id": `${SITE}/#website`, url: `${SITE}/`, name: "Wiskr", publisher: { "@id": `${SITE}/#organization` } },
    { "@type": "Organization", "@id": `${SITE}/#organization`, name: "Wiskr", legalName: "Digital Dojo LLC", url: `${SITE}/`, logo: `${SITE}/assets/miso.png`, sameAs: ["https://www.instagram.com/misocooks.app/", "https://www.linkedin.com/company/miso-cooks/", "https://x.com/MisoCookscocu", "https://www.youtube.com/@misocooksapp", "https://www.indiehackers.com/product/miso-cooks", "https://www.producthunt.com/products/mise-by-miso-cooks"] },
    {
      "@type": "BreadcrumbList",
      "@id": `${data.page.canonical}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Wiskr", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Featured In", item: data.page.canonical },
      ],
    },
    { "@type": "ItemList", name: "Directory listings for Wiskr", numberOfItems: featured.length, itemListElement: itemList },
  ],
};

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <meta name="theme-color" content="#ffffff">
  <title>${esc(data.page.title)}</title>
  <meta name="description" content="${esc(data.page.description)}">
  <link rel="canonical" href="${esc(data.page.canonical)}">
  <meta property="og:title" content="${esc(data.page.ogTitle || data.page.title)}">
  <meta property="og:description" content="${esc(data.page.description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${esc(data.page.canonical)}">
  <meta property="og:image" content="${SITE}/assets/share.jpg?v=2">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Miso the chef cat beside a creamy tomato pasta recipe in Wiskr.">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(data.page.ogTitle || data.page.title)}">
  <meta name="twitter:image" content="${SITE}/assets/share.jpg?v=2">
  <link rel="icon" href="/assets/miso.png">
  <link rel="apple-touch-icon" href="/assets/miso.png">
  <link rel="preload" href="/assets/nunito.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/style.min.css?v=5">
  <link rel="stylesheet" href="/cook.min.css?v=3">
  <link rel="stylesheet" href="/featured-in.min.css?v=1">
  <script type="application/ld+json">${JSON.stringify(jsonld)}</script>
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-J2WYK3QXDJ"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-J2WYK3QXDJ');</script>
</head>
<body class="mise-landing cook featured-in">
  <header>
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
      <a class="mise-cta compact" href="https://mise.renderwiseai.com/first?start=1&amp;utm_source=misocooks&amp;utm_medium=site&amp;utm_campaign=featured-in">Get started</a>
    </div>
  </header>
  <main class="mise-width cook-article featured-main">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Wiskr</a> › Featured In</nav>
    <h1>Featured In</h1>
    <p class="byline">Wiskr · Digital Dojo LLC</p>
    <p>Wiskr is the cooking app. Miso is the chef cat. These are live directory and launch listings for the app. They are product pages, not press coverage.</p>
    <p>Some directories still show an earlier name for Wiskr.</p>
    ${categoryBlocks}
    ${optionalSection("upcoming", "Upcoming launches", "These launches are scheduled and are not live yet.", upcoming)}
    ${optionalSection("partners", "Directory Partners &amp; Resources", "These directories are not featuring Wiskr yet. A free listing asks for a visible link back. They are listed here so the link can be checked, and they are not presented as current features.", partners)}
    ${optionalSection("profiles", "Our profiles", "These are our own accounts, not third-party features.", profiles)}
    ${optionalSection("media", "Media Coverage", "Press and articles about Wiskr.", media)}
    <section class="cook-cta">
      <h2>Cook it with Miso</h2>
      <p>Tell Miso what’s in your fridge and get a recipe built for you, one step at a time. Free to start, in your browser.</p>
      <a class="mise-cta" href="https://mise.renderwiseai.com/first?start=1&amp;utm_source=misocooks&amp;utm_medium=site&amp;utm_campaign=featured-in">Get started</a>
    </section>
  </main>
  <footer>
    <div class="mise-width mise-links">
      <div><h3>Wiskr</h3><a href="https://mise.renderwiseai.com/first?start=1&amp;utm_source=misocooks&amp;utm_medium=site&amp;utm_campaign=featured-in">Get started</a><a href="/#recipes">Recipes</a><a href="/cook/">Cooking ideas</a><a href="https://mise.renderwiseai.com/plus?utm_source=misocooks&amp;utm_medium=site&amp;utm_campaign=featured-in">Wiskr Plus</a></div>
      <div><h3>Get the app</h3><a href="https://apps.apple.com/app/id6843461683?utm_source=misocooks&amp;utm_medium=site&amp;utm_campaign=featured-in">iOS</a><a href="https://play.google.com/store/apps/details?id=com.renderwise.mise&amp;utm_source=misocooks&amp;utm_medium=site&amp;utm_campaign=featured-in">Android</a></div>
      <div><h3>Help &amp; support</h3><a href="/#faq">FAQ</a><a href="/support/">Support</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/featured-in/">Featured In</a><span class="footer-social"><a href="https://www.instagram.com/misocooks.app/" target="_blank" rel="noopener noreferrer" aria-label="Miso Cooks on Instagram">Instagram</a><a href="https://www.linkedin.com/company/miso-cooks/" target="_blank" rel="noopener noreferrer" aria-label="Miso Cooks on LinkedIn">LinkedIn</a><a href="https://x.com/MisoCookscocu" target="_blank" rel="noopener noreferrer" aria-label="Miso Cooks on X">X</a><a href="https://www.youtube.com/@misocooksapp" target="_blank" rel="noopener noreferrer" aria-label="Miso Cooks on YouTube">YouTube</a></span></div>
    </div>
    <div class="mise-width copyright">© 2026 Digital Dojo LLC</div>
  </footer>
  <script>document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||typeof gtag!=='function')return;const page_path=location.pathname;if(a.hostname==='mise.renderwiseai.com')gtag('event','start_mise',{link_url:a.href,page_path});else if(a.hostname==='apps.apple.com')gtag('event','store_click',{store:'app_store',page_path});else if(a.hostname==='play.google.com')gtag('event','store_click',{store:'google_play',page_path})});</script>
</body>
</html>
`;

mkdirSync(join(root, "featured-in"), { recursive: true });
writeFileSync(join(root, "featured-in", "index.html"), html);
console.log(`Built featured-in/index.html with ${featured.length} featured listing(s) and ${partners.length} partner link(s).`);
