// Offline checks for the static files that will be served at the public origin.
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { ORIGIN } from "./site.mjs";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
assert.equal(read("robots.txt").trim(), `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml`);
const sitemap = read("sitemap.xml");
const llms = read("llms.txt");
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
const posts = readdirSync(new URL("./content/posts/", import.meta.url)).filter(f => f.endsWith(".json"));
export const paths = ["/", "/support/", "/privacy/", "/terms/", "/featured-in/", "/cook/",
  ...posts.map(f => `/cook/${JSON.parse(read("content/posts/" + f)).slug}/`)];
assert.deepEqual(urls.sort(), paths.map(p => ORIGIN + p).sort(), "Sitemap routes differ from published content");

for (const path of paths) {
  const url = ORIGIN + path;
  const html = read(path.slice(1) + "index.html");
  if (path !== "/") assert(llms.includes(`](${url})`), `Missing from llms.txt: ${url}`);
  assert(html.includes(`<link rel="canonical" href="${url}">`), `Wrong canonical: ${url}`);
  assert(html.includes(`<meta property="og:url" content="${url}">`), `Wrong og:url: ${url}`);
  assert(html.includes("G-J2WYK3QXDJ"), `Missing GA4 ID: ${url}`);
  assert(!/<meta[^>]+(?:noindex|content="none")/i.test(html), `Robots restriction: ${url}`);
  const image = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  assert(image?.startsWith(ORIGIN + "/") && existsSync(new URL("." + new URL(image).pathname, import.meta.url)), `Missing share image: ${url}`);
  assert(html.includes(`name="twitter:image" content="${image}"`), `Wrong Twitter image: ${url}`);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
  assert(graph.some(item => item.url === url || item.mainEntityOfPage === url), `Missing page in JSON-LD: ${url}`);
}
console.log(`Checked ${paths.length} pages for ${ORIGIN} offline.`);
