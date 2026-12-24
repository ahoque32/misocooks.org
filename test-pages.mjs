// Run against local Wrangler only. Inspect redirects without following them.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { get } from "node:http";
import { ORIGIN, HOST } from "./site.mjs";

const base = "http://127.0.0.1:18175";
const root = new URL("./dist/", import.meta.url);
const read = file => readFileSync(new URL(file, root));
const query = "?utm_source=misocooks&cuisine=mx&x=a%2Fb%20c&x=a+b&empty=&start=1";
// Send the original target verbatim to loopback. Never follow Location externally.
function request(path, host = HOST, method = "GET") {
  return new Promise((resolve, reject) => {
    const headers = { Host: host, "X-Forwarded-Proto": "https" };
    get(base, { path, method, headers, signal: AbortSignal.timeout(5000) }, response => {
      const chunks = [];
      response.on("data", chunk => chunks.push(chunk));
      response.on("error", reject);
      response.on("end", () => resolve({
        status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks),
      }));
    }).on("error", reject);
  });
}

const previews = ["", "a1b2c3d4.", "codex-wiskrchef-domain."].map(prefix => prefix + "wiskrchef.pages.dev");
const rewrites = [];
const locations = [...read("sitemap.xml").toString().matchAll(/<loc>(.*?)<\/loc>/g)];
assert(locations.length > 0);
for (const [, url] of locations) {
  const { pathname } = new URL(url);
  assert.equal(url, ORIGIN + pathname);
  assert(pathname.endsWith("/"));
  const expected = read(pathname.slice(1) + "index.html").toString();
  assert.deepEqual([...expected.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m => m[1]), [url]);
  assert(!/<meta[^>]+(?:noindex|content="none")/i.test(expected), url);
  const aliases = [pathname + "index.html"];
  if (pathname !== "/") aliases.push(pathname.slice(0, -1));
  for (const alias of aliases) rewrites.push(`${alias} ${pathname} 200`);
  for (const path of [pathname, ...aliases]) {
    for (const host of [HOST, ...previews]) {
      const preview = host !== HOST;
      for (const suffix of ["", query]) {
        const label = host + path + suffix;
        const { status, headers, body } = await request(path + suffix, host);
        assert.equal(status, 200, label);
        assert.equal(headers.location, undefined, label);
        assert.equal(headers["x-robots-tag"], preview ? "noindex" : undefined, label);
        assert.equal(!!headers["content-security-policy"], preview, label);
        assert.equal(body.toString(), expected, label);
      }
    }
    const head = await request(path + query, HOST, "HEAD");
    assert.equal(head.status, 200, path);
    assert.equal(head.headers.location, undefined, path);
    assert.equal(head.headers["x-robots-tag"], undefined, path);
  }
}
assert.deepEqual(read("_redirects").toString().trim().split("\n").sort(), rewrites.sort());
console.log(`Checked ${locations.length} canonical routes and ${rewrites.length} aliases on apex and three Pages hosts.`);

const missing = [
  "/.git/config", "/.env", "/.github/workflows/indexnow.yml", "/.claude/launch.json",
  "/CNAME", "/README.md", "/site.mjs", "/build-pages.mjs", "/build-cook.mjs", "/indexnow.mjs",
  "/indexnow-content.mjs", "/test-indexnow.mjs", "/signals.mjs", "/content/signals.json", "/content/queue.json", "/landing.js", "/style.css",
  "/cook/not-a-recipe/", "/cook/not-a-recipe", "/cook/not-a-recipe/index.html",
  "/assets/missing.png", "/missing", "/missing/index.html", "/.git/index.html",
  "/content/index.html", "/admin", "/private/index.html", "/support/extra/index.html",
];
for (const path of missing) {
  for (const suffix of ["", query]) {
    const { status, headers, body } = await request(path + suffix);
    assert.equal(status, 404, path);
    assert.equal(headers.location, undefined, path);
    assert(body.equals(read("404.html")), path);
  }
}

function* files(dir = "") {
  for (const item of readdirSync(new URL(dir, root), { withFileTypes: true })) {
    if (item.isDirectory()) yield* files(dir + item.name + "/");
    else yield dir + item.name;
  }
}
let assets = 0;
for (const name of files()) {
  if (name === "_headers" || name === "_redirects" || name.endsWith(".html")) continue;
  const response = await request("/" + name + "?v=2");
  assert.equal(response.status, 200, name);
  assert.equal(response.headers["x-robots-tag"], undefined, name);
  assert(response.body.equals(read(name)), name);
  assets++;
}
console.log(`Passed ${locations.length} routes, ${missing.length} expected 404s, ${assets} public files.`);
