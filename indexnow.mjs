#!/usr/bin/env node
// Tell IndexNow (Bing, Yandex, Seznam, Naver and others share the feed) which
// pages changed, so they are crawled within hours instead of whenever the bot
// comes back. Google does not use IndexNow; the sitemap covers it.
//
// Usage:
//   node indexnow.mjs https://misocooks.org/cook/x/ ...   submit these URLs
//   node indexnow.mjs --changed <base-sha> <head-sha>      pages changed between two commits
//   node indexnow.mjs --sitemap                            every URL in sitemap.xml
// Flags: --dry-run prints the request without sending it; --no-wait skips the
// check that each page is live on GitHub Pages before submitting.
//
// The key is read from the <key>.txt file at the site root (its content equals
// its name). It is public by design: IndexNow verifies ownership by fetching it.
import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HOST = "misocooks.org";
const ORIGIN = `https://${HOST}`;
const root = dirname(fileURLToPath(import.meta.url));

function findKey() {
  for (const f of readdirSync(root)) {
    if (!/^[A-Za-z0-9-]{8,128}\.txt$/.test(f)) continue;
    const body = readFileSync(join(root, f), "utf8").trim();
    if (body === f.slice(0, -4)) return body;
  }
  throw new Error("no IndexNow key file at the site root (a <key>.txt whose content is the key)");
}

// cook/<slug>/index.html -> https://misocooks.org/cook/<slug>/, index.html -> the homepage.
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

// GitHub Pages deploys a little after the push; wait until each page answers 200.
async function waitLive(urls, maxMs = 5 * 60_000) {
  const pending = new Set(urls);
  const deadline = Date.now() + maxMs;
  while (pending.size && Date.now() < deadline) {
    for (const u of [...pending]) {
      const r = await fetch(u, { method: "HEAD", redirect: "manual" }).catch(() => null);
      if (r && r.status === 200) pending.delete(u);
    }
    if (pending.size) await new Promise((r) => setTimeout(r, 15_000));
  }
  return [...pending];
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
const dryRun = args.includes("--dry-run");
const noWait = args.includes("--no-wait");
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
  if (!u.startsWith(`${ORIGIN}/`)) throw new Error(`not a ${HOST} URL: ${u}`);
}

const urls = [...live, ...gone];
if (!urls.length) {
  console.log("IndexNow: no page URLs to submit");
  process.exit(0);
}
console.log(`IndexNow: ${live.length} live page(s)${gone.length ? `, ${gone.length} removed` : ""}:\n  ${urls.join("\n  ")}`);

if (!dryRun && !noWait && live.length) {
  const notLive = await waitLive(live);
  if (notLive.length) console.log(`warning: still not live after waiting, submitting anyway:\n  ${notLive.join("\n  ")}`);
}
await submit(urls, findKey(), dryRun);
