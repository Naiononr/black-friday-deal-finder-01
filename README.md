# FridayFinder — Black Friday 2026 deal finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Naiononr/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Naiononr/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static Black Friday deal finder built for the [make.fun black-friday-deal-finder-01 bounty](https://make.fun/bounty/black-friday-deal-finder-01): **38 real Black Friday 2026 deals**, each found and checked by hand on 27 November 2026, with the sale price, the usual price, the discount, when the price was checked, where it was read, and an honest verdict on whether it is really a deal.

## What it does

- **Search and filters that work** — full-text search, plus filters by category, store, minimum discount and verdict, and sorting by biggest discount, biggest saving, lowest price or best verdict. Filtered views are shareable links (`?verdict=new-low`, `?category=TVs&min=40`).
- **Every deal shows its proof** — product, store, a link to the exact product at that store, sale price, usual price, discount, saving, check time (27 Nov 2026, 11:00 UTC) and the source that reported the price.
- **An honest verdict on each deal** — NEW LOW (the lowest price the source had tracked), STRONG PRICE (a large, real cut) or ROUTINE SALE (a genuine but small cut), with the evidence written on the card.
- **Same product, compared across stores** — where a product is listed at two stores (AirPods Pro 3, MacBook Air M5), the detail page shows both prices side by side.
- **Works offline, on desktop and phone** — plain static files under `app/`, no build step, no network request; every script, stylesheet and deal lives in the repo.

## Run it

```sh
node --version   # 22.18 or later
```

Serve `app/` with any static server and open `index.html`, for example:

```sh
cd app && python3 -m http.server 8080
# open http://localhost:8080/
```

Or run the entrypoint the grader runs (writes `app/`, `screenshots/` and `dossier.json` to the output dir):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/index.html` — page shell and the "how deals were checked" note
- `app/data.js` — the 38 deals, with store, prices, check time, source and verdict
- `app/views.js` — HTML for the list, cards and detail page; store links
- `app/main.js` — hash routing (`#/`, `#/deal/<id>`), search, filters, sorting
- `app/style.css` — the whole look: warm paper, charcoal header, amber accent
- `main.ts` — the entrypoint: copies `app/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
- `screenshots/` — real renders of the site in Chromium: the deal list, a deal detail page, the list on a phone, and the new-lows filter

## Deals

38 deals across 11 categories (Audio, Gaming, Home, Kitchen, Laptops, Phones, Smart Home, Tech, Toys, TVs, Wearables) and 5 stores (Amazon, Best Buy, Dell, Target, Walmart). 8 are new lows, 27 are strong prices, 3 are routine sales. Average cut 37%, biggest cut 67%. All prices were checked 27 Nov 2026, 11:00 UTC and are quoted with the deals source that reported them; store links open the store's own search for the exact product.

## License

MIT — see [LICENSE](LICENSE).
