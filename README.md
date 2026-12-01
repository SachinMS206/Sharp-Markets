# Sharp Markets

**Every market, explained as it moves.** A real-time markets research platform: live prices, nine live hedge-fund-style signals, my own trade ideas on what is mispriced, long-form research, and a tested quant library behind 20 interactive tools.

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
| **Trade ideas** | 11 pitches across rates, credit, FX, commodities, equities and crypto, grouped into four macro themes, with a house view on 15 asset classes, views on all 11 US sectors and 9 deep dives; each pitch has entry, target, stop, catalysts, risks, sizing and live tracking |
| **Research** | Deep dives, daily close note, chart of the day, 11 central banks with every rate gap, recession watch, market history since 1929 |
| **Engineering** | JavaScript front end, Python reference library and build; JS–Python cross-checked tests; CI on every push; hosting cost £0 |
| **Pipeline** | An automated job researches each close and commits the new data, which redeploys the site |

## Trade ideas: what I think is mispriced

| Idea | The mispricing | Structure |
|---|---|---|
| Long 10Y breakevens | Market prices 2.16% inflation for a decade while core PCE runs at 3.3% and headline at 3.8% | Long TIPS / short nominals, duration-matched |
| 5s30s steepener | 30Y pays only 58 bp over 5Y while debt grows ~$2.4tn a year | DV01-neutral curve trade |
| Long gold | Speculators' positioning near the 6th percentile with the Fed hike already priced | Outright, stop below the 15-month low |
| USD/JPY 160/163 call spread | A BoJ hike is expected to rescue the yen, but the Fed hikes first and the rate gap is unchanged; intervention caps the upside | Option spread priced with Garman–Kohlhagen |
| Bitcoin cash-and-carry | Leveraged longs pay ~11% a year in funding despite "Extreme Fear" | Long spot, short perpetual; live funding feed |
| Short Brent | War premium fading into a forecast 2027 surplus as Gulf supply recovers | Outright, stop above the recent range |
| HY over IG decompression | High-yield spreads near their widest since May 2025 while IG barely moves; CCC stress at a record | Long HY / short IG spread, duration-matched |
| Long Nifty 50 | Falling oil, a recovering rupee and light foreign positioning | Outright index |
| Short Nikkei/Topix ratio | Nikkei dominated by AI-exposed chip stocks; Topix carries the banks that gain from BoJ hikes | Pairs trade, beta-adjusted |
| Short EUR/GBP | UK has the highest policy rate in the G4 and is still rising | Outright FX |
| Copper 12,500/13,500 call spread | November's AI-demand scare pushed copper below what physical tightness in China supports | Option spread priced with Black-76 (low conviction) |

The book sits under a house view across 15 asset classes and overweight/neutral/underweight calls on every US sector. Each pitch states what would prove it wrong, is sized to a stated risk, and links to the deep-dive research behind it. P&L is tracked from the pitch date.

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

## Built with

- **JavaScript** (browser): the site, charts, live data feeds and the quant library behind the tools
- **Python**: a reference implementation of the quant library ([`python/quant.py`](python/quant.py)), the build script, and tests that cross-check the Python and JavaScript maths against each other
- **GitHub Actions** for CI, **GitHub Pages** for hosting
- **LLM-assisted development**: I used Claude (Anthropic) as a coding and research assistant. I directed the project, and the trade ideas are published as my own views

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
src/           source: core (router, charts, map), quant, pages, tools, signals, ideas, realtime
data.js        recorded figures, notes and sources (updated daily)
index.html     built site (generated by build.py)
python/        Python quant library (reference implementation)
tests/         JavaScript and Python unit tests, JS–Python cross-check, data integrity tests
.github/       CI workflow
docs/          screenshots
```

## Run it

```bash
python3 build.py              # build index.html from src/
node --test tests/*.test.js   # JavaScript tests
python3 -m unittest discover -s tests -p "test_*.py"   # Python tests and JS cross-check
python3 -m http.server        # open http://localhost:8000
```

## About

Built by **Sachin Misra-Sharp**, a university student working towards a career in quantitative finance. Contact: sachinmisrasharp727@gmail.com

*For information and education only. Not investment advice.*
