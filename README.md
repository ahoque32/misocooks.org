# Miso

[misocooks.org](https://misocooks.org/) introduces Miso, the chef cat in Mise. Its welcome screen shares the artwork, copy, and layout of [Mise for the web](https://mise.renderwiseai.com/first). The three recipes run entirely in the browser in English, Spanish, and French. This page uses Google Analytics and has no API credentials. The page loads minified copies of `style.css`, `landing.js` and `preview.js`. After editing any of them, run `./minify.sh` (needs Node; it fetches a pinned esbuild from npm) and bump the `?v=` query on the three tags in `index.html` so browsers fetch the new files.

## App links

Get started opens `https://mise.renderwiseai.com/first?start=1`. Cuisine links add a code such as `&cuisine=mx` from the supported list in the app. Only the app handles sign-in or saves cooking preferences. The site remembers the selected language locally. Visitors can open, swipe, and read all three recipes without an account.

Keep the cuisine codes, translations, illustrations, and layout aligned with the Mise app’s `apps/app/src/components/landing` and `apps/app/public/meet-miso` directories. The recipe preview and FAQ are specific to this site.

## Preview and publish

Run `python3 -m http.server 8000 --bind 127.0.0.1` from this folder and open [the local preview](http://127.0.0.1:8000/). Check the layout on mobile and desktop. Try swiping a photo, choosing a recipe with the arrow buttons, viewing the ingredients, and closing the dialog with Escape.

GitHub Pages publishes the repository root from `main`. Keep the `CNAME` file and `.nojekyll` in place. Namecheap is the registrar. Cloudflare provides authoritative DNS, with DNS-only A and AAAA records at the apex and a www CNAME to `ahoque32.github.io`. GitHub Pages serves HTTPS and redirects www to the apex.

## Assets

The character and dish photographs are from Mise. Store badges come from Apple and Google. The page uses locally served [Nunito](assets/nunito-LICENSE.txt). The original share image uses [Fredoka](assets/fredoka-LICENSE.txt). Both fonts use the SIL Open Font License. The cuisine flags come from [flag-icons](assets/flags/LICENSE.txt) under the MIT license.
