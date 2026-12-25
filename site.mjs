// Public landing origin. The app, store links and campaign IDs have separate identities.
export const HOST = "wiskrchef.com";
export const ORIGIN = `https://${HOST}`;
// IndexNow requires this public verification file at the site root.
export const INDEXNOW_KEY = "3b433f09c4ce3180dbdb3d4988015341";

// The domain move: signals.mjs compares the two hosts and counts indexing time from this date.
export const PREVIOUS_HOST = "misocooks.org";
export const LIVE_SINCE = "2026-12-24";

// One record of who we are, so every generated page describes the same app.
// index.html is hand-written: check-site.mjs fails if its Organization differs.
export const ORG = {
  "@type": "Organization", "@id": `${ORIGIN}/#organization`,
  name: "Wiskr", alternateName: ["Wiskr: Cooking with Miso", "Wiskr Chef"], legalName: "Digital Dojo LLC",
  description: "Maker of Wiskr: Cooking with Miso, the cooking app with Miso, the AI chef cat.",
  disambiguatingDescription: "Formerly called Mise. Not connected with Wiskr: Home Chef, a separate app from another developer.",
  url: `${ORIGIN}/`, logo: `${ORIGIN}/assets/miso.png`,
  sameAs: [
    "https://apps.apple.com/us/app/id6843461683",
    "https://play.google.com/store/apps/details?id=com.renderwise.mise",
    "https://renderwiseai.com",
    "https://www.instagram.com/wiskrchef/",
    "https://www.linkedin.com/company/wiskrchef/",
    "https://x.com/wiskrchef",
    "https://www.youtube.com/@wiskrchef",
    "https://www.indiehackers.com/product/miso-cooks",
    "https://www.producthunt.com/products/mise-by-miso-cooks",
  ],
};
