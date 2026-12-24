#!/usr/bin/env node
// Tell IndexNow (Bing, Yandex, Seznam, Naver and others share the feed) which
// pages changed, so they are crawled within hours instead of whenever the bot
// comes back. Google does not use IndexNow; the sitemap covers it.
//
// Usage:
//   node indexnow.mjs https://wiskrchef.com/cook/x/ ...   submit these URLs
//   node indexnow.mjs --changed <base-sha> <head-sha>      pages changed between two commits
//   node indexnow.mjs --sitemap                            every URL in sitemap.xml
// Offline unless INDEXNOW_LIVE_HOST matches the primary host exactly.
// --dry-run always prints the request without network access.
//
// The key is read from the <key>.txt file at the site root (its content equals
// its name). It is public by design: IndexNow verifies ownership by fetching it.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { matchesPublishedHtml } from "./indexnow-content.mjs";
import { HOST, ORIGIN, INDEXNOW_KEY } from "./site.mjs";

const root = dirname(fileURLToPath(import.meta.url));

// cook/<slug>/index.html -> /cook/<slug>/, index.html -> the homepage.
function urlForPath(p) {
  if (p === "index.html") return `${ORIGIN}/`;
  const m = p.match(/^([a-z0-9-]+(?:\/[a-z0-9-]+)*)\/index\.html$/);
  return m ? `${ORIGIN}/${m[1]}/` : null;
}

function changedBetween(base, head) {
  const out = execFileSync("git", ["diff", "--name-status", base, head], { cwd: root, encoding: "utf8" });
  const live = new Set();
  const gone = new Set();
  for (const line of out.split("\n")) {
    const [status, ...rest] = line.trim().split(/\s+/);
    if (!status) continue;
    const path = rest[rest.length - 1];
    const url = urlForPath(path);
    if (!url) continue;
    (status.startsWith("D") ? gone : live).add(url);
  }
  return { live: [...live], gone: [...gone] };
}

function sitemapUrls() {
  const xml = readFileSync(join(root, "sitemap.xml"), "utf8");
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
}

// Deployment can lag a push. A redirect, staging placeholder or previous build
// must not count as a published page.
async function waitLive(live, gone, key, maxMs = 5 * 60_000) {
  const keyUrl = `${ORIGIN}/${key}.txt`;
  const pending = new Set([keyUrl, ...live, ...gone]);
  const deadline = Date.now() + maxMs;
  while (pending.size && Date.now() < deadline) {
    for (const u of [...pending]) {
      if (Date.now() >= deadline) break;
      const r = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(10_000) }).catch(() => null);
      if (!r) continue;
      if (gone.includes(u)) {
        if (r.status === 404 || r.status === 410) pending.delete(u);
        continue;
      }
      if (r.status !== 200) continue;
      const body = await r.text().catch(() => "");
      if (u === keyUrl) {
        if (body.trim() === key) pending.delete(u);
        continue;
      }
      const path = new URL(u).pathname;
      const html = readFileSync(join(root, path, "index.html"), "utf8");
      if (matchesPublishedHtml(path, html, body) && html.includes(`<link rel="canonical" href="${ORIGIN}${path}">`) &&
          !/\b(noindex|none)\b/i.test(r.headers.get("x-robots-tag") || "")) pending.delete(u);
    }
    if (pending.size) await new Promise((r) => setTimeout(r, 15_000));
  }
  if (pending.size) throw new Error(`Deployment unverified. No submission for: ${[...pending].join(", ")}`);
}

async function submit(urls, key, dryRun) {
  const payload = { host: HOST, key, keyLocation: `${ORIGIN}/${key}.txt`, urlList: urls };
  if (dryRun) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }
  const r = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });
  const text = (await r.text()).trim();
  console.log(`IndexNow: HTTP ${r.status}${text ? ` ${text}` : ""} for ${urls.length} URL(s)`);
  if (r.status !== 200 && r.status !== 202) process.exit(1);
}

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run") || process.env.INDEXNOW_LIVE_HOST !== HOST;
if (args.includes("--no-wait")) throw new Error("Deployment checks cannot be skipped");
const rest = args.filter((a) => !a.startsWith("--"));

let live = [];
let gone = [];
if (args.includes("--changed")) {
  if (rest.length !== 2) throw new Error("--changed needs <base-sha> <head-sha>");
  ({ live, gone } = changedBetween(rest[0], rest[1]));
} else if (args.includes("--sitemap")) {
  live = sitemapUrls();
} else {
  live = rest;
}
for (const u of [...live, ...gone]) {
  if (!u.startsWith(`${ORIGIN}/`) || new URL(u).origin !== ORIGIN) throw new Error(`not a ${HOST} URL: ${u}`);
  // A Pages alias can return 200 with canonical HTML. Never submit the alias.
  if (!/^\/(?:[a-z0-9-]+\/)*$/.test(u.slice(ORIGIN.length))) throw new Error(`Not a canonical page URL: ${u}`);
}

const urls = [...live, ...gone];
if (!urls.length) {
  console.log("IndexNow: no page URLs to submit");
  process.exit(0);
}
console.log(`IndexNow: ${live.length} live page(s)${gone.length ? `, ${gone.length} removed` : ""}:\n  ${urls.join("\n  ")}`);

const key = readFileSync(join(root, `${INDEXNOW_KEY}.txt`), "utf8").trim();
if (key !== INDEXNOW_KEY) throw new Error("IndexNow verification file does not match its name");
if (dryRun) console.log("IndexNow dry run. No requests sent.");
else await waitLive(live, gone, key);
await submit(urls, key, dryRun);
