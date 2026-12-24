// Run against local Wrangler only. Inspect redirects without following them.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { get } from "node:http";
import { ORIGIN, HOST } from "./site.mjs";

const base = "http://127.0.0.1:18175";
const root = new URL("./dist/", import.meta.url);
const read = file => readFileSync(new URL(file, root));
const query = "?utm_source=misocooks&cuisine=mx&x=a%2Fb%20c&x=a+b&empty=&start=1";
const request = path => fetch(base + path, { redirect: "manual", signal: AbortSignal.timeout(5000) });
// Route all requests to loopback, even when testing rules for production hosts.
function checkHeaders(path, host, preview) {
  return new Promise((resolve, reject) => {
    const headers = { Host: host, "X-Forwarded-Proto": "https" };
    get(base + path, { headers, signal: AbortSignal.timeout(5000) }, response => {
      response.resume();
      resolve(response);
    }).on("error", reject);
  }).then(({ statusCode, headers }) => {
    assert.equal(statusCode, 200, host + path);
    assert.equal(headers["x-robots-tag"], preview ? "noindex" : undefined, host + path);
    assert.equal(!!headers["content-security-policy"], preview, host + path);
  });
}
const locations = [...read("sitemap.xml").toString().matchAll(/<loc>(.*?)<\/loc>/g)];
assert(locations.length > 0);
for (const [, url] of locations) {
  const { pathname } = new URL(url);
  assert.equal(url, ORIGIN + pathname);
  assert(pathname.endsWith("/"));
  const expected = read(pathname.slice(1) + "index.html").toString();
  for (const suffix of ["", query]) {
    const response = await request(pathname + suffix);
    assert.equal(response.status, 200, pathname);
    assert.equal(await response.text(), expected, pathname);
    const aliases = [pathname + "index.html"];
    if (pathname !== "/") aliases.push(pathname.slice(0, -1));
    for (const alias of aliases) {
      const redirect = await request(alias + suffix);
      assert.equal(redirect.status, 308, alias);
      assert.equal(new URL(redirect.headers.get("location"), base).href, base + pathname + suffix, alias);
    }
  }
  await checkHeaders(pathname, HOST, false);
  for (const prefix of ["", "a1b2c3d4.", "codex-wiskrchef-domain."]) {
    await checkHeaders(pathname, prefix + "wiskrchef.pages.dev", true);
  }
  console.log("200, query-preserving aliases, custom and three Pages host headers passed", pathname);
}

const missing = [
  "/.git/config", "/.env", "/.github/workflows/indexnow.yml", "/.claude/launch.json",
  "/CNAME", "/README.md", "/site.mjs", "/build-pages.mjs", "/build-cook.mjs", "/indexnow.mjs",
  "/signals.mjs", "/content/signals.json", "/content/queue.json", "/landing.js", "/style.css",
  "/cook/not-a-recipe/", "/assets/missing.png", "/missing",
];
for (const path of missing) assert.equal((await request(path)).status, 404, path);

function* files(dir = "") {
  for (const item of readdirSync(new URL(dir, root), { withFileTypes: true })) {
    if (item.isDirectory()) yield* files(dir + item.name + "/");
    else yield dir + item.name;
  }
}
let assets = 0;
for (const name of files()) {
  if (name === "_headers" || name.endsWith(".html")) continue;
  const response = await request("/" + name + "?v=2");
  assert.equal(response.status, 200, name);
  assert(Buffer.from(await response.arrayBuffer()).equals(read(name)), name);
  assets++;
}
console.log(`Passed ${locations.length} routes, ${missing.length} expected 404s, ${assets} public files.`);
