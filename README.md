# Miso

[misocooks.org](https://misocooks.org/) introduces Miso, the chef cat in Mise. The three recipes run entirely in the browser. This page has no API credentials, analytics scripts, or build step.

## Preview and publish

Run `python3 -m http.server 8000 --bind 127.0.0.1` from this folder and open [the local preview](http://127.0.0.1:8000/). Check the layout on mobile and desktop. Try swiping a photo, choosing a recipe with the arrow buttons, viewing the ingredients, and closing the dialog with Escape.

GitHub Pages publishes the repository root from `main`. Keep the `CNAME` file and `.nojekyll` in place. Namecheap is the registrar. Cloudflare provides authoritative DNS, with DNS-only A and AAAA records at the apex and a www CNAME to `ahoque32.github.io`. GitHub Pages serves HTTPS and redirects www to the apex.

## Assets

The character and dish photographs are from Mise. Store badges come from Apple and Google. The locally served [Fredoka](assets/fredoka-LICENSE.txt) and [Nunito](assets/nunito-LICENSE.txt) fonts include their SIL Open Font License files.
