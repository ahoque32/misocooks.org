// Cloudflare Pages: node build-pages.mjs, output dist/. No install or network step.
// Use checked-in minified bundles. Run minify.sh separately after editing JS or CSS.
import { copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { INDEXNOW_KEY, ORIGIN } from "./site.mjs";
import "./build-cook.mjs";
import "./build-featured-in.mjs";
import { paths } from "./check-site.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, "dist");
const files = new Set([
  "404.html", "_headers", "robots.txt", "sitemap.xml", "llms.txt", `${INDEXNOW_KEY}.txt`,
  "style.min.css", "cook.min.css", "featured-in.min.css", "landing.min.js", "preview.min.js",
  ...paths.map(path => path.slice(1) + "index.html"),
  ...[
    "app-store.svg", "chef.svg", "chickpea-curry.jpg", "cook.svg", "fields.svg",
    "flags/LICENSE.txt", "fredoka-LICENSE.txt", "fredoka.woff2", "google-play.png",
    "guides.svg", "ideas.svg", "ingredients.svg", "miso.png", "nunito-LICENSE.txt",
    "nunito.woff2", "share.jpg", "steps.svg", "streak.svg", "tacos.jpg", "tastes.svg",
    "tomato-pasta.jpg",
  ].map(name => "assets/" + name),
]);
const read = path => readFileSync(join(root, path), "utf8");
if (read(`${INDEXNOW_KEY}.txt`).trim() !== INDEXNOW_KEY) throw new Error("Invalid IndexNow verification file");

for (const [, image] of read("index.html").matchAll(/src="(assets\/(?:flags|badges)\/[a-z0-9-]+\.(?:svg|png))"/g)) files.add(image);
for (const { logo, badge } of JSON.parse(read("content/featured-in.json")).entries) {
  for (const path of [logo, badge]) {
    if (path && /^\/assets\/featured-in\/[a-z0-9-]+\.(png|svg)$/.test(path)) files.add(path.slice(1));
  }
}
for (const path of paths) {
  const slug = path.match(/^\/cook\/([a-z0-9-]+)\/$/)?.[1];
  if (!slug) continue;
  const { ideas } = JSON.parse(read(`content/posts/${slug}.json`));
  for (const name of ["hero", ...ideas.map((_, i) => i + 1)]) {
    const file = `assets/cook/${slug}/${name}.jpg`;
    if (existsSync(join(root, file))) files.add(file);
  }
}

// Every local image, script and stylesheet a page asks for must ship with it.
for (const path of paths) {
  for (const [, ref] of read(path.slice(1) + "index.html").matchAll(/<(?:img|script|link)\b[^>]*?\s(?:src|href)="([^"]+)"/g)) {
    const url = new URL(ref, ORIGIN + path);
    if (url.origin !== ORIGIN || url.pathname.endsWith("/")) continue;
    if (!files.has(url.pathname.slice(1))) throw new Error(`${path} uses ${url.pathname}, which is not in the release`);
  }
}

// Recreate the output on every build so stale files cannot leak into a release.
rmSync(out, { recursive: true, force: true });
for (const file of files) {
  const src = join(root, file);
  if (realpathSync(src) !== src) throw new Error(`Refusing symlink: ${file}`);
  const dest = join(out, file);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(src, dest);
}

// Rewrite only aliases of verified sitemap pages. A wildcard rewrite could
// return a successful homepage for a missing, private or unpublished path.
const rewrites = [];
for (const path of paths) {
  rewrites.push(`${path}index.html ${path} 200`);
  if (path !== "/") rewrites.push(`${path.slice(0, -1)} ${path} 200`);
}
if (rewrites.length > 2000 || rewrites.some(line => line.length > 1000)) {
  throw new Error("Alias list exceeds Cloudflare Pages static redirect limits");
}
writeFileSync(join(out, "_redirects"), rewrites.join("\n") + "\n");
console.log(`Built ${files.size + 1} files in dist/ with ${rewrites.length} internal rewrites.`);
