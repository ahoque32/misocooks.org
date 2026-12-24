// Offline regression fixtures only. Importing the submission CLI would run it.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { matchesPublishedHtml } from "./indexnow-content.mjs";

const read = path => readFileSync(new URL("." + path + "index.html", import.meta.url), "utf8");
const original = '<a href="mailto:admin@renderwise.net">admin@renderwise.net</a>';
// Captured from /support/. The href and text use different prefixes.
const protectedLink = '<a href="/cdn-cgi/l/email-protection#88e9ece5e1e6c8faede6ecedfaffe1fbeda6e6edfc">' +
  '<span class="__cf_email__" data-cfemail="543530393d3a1426313a303126233d27317a3a3120">[email&#160;protected]</span></a>';
const decoder = '<script data-cfasync="false" src="/cdn-cgi/scripts/5c5dd728/cloudflare-static/email-decode.min.js"></script>';
const inject = html => html.replace(original, protectedLink).replace("<script>document.", decoder + "<script>document.");

for (const path of ["/support/", "/privacy/", "/terms/"]) {
  test(path + " accepts exact HTML and only the verified email transformation", () => {
    const html = read(path);
    const served = inject(html);
    assert.notEqual(served, html);
    assert(matchesPublishedHtml(path, html, html));
    assert(matchesPublishedHtml(path, html, served));
    for (const bad of [
      served.replace("#88e9", "#88ea"), served.replace("543530", "543531"),
      served.replace("543530", "54353"), served.replace("protected]", "locked]"),
      served.replace(decoder, ""), served.replace(decoder, decoder + decoder),
      served.replace(decoder, "").replace("</footer>", decoder + "</footer>"),
      served.replace(decoder, "").replace("</body>", decoder + "</body>"),
      served.replace(decoder, "") + decoder, served.replace("/cdn-cgi/scripts/", "/other/"),
      served.replace(protectedLink, original), served.replace("<h1>", "<h1>Old "),
      served.replace('rel="canonical"', 'rel="other"'), served + "<script>changed()</script>",
    ]) {
      assert.notEqual(bad, served);
      assert.equal(matchesPublishedHtml(path, html, bad), false);
    }
    const changed = html.replaceAll("admin@renderwise.net", "new@example.org");
    assert.equal(matchesPublishedHtml(path, changed, served), false);
  });
}

test("other paths retain exact comparison", () => {
  const html = read("/support/");
  assert.equal(matchesPublishedHtml("/", html, inject(html)), false);
  const home = read("/");
  assert(matchesPublishedHtml("/", home, home));
  assert.equal(matchesPublishedHtml("/", home, home + decoder), false);
});
