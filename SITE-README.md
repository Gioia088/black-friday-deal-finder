# Black Friday Deal Finder 2026

Entry for the make.fun bounty **"Build the best real Black Friday deal finder"**
(https://make.fun/bounty/black-friday-deal-finder-01) — $250 USDC, 20 paid places.
Entries close **Sunday Nov 29, 2026, 12:42 AM UTC (08:42 CST)**.

## What it is

A static site of **33 real Black Friday / Cyber Monday deals**, each with the
product, store, store link, sale price, usual price, and the time the price
was checked. Searchable and filterable by category, store, and discount, with
a "Really a deal?" verdict badge on every card.

- 7 Electronics · 6 Home & Kitchen · 7 Beauty · 7 Toys & Games · 6 Fashion
- 10 stores: Amazon, Best Buy, Walmart, Target, Dyson, Sephora, Ulta,
  KitchenAid, Adidas, Macy's
- 37% average discount · $2,989.41 total savings if you bought one of each ·
  biggest discount 70% (Cole Haan car coat, Macy's)

## How to run

No build step, no backend, no network requests. Just open `index.html` in a
browser (double-click it, or serve the folder with any static server, e.g.
`python3 -m http.server`).

## Files

- `index.html` — page structure
- `styles.css` — all styling (system fonts only, no external assets)
- `deals.js` — the 33 deals (product, store, category, sale/usual price,
  store link, check time, verification path, notes)
- `app.js` — rendering, search, category/store/discount filters, sorting,
  and the "Really a deal?" verdict logic
- `screenshots/` — desktop-all.png, desktop-top-deals.png (50%+ filter),
  phone-all.png — real renders of this code
- `deals-research.md` — the research log: every deal's source and check time,
  plus what was tried but not verified and left out

## How deals were verified

- **Store page first (Path A, 20 deals):** the store's own product page was
  opened and both the sale price and the usual/list price were read off it.
- **Roundup backup (Path B, 13 deals):** when the store page blocked
  automated checks (Amazon/Walmart bot walls, stale crawls), the same price
  was confirmed on a reputable roundup (Tom's Guide, CNN Underscored,
  Slickdeals, Digital Trends, MacRumors, DealNews). The card says so.
- **Nothing invented.** No price, discount, or link was guessed; all
  tracking/affiliate parameters were stripped from store URLs. Deals that
  could not be verified either way were excluded — see `deals-research.md`.

## "Really a deal?" verdict

Based on the discount off the usual price: 50%+ Excellent, 40–49% Great,
30–39% Good, 20–29% Solid, under 20% Modest. A small discount can still be
a real deal when a brand almost never discounts (Nintendo Switch 2 bundle,
new-release MacBook Neo) — those carry an explanatory note on the card.

## Caveats (honest)

- Prices were checked **Nov 27, 2026 (CST)** and can change or sell out;
  the site tells shoppers to confirm on the store page before buying.
- Adidas product pages were last crawled Nov 20–23 (sale runs through 11/28);
  the prices were re-confirmed against the live pages on Nov 27.
- VIZIO 58" TV: usual price $318 per Slickdeals; one other source listed
  $298 — the card notes the discrepancy.
- No affiliate links; the site earns nothing from clicks.
