# Sharp Markets

**Markets, on the record.** What moved, and why, every trading day after the New York close.

Live site: https://sachinms206.github.io/Sharp-Markets/

Prices stream in the browser: crypto tick by tick from Binance (CoinGecko fallback every 60 s), and indices, yields, FX, commodities, the S&P 500 heatmap, news and the economic calendar through TradingView widgets. Research is written after every New York close.

A single-page markets research site with six desks:

- **Markets**: live markets, dashboards, Fed & rates, calendar, world exchanges (open/closed now), FX, companies
- **Research**: daily note, research library, chart of the day, central banks, recession watch, market history since 1929
- **Hedge Fund Data**: eight alternative-data screens (ships, satellites, jets, attention, predictions, positioning, insiders, power)
- **Tools**: 11 calculators (options payoff, Black–Scholes, bond price and duration, YTM, portfolio analyser, risk and correlation, efficient frontier, position sizing and VaR, DCF, compound growth, real return) and 9 simulators (trading simulator, panic test, name the crash, your fund, guess the Fed, portfolio builder, recession call, higher or lower, lump sum or drip)
- **Crypto**: where it trades, prices, bitcoin, derivatives, networks, stablecoins and DeFi
- **Careers**: interview prep and question bank, speed-arithmetic drill, mock interview, guide to breaking in, recruiting calendar, firms, application tracker

No framework, no build dependencies: plain HTML, CSS and JavaScript.

## Layout

| Path | What it is |
|---|---|
| `index.html` | The built site (generated, do not edit by hand) |
| `data.js` | Every figure, note and date the site shows. Updated after each close. |
| `src/` | Source: `style.css`, `core.js` (helpers, charts, maps, router), `pages.js`, `tools.js`, `careers.js`, `live.js`, `land.js` (world map mask) |
| `build.py` | Builds `index.html` from `src/` |
| `favicon.svg`, `og.png` | Tab icon and link-preview image |

## Working on it

```bash
python3 build.py          # rebuild index.html after changing src/
python3 build.py --test   # also writes test.html with data inlined, for opening locally
python3 -m http.server    # then open http://localhost:8000
```

## Data

`data.js` holds a dated snapshot of closing levels, each with a named source (see the Data sources page). On charts, circles are recorded closes; anything between them is modelled and labelled as such. Live panels (TradingView chart, CoinGecko crypto prices, Frankfurter/ECB currency rates) load on the hosted site.

A scheduled job refreshes `data.js` each weekday evening after the New York close and commits it here.

## Custom domain

1. Buy a domain (for example from Cloudflare, Namecheap or Porkbun).
2. In the repo: Settings → Pages → Custom domain → enter it. GitHub adds a `CNAME` file.
3. At your registrar add DNS records: for an apex domain, `A` records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`; for `www`, a `CNAME` to `sachinms206.github.io`.
4. Tick "Enforce HTTPS" once the certificate is issued, and change `SITE_URL` in `build.py`.

---
For information only. Not investment advice. © 2026 Sharp Markets.
