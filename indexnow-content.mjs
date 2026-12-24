// Build the expected markup from the public address in the checked-in page.
// Cloudflare supplies separate one-byte prefixes for the link and visible text.
function emailToken(address, prefix) {
  const key = Number.parseInt(prefix, 16);
  return prefix + Buffer.from(address).map(byte => byte ^ key).toString("hex");
}

export function matchesPublishedHtml(path, html, body) {
  if (body === html) return true;
  if (!["/support/", "/privacy/", "/terms/"].includes(path)) return false;

  const link = html.match(/<a href="mailto:([a-z0-9._+-]+@[a-z0-9.-]+)">\1<\/a>/);
  const href = body.match(/href="\/cdn-cgi\/l\/email-protection#([0-9a-f]{2})/);
  const text = body.match(/data-cfemail="([0-9a-f]{2})/);
  const marker = "<script>document.addEventListener(";
  if (!link || !href || !text || !html.includes(marker)) return false;

  // Pin the observed decoder and placement. Other edge changes must fail closed.
  const decoder = '<script data-cfasync="false" src="/cdn-cgi/scripts/5c5dd728/cloudflare-static/email-decode.min.js"></script>';
  const protectedLink = `<a href="/cdn-cgi/l/email-protection#${emailToken(link[1], href[1])}">` +
    `<span class="__cf_email__" data-cfemail="${emailToken(link[1], text[1])}">[email&#160;protected]</span></a>`;
  return body === html.replace(link[0], protectedLink).replace(marker, decoder + marker);
}
