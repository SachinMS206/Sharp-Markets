# Sharp Markets

**Every market, explained as it moves.** A real-time markets research platform: live prices, nine live hedge-fund-style signals, a tested quant library behind 20 interactive tools, and daily research written after every New York close.

[![CI](https://github.com/SachinMS206/Sharp-Markets/actions/workflows/ci.yml/badge.svg)](https://github.com/SachinMS206/Sharp-Markets/actions/workflows/ci.yml)
[![Live site](https://img.shields.io/badge/live-sachinms206.github.io%2FSharp--Markets-2448f0)](https://sachinms206.github.io/Sharp-Markets/)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-lightgrey)](LICENSE)

**Live site: https://sachinms206.github.io/Sharp-Markets/**

![Front page](docs/front-page.jpg)

## At a glance

| | |
|---|---|
| **Live data** | 12+ public feeds streamed or polled in the browser (Coinbase WebSocket, CFTC, Polymarket, Hyperliquid, Deribit, Wikimedia, US Treasury, mempool.space, DefiLlama, ECB, World Bank, TradingView) |
| **Signals** | 9 alternative-data readouts, each with a live figure, a plain-English reading and how funds use it |
| **Quant tools** | 11 calculators and 9 simulators, built on a pure-function library covered by unit tests |
| **Research** | Daily close note, chart of the day, central banks, recession watch, market history since 1929 |
| **Engineering** | No framework and no runtime dependencies; one build script; CI on every push; hosting cost £0 |
| **Pipeline** | An automated job researches each close and commits the new data, which redeploys the site |

## Signals: what the professionals watch, live

![Signals desk](docs/signals.jpg)

| Signal | What it measures | Source |
|---|---|---|
| Positioning | Speculators' net futures positions in 9 markets, as a 52-week percentile | CFTC Commitments of Traders |
| Prediction markets | Money-backed odds on the Fed, elections and data | Polymarket |
| Crypto leverage | Perpetual-futures funding rates (annualised) and open interest | Hyperliquid |
| Options and volatility | Bitcoin implied volatility (DVOL), put/call open-interest ratios | Deribit |
| Attention | Daily readers of pages such as "Recession" or "Nvidia", as a multiple of normal | Wikimedia pageviews |
| Crypto sentiment | Fear & Greed index with 120-day history | Alternative.me |
| US Treasury | Public debt, the Treasury cash account, average interest paid | US Treasury Fiscal Data |
| Bitcoin network | Hash rate, fees, next difficulty adjustment | mempool.space |
| Stablecoin liquidity | Dollar stablecoin supply and money locked by chain | DefiLlama |

Each feed is turned into a single comparable reading: a percentile, a multiple of its own median or an annualised rate. That is how crowding and extremes are judged, rather than raw levels.

![Positioning signal](docs/positioning.jpg)

## Quant library and tools

All maths lives in [`src/quant.js`](src/quant.js): pure functions with no DOM, tested in [`tests/quant.test.js`](tests/quant.test.js).

- **Black–Scholes–Merton** with dividend yield: prices and all Greeks. Tested against Hull's textbook example, put–call parity across parameter sets, and finite-difference Greeks.
- **Normal CDF to double precision** (Hart 1968 / West 2005), replacing the usual 7-digit approximation, after the Greek tests exposed the error.
- **Bonds**: price, Macaulay and modified duration, convexity; YTM by bisection, tested as an exact inverse of the price function.
- **Portfolio maths**: mean–variance statistics, risk contributions (sum to one), two-asset minimum-variance and maximum-Sharpe portfolios.
- **Risk**: parametric value at risk and expected shortfall; position sizing from a stop.
- **Valuation**: two-stage DCF with Gordon terminal value and a WACC × growth sensitivity grid.

![Black–Scholes pricer](docs/black-scholes.jpg)

**Simulators:** a day-by-day trading simulator with regime-switching volatility; Panic Test replays of the 2020 and 2007–09 crashes; Guess the Fed using real historical decisions; a Monte Carlo portfolio builder (1,000 paths, percentile fan); lump sum vs drip-feeding; Name the Crash; Recession Call; Your Fund (2-and-20 economics with investor flows); Higher or Lower on S&P 500 annual returns.

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[index.html<br/>router, charts, tools]
    RT[realtime.js<br/>Coinbase WebSocket, TradingView]
    SG[signals.js<br/>9 live feeds, 60 s refresh]
  end
  D[(data.js<br/>dated closes, notes, sources)] --> UI
  APIs[(Public APIs)] --> RT & SG
  J[Daily job after NY close] -- research, verify, commit data.js --> G[GitHub]
  G -- Pages deploy --> D
  G -- CI: build check, syntax, tests --> G
```

Key decisions:

- **Code and data are separate.** `data.js` holds every recorded figure with its date and source. The daily job edits only that file, so it can never break the site's code, and CI checks its integrity (sources resolve, chart anchors are ordered, Fed odds sum to 100%).
- **Real-time at zero cost.** All live data is fetched by the visitor's browser from public endpoints. There is no server or API key to run. Every endpoint was checked for browser (CORS) access, and feeds that failed, such as Binance and Yahoo, were replaced.
- **Graceful degradation.** Every live panel has a fallback that shows the last recorded close, so the page is never blank when a feed is blocked.
- **No framework.** Plain HTML, CSS and JavaScript, about 1,100 lines of source in `src/`. Charts, the router and the dot-matrix world map are hand-written; the build is one Python script.
- **Honest charts.** Recorded closes are drawn as circles; any path between them is modelled and says so.

## Project layout

```
src/           source: core (router, charts, map), quant, pages, tools, signals, realtime, careers
data.js        recorded figures, notes and sources (updated daily)
index.html     built site (generated by build.py)
tests/         quant unit tests and data integrity tests
.github/       CI workflow
docs/          screenshots
```

## Run it

```bash
python3 build.py              # build index.html from src/
node --test tests/*.test.js   # run the tests
python3 -m http.server        # open http://localhost:8000
```

## Also included

Careers desk for students: interview question bank, a two-minute mental-arithmetic drill, a mock interview, a recruiting calendar, a firms directory and a drag-and-drop application tracker.

## About

Built by **Sachin Misra-Sharp**, a university student working towards a career in quantitative finance. Contact: sachinmisrasharp727@gmail.com

*For information and education only. Not investment advice.*
