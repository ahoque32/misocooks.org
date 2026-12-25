// Offline checks for the static files that will be served at the public origin.
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { ORG, ORIGIN } from "./site.mjs";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
assert.equal(read("robots.txt").trim(), `User-agent: *\nAllow: /\nDisallow: /cdn-cgi/\n\nSitemap: ${ORIGIN}/sitemap.xml`);
const sitemap = read("sitemap.xml");
const llms = read("llms.txt");
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
const posts = readdirSync(new URL("./content/posts/", import.meta.url)).filter(f => f.endsWith(".json"));
export const paths = ["/", "/ai-recipe-generator/", "/support/", "/privacy/", "/terms/", "/featured-in/", "/cook/",
  ...posts.map(f => `/cook/${JSON.parse(read("content/posts/" + f)).slug}/`)];
assert.deepEqual(urls.sort(), paths.map(p => ORIGIN + p).sort(), "Sitemap routes differ from published content");

const gaId = "G-J2WYK3QXDJ";
const loader = `<script async src="https://www.googletagmanager.com/gtag/js?id=${gaId}"></script>`;
for (const path of paths) {
  const url = ORIGIN + path;
  const html = read(path.slice(1) + "index.html");
  if (path !== "/") assert(llms.includes(`](${url})`), `Missing from llms.txt: ${url}`);
  assert(html.includes(`<link rel="canonical" href="${url}">`), `Wrong canonical: ${url}`);
  assert(html.includes(`<meta property="og:url" content="${url}">`), `Wrong og:url: ${url}`);
  assert.equal(html.split(loader).length - 1, 1, "Expected one GA4 loader: " + url);
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const configs = [...inline.matchAll(/gtag\('config',\s*'([^']+)'\)/g)].map(m => m[1]);
  assert.deepEqual(configs, [gaId], "Unexpected GA4 configuration: " + url);
  if (path === "/") assert(html.includes('<script defer src="landing.min.js'), "Missing homepage click handler");
  const clicks = path === "/" ? read("landing.min.js") : inline;
  for (const event of ["start_mise", "store_click", "app_store", "google_play"]) {
    assert(clicks.includes(event), "Missing GA4 click event " + event + ": " + url);
  }
  if (path === "/privacy/") {
    assert.doesNotMatch(html, /sets? no cookies|the only analytics are/i);
    const disclosures = [
      "Google Analytics 4", "first-party cookies", "query parameter",
      "<code>_ga</code>", `<code>_ga_${gaId.slice(2)}</code>`,
    ];
    for (const phrase of disclosures) {
      assert(html.includes(phrase), "Missing privacy disclosure: " + phrase);
    }
  }
  assert(!/<meta[^>]+(?:noindex|content="none")/i.test(html), `Robots restriction: ${url}`);
  const image = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  assert(image?.startsWith(ORIGIN + "/") && existsSync(new URL("." + new URL(image).pathname, import.meta.url)), `Missing share image: ${url}`);
  assert(html.includes(`name="twitter:image" content="${image}"`), `Wrong Twitter image: ${url}`);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
  assert(graph.some(item => item.url === url || item.mainEntityOfPage === url), `Missing page in JSON-LD: ${url}`);
  if (path === "/") assert.deepEqual(graph.find(item => item["@type"] === "Organization"), ORG, "Homepage Organization differs from ORG in site.mjs");
}
console.log(`Checked ${paths.length} pages for ${ORIGIN} offline.`);
