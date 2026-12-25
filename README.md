# MITTIVERSE

A playable 3D Indian farming world and website, powered by Takoyama Plant Science. Plain HTML, CSS and JavaScript modules, no build step.

Run it: `python3 -m http.server` in this folder, then open `http://localhost:8000`.

| Path | What it does |
|---|---|
| `js/world.js` | Terrain, river, roads, sky, seasons, weather, village and the six farms |
| `js/props.js` | Every model (people, animals, tractors, buildings, plants), made in code. No bought or copied assets |
| `js/stage.js` | Camera, touch and keyboard input, walking, tractor, the player's field, caravan, film |
| `js/main.js` | Website, game controls and panels |
| `js/farms.js`, `js/text.js` | Farmers, needs, crops, quiz and all text in Hinglish, Hindi and English |
| `js/catalogue.js` | Generated from Takoyama's own `data.js` by `tools/build-catalogue.mjs`. Never edit by hand |
| `js/state.js` | Progress saved in the visitor's browser |
| `sw.js`, `manifest.webmanifest` | Installable app and offline use, active once the site is on its own https address |

Live address: https://takoyamaplantscience.online (GitHub Pages, from `main`; domain set in `CNAME`). When any file changes, raise the version in `sw.js` so installed apps update.

## Status
- Working: the 3D world, field, tractor, walking, caravan, titles, learning games, seed catalogue with links to Takoyama, WhatsApp enquiry, child mode, light mode without 3D.
- Sample: the six farmers are fictional. Hearts and credits are game points on one device.
- Not built: login, verified farmers, real contributions, live multiplayer, embedded Google Maps, native store apps.

`vendor/` holds three.js (MIT licence).
