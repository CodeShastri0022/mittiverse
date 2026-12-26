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
| `js/bharat.js` | Bharat Yatra: the Earth, the 3D relief map of India, and playing inside a tehsil |
| `js/ilaka.js` | Builds one tehsil's landscape from its terrain patch and region |
| `js/yatra.js`, `js/desh.js` | Tickets, tasks, passport and panels; what grows in each state |
| `bharat/` | Baked map data: relief, borders, and 3,210 tehsils and blocks with a small terrain patch each. Made by `tools/build-bharat.py` from files downloaded beforehand (its `D` path) |
| `js/state.js` | Progress saved in the visitor's browser |
| `sw.js`, `manifest.webmanifest` | Installable app and offline use |

Live address: https://takoyamaplantscience.online (GitHub Pages, from `main`; domain set in `CNAME`). When any file changes, raise the version in `sw.js` so installed apps update.

## KHETRA

Live at https://takoyamaplantscience.org. `khetra/` is the farm-building game (V4 of the brief): own home, garage, crops, mandi orders and Mitti Coins. It reuses `js/` and `vendor/` from the main site. The game's name is set once, in `BRAND` in `khetra/js/data.js`.

- Working: 10 crops with real-time growth, 8 homes, 9 outfits, 11 tractor parts, 33 things to place, 4 land sizes, mandi orders, driving, daily tasks, quiz, medals, farm link for friends, links to the matching Takoyama varieties.
- Demo: Mitti Tokens. The packs show proposed prices and cannot be bought. The league is one player and 99 computer farms, labelled "Computer".
- Not built: accounts, a server-side economy, payments, live play with friends, a league of real players. Progress lives in the browser and can be edited by its owner, so it must not carry real value.

## Status
- Working: Bharat Yatra (one shared tehsil a day, one free ticket a day, four tasks, passport for 36 states and UTs, postcard, flat map without 3D), the 3D world, field, tractor, walking, caravan, titles, learning games, seed catalogue with links to Takoyama, WhatsApp enquiry, child mode, light mode without 3D.
- Sample: the six farmers are fictional. Hearts and credits are game points on one device.
- Planned, not for sale: Yatra Pass. No price is set and no payment exists.
- Not built: login, verified farmers, real contributions, live multiplayer, embedded Google Maps, native store apps.

## Data and licences
| Data | Source | Terms |
|---|---|---|
| Heights | AWS Terrain Tiles | SRTM and GMTED2010 courtesy of the U.S. Geological Survey; ETOPO1, NOAA |
| State and district outlines | OpenStreetMap contributors | ODbL |
| Tehsil and block names and positions | GeoNames postal data | CC BY 4.0. Positions are approximate |
| 3D models | Made in code for this project | Original |
| three.js in `vendor/` | three.js authors | MIT |

The relief follows real height data, exaggerated for play. Villages, fields and people are imagined. This is not an official map.
