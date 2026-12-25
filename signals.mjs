#!/usr/bin/env node
// signals.mjs: pull the last few weeks of Search Console and Google Analytics
// numbers for wiskrchef.com, match them to the /cook/ posts and the keyword
// queue, and write content/signals.json (committed daily by the Signals workflow) plus a short summary.
//
//   node signals.mjs            last 28 days (Search Console ends 2 days ago: its data lags)
//   node signals.mjs --days 7   a shorter window
//
// Credentials, the first one found wins; with none it prints "skipped" and exits 0:
//   GOOGLE_ACCESS_TOKEN             an OAuth token with analytics.readonly and webmasters.readonly
//   GOOGLE_SERVICE_ACCOUNT_KEY      the JSON of a service-account key, as one string
//   GOOGLE_APPLICATION_CREDENTIALS  path to a service-account key file
// The service account must be a user of the Search Console property and have
// Viewer access to the GA4 property. Never commit a key.

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createSign } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { HOST, LIVE_SINCE, ORIGIN, PREVIOUS_HOST } from "./site.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const SITE = process.env.MISO_GSC_SITE || `sc-domain:${HOST}`;
const PROPERTY = process.env.MISO_GA4_PROPERTY || "569845718";
const SCOPES = [
  "https://www.googleapis.com/auth/analytics.readonly",
  "https://www.googleapis.com/auth/webmasters.readonly",
];
const OUT = join(root, "content", "signals.json");
const MAX_INSPECTIONS = 30;

const args = process.argv.slice(2);
const daysArg = args.indexOf("--days");
const days = daysArg >= 0 ? Math.max(3, Number(args[daysArg + 1]) || 28) : 28;

const DAY = 86400000;
const iso = (d) => d.toISOString().slice(0, 10);
const today = new Date(iso(new Date()));
const gscEnd = iso(new Date(today.getTime() - 2 * DAY));
const gscStart = iso(new Date(today.getTime() - (days + 1) * DAY));
const gaStart = iso(new Date(today.getTime() - (days - 1) * DAY));

// ---------- credentials ----------
async function getToken() {
  if (process.env.GOOGLE_ACCESS_TOKEN) return { token: process.env.GOOGLE_ACCESS_TOKEN, via: "GOOGLE_ACCESS_TOKEN" };
  let keyJson = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
  let via = "GOOGLE_SERVICE_ACCOUNT_KEY";
  if (!keyJson && process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    keyJson = readFileSync(process.env.GOOGLE_APPLICATION_CREDENTIALS, "utf8");
    via = "GOOGLE_APPLICATION_CREDENTIALS";
  }
  if (!keyJson) return null;
  const key = JSON.parse(keyJson);
  if (!key.client_email || !key.private_key) throw new Error("the service-account key needs client_email and private_key");
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const unsigned = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({
    iss: key.client_email, scope: SCOPES.join(" "), aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600,
  })}`;
  const signature = createSign("RSA-SHA256").update(unsigned).end().sign(key.private_key, "base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${signature}` }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) throw new Error(`token exchange failed: ${res.status} ${data.error_description || data.error || ""}`.trim());
  return { token: data.access_token, via };
}

async function api(url, token, body) {
  const res = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text.slice(0, 300) }; }
  if (!res.ok) {
    const err = new Error(`${res.status} ${data?.error?.message || text.slice(0, 200)}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// ---------- site content ----------
function loadPosts() {
  const dir = join(root, "content", "posts");
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => {
    const p = JSON.parse(readFileSync(join(dir, f), "utf8"));
    return {
      slug: p.slug, title: p.title, date: p.date,
      keywords: [p.keyword, ...(p.keywords || [])].filter(Boolean),
      url: `${ORIGIN}/cook/${p.slug}/`, path: `/cook/${p.slug}/`,
    };
  }).sort((a, b) => (a.date < b.date ? 1 : -1));
}

function loadQueue() {
  const file = join(root, "content", "queue.json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { items: [] };
}

// A query "matches" a keyword when every content word of the keyword appears in
// the query. Stop words cover the "what to cook with" scaffolding so that
// "chicken breast recipes" counts as demand for "what to cook with chicken breast".
const STOP = new Set(("what to with can i make cook cooking do you the a an for of and or my in on at is are " +
  "easy quick simple best recipe recipes idea ideas dinner dinners meal meals tonight some something have got " +
  "few ingredients ingredient using from").split(" "));
const words = (s) => s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
const stem = (w) => (w.length > 4 && w.endsWith("s") ? w.slice(0, -1) : w);
const contentWords = (s) => words(s).filter((w) => !STOP.has(w)).map(stem);
function matches(query, keyword) {
  const need = contentWords(keyword);
  if (!need.length) return false;
  const have = new Set(words(query).map(stem));
  return need.every((w) => have.has(w));
}
const isBrand = (q) => /\b(wiskr|wiskrchef|miso|mise|misocooks|renderwise)\b/i.test(q);

// ---------- main ----------
const notes = [];
const safe = async (label, fn, fallback) => {
  try { return await fn(); } catch (e) { notes.push(`${label}: ${e.message}`); return fallback; }
};

const creds = await getToken().catch((e) => { console.error(`signals: ${e.message}`); process.exit(1); });
if (!creds) {
  console.log("signals: no Google credentials in the environment, skipped (set GOOGLE_SERVICE_ACCOUNT_KEY to enable)");
  process.exit(0);
}
const { token } = creds;
const posts = loadPosts();
const queue = loadQueue();

// Search Console
const gscBase = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(SITE)}`;
const gscQuery = (dimensions, rowLimit) =>
  api(`${gscBase}/searchAnalytics/query`, token, { startDate: gscStart, endDate: gscEnd, dimensions, rowLimit, dataState: "final" });
const totalsRow = await safe("search console totals", async () => (await gscQuery([], 1)).rows?.[0], null);
const pageRows = await safe("search console pages", async () => (await gscQuery(["page"], 500)).rows || [], []);
const queryRows = await safe("search console queries", async () => (await gscQuery(["query", "page"], 1000)).rows || [], []);
const sitemaps = await safe("search console sitemaps", async () => (await api(`${gscBase}/sitemaps`, token)).sitemap || [], []);

const toInspect = [`${ORIGIN}/`, `${ORIGIN}/ai-recipe-generator/`, `${ORIGIN}/cook/`, ...posts.map((p) => p.url)].slice(0, MAX_INSPECTIONS);
const inspections = new Map();
for (const url of toInspect) {
  const r = await safe(`inspect ${url}`, () =>
    api("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", token, { inspectionUrl: url, siteUrl: SITE }), null);
  const s = r?.inspectionResult?.indexStatusResult;
  if (s) inspections.set(url, { verdict: s.verdict, coverage: s.coverageState, lastCrawl: s.lastCrawlTime || null, canonical: s.googleCanonical || null });
}

// The domain move: the old property should fall as the new one rises. An error here stays out
// of `notes`, because the workflow fails on those and this comparison is only background.
const byDay = async (site) => (await api(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`, token,
  { startDate: gscStart, endDate: gscEnd, dimensions: ["date"], rowLimit: 100, dataState: "final" })).rows || [];
const migration = { previousHost: PREVIOUS_HOST, liveSince: LIVE_SINCE };
try {
  const [before, after] = await Promise.all([byDay(`sc-domain:${PREVIOUS_HOST}`), byDay(SITE)]);
  const pick = (rows) => Object.fromEntries(rows.map((r) => [r.keys[0], { clicks: r.clicks, impressions: r.impressions }]));
  const sum = (rows) => rows.reduce((t, r) => ({ clicks: t.clicks + r.clicks, impressions: t.impressions + r.impressions }), { clicks: 0, impressions: 0 });
  const zero = { clicks: 0, impressions: 0 }, was = pick(before), now = pick(after);
  migration.totals = { previous: sum(before), current: sum(after) };
  migration.daily = [...new Set([...Object.keys(was), ...Object.keys(now)])].sort()
    .map((date) => ({ date, previous: was[date] || zero, current: now[date] || zero }));
} catch (e) { migration.error = e.message; }

// GA4
const gaBase = `https://analyticsdata.googleapis.com/v1beta/properties/${PROPERTY}:runReport`;
const gaReport = (dims, metrics, limit) => api(gaBase, token, {
  // Both domains share one property during the move. Keep their page paths separate.
  dimensionFilter: { filter: { fieldName: "hostName", stringFilter: { matchType: "EXACT", value: HOST } } },
  dateRanges: [{ startDate: gaStart, endDate: "today" }],
  dimensions: dims.map((name) => ({ name })), metrics: metrics.map((name) => ({ name })),
  limit, orderBys: [{ metric: { metricName: metrics[0] }, desc: true }],
});
const rowsOf = (rep) => (rep.rows || []).map((r) => ({ keys: r.dimensionValues.map((d) => d.value), values: r.metricValues.map((m) => Number(m.value)) }));
const gaPages = await safe("ga4 pages", async () => rowsOf(await gaReport(["pagePath"], ["sessions", "activeUsers", "engagementRate"], 200)), []);
const gaChannels = await safe("ga4 channels", async () => rowsOf(await gaReport(["sessionDefaultChannelGroup"], ["sessions", "activeUsers"], 20)), []);
const gaTotals = gaChannels.reduce((t, r) => ({ sessions: t.sessions + r.values[0], users: t.users + r.values[1] }), { sessions: 0, users: 0 });

// Merge
const round = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;
const pageMap = new Map(pageRows.map((r) => [r.keys[0].replace(/\/?$/, "/"), r]));
const gaMap = new Map(gaPages.map((r) => [r.keys[0].replace(/\/?$/, "/"), r]));
const aggregated = new Map();
for (const r of queryRows) {
  const a = aggregated.get(r.keys[0]) || { query: r.keys[0], clicks: 0, impressions: 0, positionSum: 0, pages: new Set() };
  a.clicks += r.clicks; a.impressions += r.impressions; a.positionSum += r.position * r.impressions; a.pages.add(r.keys[1]);
  aggregated.set(r.keys[0], a);
}
const queries = [...aggregated.values()].map((a) => ({
  query: a.query, clicks: a.clicks, impressions: a.impressions,
  position: a.impressions ? round(a.positionSum / a.impressions) : null, pages: [...a.pages],
})).sort((x, y) => y.impressions - x.impressions);

const postRows = posts.map((p) => {
  const g = pageMap.get(p.url); const ga = gaMap.get(p.path); const ins = inspections.get(p.url);
  const liveDays = Math.max(0, Math.floor((today - new Date(p.date)) / DAY));
  // Google starts over on a new domain, so older posts count from the move.
  const indexDays = Math.max(0, Math.floor((today - new Date(p.date > LIVE_SINCE ? p.date : LIVE_SINCE)) / DAY));
  const row = {
    slug: p.slug, title: p.title, date: p.date, liveDays, url: p.url,
    clicks: g?.clicks || 0, impressions: g?.impressions || 0,
    ctr: g ? round(g.ctr * 100) : 0, position: g ? round(g.position) : null,
    sessions: ga?.values[0] || 0, users: ga?.values[1] || 0,
    indexed: ins ? ins.verdict === "PASS" : null, coverage: ins?.coverage || null,
    topQueries: queries.filter((q) => q.pages.includes(p.url)).slice(0, 5).map((q) => q.query),
    attention: [],
  };
  if (ins && ins.verdict !== "PASS" && indexDays >= 7) row.attention.push(`not indexed after ${indexDays} days (${ins.coverage})`);
  if (row.impressions >= 100 && row.ctr < 2) row.attention.push("low click-through: rework the title and description");
  if (row.impressions >= 30 && row.position > 7 && row.position <= 20) row.attention.push("page 2: strengthen the post and link to it from newer posts");
  return row;
});

const published = posts.flatMap((p) => p.keywords);
const queueKeywords = queue.items.flatMap((i) => [i.keyword, ...(i.also || [])]);
const unserved = queries.filter((q) => !isBrand(q.query) && !published.some((k) => matches(q.query, k)));
const queueHints = queue.items.filter((i) => i.status === "todo").map((i) => {
  const hit = unserved.filter((q) => [i.keyword, ...(i.also || [])].some((k) => matches(q.query, k)));
  return { keyword: i.keyword, impressions: hit.reduce((s, q) => s + q.impressions, 0), clicks: hit.reduce((s, q) => s + q.clicks, 0), queries: hit.slice(0, 5).map((q) => q.query) };
}).filter((h) => h.impressions > 0).sort((a, b) => b.impressions - a.impressions);
const newQueryIdeas = unserved.filter((q) => !queueKeywords.some((k) => matches(q.query, k)))
  .slice(0, 25).map((q) => ({ query: q.query, impressions: q.impressions, clicks: q.clicks, position: q.position, source: "gsc" }));
const brandQueries = queries.filter((q) => isBrand(q.query)).slice(0, 10);

const sitemap = sitemaps.find(s => s.path === `${ORIGIN}/sitemap.xml`);
const sitemapSummary = sitemap ? {
  path: sitemap.path, lastDownloaded: sitemap.lastDownloaded || null, errors: Number(sitemap.errors || 0), warnings: Number(sitemap.warnings || 0),
  submitted: Number(sitemap.contents?.[0]?.submitted || 0), indexed: Number(sitemap.contents?.[0]?.indexed || 0),
} : null;

const out = {
  generatedAt: new Date().toISOString(), credentials: creds.via,
  origin: ORIGIN, searchProperty: SITE,
  windows: { searchConsole: { start: gscStart, end: gscEnd }, analytics: { start: gaStart, end: iso(today) } },
  searchConsole: {
    totals: totalsRow ? { clicks: totalsRow.clicks, impressions: totalsRow.impressions, ctr: round(totalsRow.ctr * 100), position: round(totalsRow.position) } : { clicks: 0, impressions: 0, ctr: 0, position: null },
    sitemap: sitemapSummary,
    inspections: Object.fromEntries(inspections),
    pages: pageRows.map((r) => ({ url: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: round(r.ctr * 100), position: round(r.position) })),
    queries: queries.slice(0, 100),
  },
  analytics: {
    totals: gaTotals,
    channels: gaChannels.map((r) => ({ channel: r.keys[0], sessions: r.values[0], users: r.values[1] })),
    pages: gaPages.map((r) => ({ path: r.keys[0], sessions: r.values[0], users: r.values[1], engagementRate: round(r.values[2] * 100) })),
  },
  posts: postRows, queueHints, newQueryIdeas, brandQueries, migration, notes,
};
writeFileSync(OUT, JSON.stringify(out, null, 2) + "\n");

// ---------- summary ----------
const t = out.searchConsole.totals;
console.log(`signals: Search Console ${gscStart}..${gscEnd}: ${t.clicks} clicks, ${t.impressions} impressions` +
  (sitemapSummary ? `; sitemap ${sitemapSummary.submitted} submitted / ${sitemapSummary.indexed} indexed` : ""));
console.log(`signals: GA4 ${gaStart}..today: ${gaTotals.sessions} sessions, ${gaTotals.users} users` +
  (gaChannels.length ? `; channels: ${gaChannels.map((r) => `${r.keys[0]} ${r.values[0]}`).join(", ")}` : ""));
console.log(`signals: move: ` + (migration.error ? `comparison unavailable (${migration.error})` :
  `${PREVIOUS_HOST} ${migration.totals.previous.impressions} impressions, ${HOST} ${migration.totals.current.impressions}`));
for (const p of postRows) {
  const idx = p.indexed === null ? "index status unknown" : p.indexed ? "indexed" : `not indexed (${p.coverage})`;
  console.log(`signals: post ${p.slug} live ${p.liveDays}d: ${p.clicks} clicks / ${p.impressions} impr, ${p.sessions} sessions, ${idx}` +
    (p.attention.length ? ` | ATTENTION: ${p.attention.join("; ")}` : ""));
}
console.log(`signals: queue hints: ${queueHints.length ? queueHints.slice(0, 3).map((h) => `${h.keyword} (${h.impressions} impr)`).join(", ") : "none yet"}` +
  ` | new query ideas: ${newQueryIdeas.length ? newQueryIdeas.slice(0, 3).map((q) => `${q.query} (${q.impressions})`).join(", ") : "none yet"}`);
for (const n of notes) console.log(`signals: note: ${n}`);
console.log("signals: wrote content/signals.json");
