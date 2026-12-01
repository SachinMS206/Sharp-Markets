# Sharp Markets

**Every market, explained as it moves.** A real-time markets research platform: live prices, nine live hedge-fund-style signals, my own trade ideas on what is mispriced, long-form research, and a tested quant library behind 20 interactive tools.

[![CI](https://github.com/SachinMS206/Sharp-Markets/actions/workflows/ci.yml/badge.svg)](https://github.com/SachinMS206/Sharp-Markets/actions/workflows/ci.yml)
[![Live site](https://img.shields.io/badge/live-sachinms206.github.io%2FSharp--Markets-2448f0)](https://sachinms206.github.io/Sharp-Markets/)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-lightgrey)](LICENSE)

**Live site: https://sachinms206.github.io/Sharp-Markets/** · [Narrated two-minute tour](media/tour.mp4)

![Front page](docs/front-page.jpg)

## At a glance

| | |
|---|---|
| **Live data** | 12+ public feeds streamed or polled in the browser (Coinbase WebSocket, CFTC, Polymarket, Hyperliquid, Deribit, Wikimedia, US Treasury, mempool.space, DefiLlama, ECB, World Bank, TradingView) |
| **Signals** | 9 alternative-data readouts, each with a live figure, a plain-English reading and how funds use it |
| **Quant tools** | 11 calculators and 9 simulators, built on a pure-function library covered by unit tests |
| **Trade ideas** | 11 pitches with a verifiable track record (hashed terms, first-commit proof, daily marks in R); across rates, credit, FX, commodities, equities and crypto, grouped into four macro themes, with a house view on 15 asset classes, views on all 11 US sectors and 9 deep dives; each pitch has entry, target, stop, catalysts, risks, sizing and live tracking |
| **Research** | Deep dives, daily close note, chart of the day, 11 central banks with every rate gap, recession watch, market history since 1929 |
| **Quality** | Zero axe-core accessibility violations (WCAG 2 A/AA) across all 101 pages in light and dark mode; Lighthouse desktop performance 99, accessibility 100, SEO 100; no horizontal overflow at 375 px |
| **Engineering** | JavaScript front end, Python reference library and build; JS–Python cross-checked tests; CI on every push; hosting cost £0 |
| **Data pipeline** | Python package (standard library only) that fetches 33 daily series from FRED and Coinbase, validates them (order, range, future dates, jumps, staleness), derives changes and spreads, and is committed by GitHub Actions twice each weekday; 21 offline unit tests |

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

## Data pipeline

[![Data pipeline](https://github.com/SachinMS206/Sharp-Markets/actions/workflows/data.yml/badge.svg)](https://github.com/SachinMS206/Sharp-Markets/actions/workflows/data.yml)

`pipeline/` is a small Python package that keeps the site's market data honest:

```
fetch (FRED CSV, Coinbase candles) -> validate -> derive -> write history.json / history.js -> commit
```

- **33 series**: S&P 500, Nasdaq, Dow, VIX; the Treasury curve (1M to 30Y, 11 maturities), 10-year TIPS and breakevens; ICE BofA high-yield and investment-grade spreads; EUR, GBP, JPY and INR against the dollar; Brent and WTI; bitcoin, ether, Solana, XRP and BNB; the Nikkei 225; and gold through PAX Gold, a token backed by allocated London bars. About 7,700 observations a run.
- **Validation before publishing**: dates strictly increasing, values inside a plausible band, no future-dated observations, one-day jumps and stale feeds flagged. A series that fails keeps its last good copy, so one bad feed never blanks the site.
- **Derived figures**: daily and month-to-date changes (per cent for prices, points for yields), the yield curve, 10Y−2Y, 10Y−3M and breakeven inflation.
- **Scheduled** in [`.github/workflows/data.yml`](.github/workflows/data.yml) at 06:40 and 22:40 UTC on weekdays. It runs its own tests first and commits only when the data changed. Each run writes a summary table to the Actions page.
- **On the site**, real daily closes replace the modelled chart paths, the yield curve and spreads are computed from the latest Treasury data, and any recorded figure older than the pipeline's observation is replaced. The [Data pipeline page](https://sachinms206.github.io/Sharp-Markets/#data) shows every series, its source, its latest date and whether it passed.

```bash
python -m pipeline --out .        # fetch, validate and write history.json / history.js
python -m pipeline --check-only   # fetch and validate only
python -m unittest tests.test_pipeline -v
```

Not covered yet: the dollar index, silver, copper, Topix, Nifty and European indices, which have no free official daily feed (Stooq was tried and blocks automated access). They are recorded from dated news sources and shown with their date.

## Research layer

`python -m pipeline.research` builds four pieces of research on top of the daily data. All of it is standard-library Python, tested in [`tests/test_research.py`](tests/test_research.py), and rerun by GitHub Actions with the pipeline.

| | What it does | On the site |
|---|---|---|
| **Pitch ledger** | Every trade pitch's terms (direction, date, entry, target, stop) are hashed with SHA-256 and registered with the commit that first published them in [`ledger/ideas.json`](ledger/ideas.json). [`tests/ledger.test.js`](tests/ledger.test.js) fails the build if a published pitch changes. Pitches with FRED inputs are marked daily in R (P&L divided by the risk taken). | [Track record](https://sachinms206.github.io/Sharp-Markets/#iv-record) |
| **Curve model** | Nelson–Siegel fit of 11 Treasury maturities every day (Diebold–Li decay), rich/cheap residuals, and PCA of a year of daily changes with a hand-written Jacobi eigen-solver: level, slope and curvature explain about 95% of moves. | [Curve lab](https://sachinms206.github.io/Sharp-Markets/#curve-lab) |
| **Backtests** | Systematic versions of the steepener and credit pitches on FRED data since 1990: next-day execution, costs, in- and out-of-sample split, drawdowns and the deflated Sharpe ratio. None of the four rules survives costs, and the hiking-cycle test shows the main risk to the steepener. | [Backtests](https://sachinms206.github.io/Sharp-Markets/#backtests) |
| **Event study** | Every FOMC decision and CPI release since 2021 (official Fed and BLS dates): moves are 1.6–1.8× normal in the 2-year, and a 10 bp hawkish surprise has meant roughly a 0.5% fall in the S&P 500, while on ordinary days stocks and yields rise together. | [Event study](https://sachinms206.github.io/Sharp-Markets/#events) |

**NQ High/Low of Day levels** now live in their own repository, [NQ-High-Low-Indicator](https://github.com/SachinMS206/NQ-High-Low-Indicator). It is a pre-registered intraday model for Nasdaq-100 futures, tested once out of sample on 2020–2026.

**Working paper:** [When yields rise, stocks fall, but only on policy days](papers/policy-day-sign-flip.pdf), a three-page write-up of the event study with robustness checks by year, limitations and trading implications ([web version](https://sachinms206.github.io/Sharp-Markets/#paper), recomputed as new events arrive).

Also new: a live **options volatility surface** from Deribit's full BTC and ETH chains (smiles, term structure, 25-delta risk reversals and butterflies, Breeden–Litzenberger risk-neutral density; maths tested in [`tests/vol.test.js`](tests/vol.test.js)), a **market-making game** against noise and informed traders, a **timed mental-maths and sequences trainer** in the style of trading-firm tests, and **one-page printable pitch sheets** with PDFs as pitched in [`pitches/`](pitches).

## Desk layer: trades as they would be run

| | What it does | On the site |
|---|---|---|
| **Execution tickets** | Every pitch turned into the trade a desk would put on, sized to a $100,000 risk budget: instruments and sizes, DV01- and CS01-neutral hedge ratios from the bond library, option Greeks from the pricing library, and the carry the position earns or pays. | Each pitch page |
| **Book risk** | The pitches run as one portfolio on a year of daily pipeline data: volatility, parametric and historical VaR, expected shortfall, correlation, each pitch's share of risk, and scenario P&L for a hawkish policy day (using event-day betas), an equity sell-off and an oil spike. ([`pipeline/book.py`](pipeline/book.py)) | [Book risk](https://sachinms206.github.io/Sharp-Markets/#book-risk) |
| **Carry and forwards** | Three-month carry and roll-down for every maturity, and the forward rates the curve prices, from the daily Nelson–Siegel fit. | [Curve lab](https://sachinms206.github.io/Sharp-Markets/#cl-carry) |
| **Stock–bond correlation** | Rolling 3- and 12-month correlation of US equities and 10-year Treasuries since 1990, with regime spans. ([`pipeline/stockbond.py`](pipeline/stockbond.py)) | [Stock–bond](https://sachinms206.github.io/Sharp-Markets/#stock-bond) |
| **Credit** | ICE BofA rating ladder (AAA to CCC), spread curve by maturity, quality cliffs, US/Europe/EM, Fed excess bond premium, lending standards and delinquencies. ([`pipeline/credit_macro.py`](pipeline/credit_macro.py)) |
| **Credit monitor** | Equity-implied (CreditGrades) 1–10y CDS curves for 28 names from Tiingo prices and point-in-time SEC filings, re-priced every 15 minutes in US hours; dated agency ratings, a spread-vs-rating mispricing screen and research ideas. Model-implied, not traded quotes. ([`pipeline/creditgrades.py`](pipeline/creditgrades.py), [`pipeline/credit.py`](pipeline/credit.py)) |
| **Term premium** | Kim–Wright decomposition of Treasury yields into expected short rates and term premium (Federal Reserve Board via FRED). ([`pipeline/markets_extra.py`](pipeline/markets_extra.py)) |
| **Volatility curve** | Cboe VIX9D, VIX, VIX3M, VIX6M; VIX/VIX3M inversion history. |
| **Treasury auctions** | Latest 2–30y coupon auctions from TreasuryDirect: bid-to-cover and dealer/indirect shares against recent averages. |
| **Morning call** | A 60-second read before the European open, rewritten automatically each weekday morning from overnight news and the site's data. | [Morning call](https://sachinms206.github.io/Sharp-Markets/#morning-call) |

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
- **Python data pipeline**: fetching, validation and scheduling of the market data (see above)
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
  H[(history.js<br/>26 validated daily series)] --> UI
  APIs[(Public APIs)] --> RT & SG
  P[Python pipeline<br/>GitHub Actions, twice a weekday] -- fetch FRED + Coinbase, validate, commit --> G[GitHub]
  J[Daily research job] -- notes, central banks, dated figures --> G
  G -- Pages deploy --> D
  G -- CI: build check, syntax, tests --> G
```

Key decisions:

- **Code and data are separate.** `data.js` holds every recorded figure with its date and source. The daily job edits only that file, so it can never break the site's code, and CI checks its integrity (sources resolve, chart anchors are ordered, Fed odds sum to 100%).
- **Real-time at zero cost.** All live data is fetched by the visitor's browser from public endpoints. There is no server or API key to run. Every endpoint was checked for browser (CORS) access, and feeds that failed, such as Binance and Yahoo, were replaced.
- **Graceful degradation.** Every live panel has a fallback that shows the last recorded close, so the page is never blank when a feed is blocked.
- **No framework.** Plain HTML, CSS and JavaScript, about 1,100 lines of source in `src/`. Charts, the router and the dot-matrix world map are hand-written; the build is one Python script.
- **Real data first.** Charts use the pipeline's real daily closes. The few series without a free official feed show recorded closes as circles, and any path between them is labelled as modelled.
- **Fail safe.** A pipeline series that fails validation keeps its last good copy; a recorded figure is only replaced by a newer official observation.

## Project layout

```
src/           source: core (router, charts, map), quant, pages, tools, signals, ideas, realtime
data.js        recorded figures, notes and sources (updated daily)
pipeline/      Python data pipeline and research layer: sources, checks, curve model, backtests, events, ledger
ledger/        register of published pitches (hashed terms, first commit)
pitches/       one-page PDF pitch sheets, as pitched
history.js     pipeline output loaded by the site (history.json: same data, raw)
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
