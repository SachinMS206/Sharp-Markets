"""Single-name credit monitor: equity-implied CDS spreads for a fixed universe.

    TIINGO_TOKEN=... python -m pipeline.credit --out .

For each name:
  * share prices and split factors from Tiingo (daily, end of day)
  * total liabilities and shares outstanding from SEC EDGAR company facts, used only from the
    date each filing was made public (no look-ahead)
  * equity volatility: 1,000-day realised volatility of daily log returns (adjusted closes), as in
    the CreditGrades technical document; the 1-year figure is reported alongside
  * risk-free rate: 5-year Treasury from history.json
  -> CreditGrades 1-10y CDS curve, default probabilities, equity-shock sensitivity.

These are MODEL-IMPLIED spreads, not traded CDS quotes. Banks and insurers are excluded:
their balance sheets are mostly customer liabilities, which the model would read as debt.
Writes credit.json and credit.js; if a name fails, its previous values are kept.
"""

from __future__ import annotations

import argparse
import json
import math
import os
import sys
import time
import urllib.request
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

from . import creditgrades as cg
from . import fundamentals as fu

UNIVERSE = [  # ticker, name, sector
    ("F", "Ford Motor", "Autos"), ("GM", "General Motors", "Autos"),
    ("T", "AT&T", "Telecoms"), ("VZ", "Verizon", "Telecoms"), ("LUMN", "Lumen Technologies", "Telecoms"),
    ("CHTR", "Charter Communications", "Cable & media"), ("CMCSA", "Comcast", "Cable & media"),
    ("NFLX", "Netflix", "Cable & media"),
    ("ORCL", "Oracle", "Technology"), ("INTC", "Intel", "Technology"), ("IBM", "IBM", "Technology"),
    ("AAPL", "Apple", "Technology"),
    ("BA", "Boeing", "Aerospace"), ("AAL", "American Airlines", "Airlines"), ("UAL", "United Airlines", "Airlines"),
    ("DAL", "Delta Air Lines", "Airlines"), ("CCL", "Carnival", "Leisure"), ("CZR", "Caesars Entertainment", "Leisure"), ("NCLH", "Norwegian Cruise Line", "Leisure"),
    ("CVS", "CVS Health", "Healthcare"), ("PFE", "Pfizer", "Healthcare"),
    ("MO", "Altria", "Consumer"), ("KHC", "Kraft Heinz", "Consumer"), ("M", "Macy's", "Retail"),
    ("KSS", "Kohl's", "Retail"), ("OXY", "Occidental Petroleum", "Energy"), ("DVN", "Devon Energy", "Energy"),
    ("XOM", "Exxon Mobil", "Energy"),
]
TENORS = (1, 3, 5, 7, 10)
VOL_WINDOW = 1000        # trading days: the CreditGrades technical document's choice; long windows stop a
                         # one-off rally or crash dominating the asset-volatility estimate
HIST_DAYS = VOL_WINDOW + 270
MAX_FILING_AGE = 200     # days; quarterly filers file every ~90
CAPTIVE = {"F", "GM"}  # liabilities include a captive finance arm's debt
SEC_UA = os.environ.get("SEC_UA") or "SharpMarkets research SachinMS206@users.noreply.github.com"


# ---------------------------------------------------------------- fetching
def _get_json(url: str, headers: dict | None = None, retries: int = 3):
    import gzip
    import urllib.error
    last = None
    for i in range(retries):
        try:
            h = {"User-Agent": SEC_UA, "Accept": "application/json", "Accept-Encoding": "gzip, deflate", **(headers or {})}
            req = urllib.request.Request(url, headers=h)
            with urllib.request.urlopen(req, timeout=40) as r:
                raw = r.read()
                if r.headers.get("Content-Encoding") == "gzip":
                    raw = gzip.decompress(raw)
                return json.loads(raw.decode("utf-8"))
        except urllib.error.HTTPError as e:
            body = e.read()
            try:
                body = gzip.decompress(body)
            except OSError:
                pass
            import re as _re
            txt = _re.sub(r"<[^>]+>", " ", body.decode("utf-8", "replace"))
            last = f"HTTP {e.code}: {' '.join(txt.split())[:300]}"
            if e.code in (401, 404):
                break
        except Exception as e:
            last = e
        time.sleep(1.5 * (i + 1))
    raise RuntimeError(f"GET failed: {url.split('token=')[0]}: {last}")


def cik_map() -> dict[str, str]:
    d = _get_json("https://www.sec.gov/files/company_tickers.json")
    return {v["ticker"].upper(): str(v["cik_str"]).zfill(10) for v in d.values()}


def tiingo_prices(ticker: str, start: date, token: str) -> list[dict]:
    url = (f"https://api.tiingo.com/tiingo/daily/{ticker}/prices?startDate={start.isoformat()}"
           f"&format=json&token={token}")
    return parse_tiingo(_get_json(url, {"Content-Type": "application/json"}))


def companyfacts(cik: str) -> dict:
    time.sleep(0.15)  # SEC fair-access: well under 10 requests a second
    return _get_json(f"https://data.sec.gov/api/xbrl/companyfacts/CIK{cik}.json")


# ---------------------------------------------------------------- parsing
def parse_tiingo(rows: list[dict]) -> list[dict]:
    out = []
    for r in rows:
        if r.get("close") is None or r.get("adjClose") is None:
            continue
        out.append({"date": r["date"][:10], "close": float(r["close"]), "adj": float(r["adjClose"]),
                    "split": float(r.get("splitFactor") or 1.0)})
    out.sort(key=lambda x: x["date"])
    return out


def _facts(doc: dict, taxonomy: str, tag: str, unit: str) -> list[dict]:
    try:
        return doc["facts"][taxonomy][tag]["units"][unit]
    except KeyError:
        return []


def parse_fundamentals(doc: dict) -> list[dict]:
    """Point-in-time (filed date) total liabilities and shares outstanding, oldest filing first.

    Liabilities: us-gaap Liabilities; if a filer does not report it, LiabilitiesAndStockholdersEquity
    minus total equity (incl. minority interest). Shares: dei EntityCommonStockSharesOutstanding
    (cover page), else us-gaap CommonStockSharesOutstanding. Only 10-K and 10-Q filings.
    """
    forms = ("10-K", "10-Q", "10-K/A", "10-Q/A")

    def by_filing(rows):
        best = {}
        for r in rows:
            if r.get("form") not in forms or "filed" not in r or "end" not in r:
                continue
            k = r["filed"]
            # within one filing keep the latest period end (the balance sheet date of that report)
            if k not in best or r["end"] > best[k]["end"]:
                best[k] = r
        return best

    liab = by_filing(_facts(doc, "us-gaap", "Liabilities", "USD"))
    # many filers stop tagging total Liabilities; derive it for every filing where it is missing
    tot = by_filing(_facts(doc, "us-gaap", "LiabilitiesAndStockholdersEquity", "USD"))
    eq = by_filing(_facts(doc, "us-gaap", "StockholdersEquityIncludingPortionAttributableToNoncontrollingInterest", "USD"))
    eq2 = by_filing(_facts(doc, "us-gaap", "StockholdersEquity", "USD"))
    for k, t in tot.items():
        if k in liab and liab[k]["end"] >= t["end"]:
            continue
        e = eq.get(k) if k in eq and eq[k]["end"] == t["end"] else eq2.get(k)
        if e and e["end"] == t["end"]:
            liab[k] = {**t, "val": t["val"] - e["val"]}
    shares = by_filing(_facts(doc, "dei", "EntityCommonStockSharesOutstanding", "shares")
                       or _facts(doc, "us-gaap", "CommonStockSharesOutstanding", "shares"))
    out = []
    share_dates = sorted(shares)
    for filed in sorted(liab):
        # shares reported in the same filing, else the latest reported on or before it
        prior = [d for d in share_dates if d <= filed]
        if not prior:
            continue
        sh = shares[prior[-1]]
        if sh["val"] <= 0:
            continue
        out.append({"filed": filed, "end": liab[filed]["end"], "liabilities": float(liab[filed]["val"]),
                    "shares": float(sh["val"]), "form": liab[filed]["form"]})
    return out


# ---------------------------------------------------------------- model inputs
def realised_vol(adj: list[float], window: int = VOL_WINDOW) -> float | None:
    if len(adj) < window + 1:
        return None
    x = adj[-(window + 1):]
    rets = [math.log(b / a) for a, b in zip(x, x[1:]) if a > 0 and b > 0]
    m = sum(rets) / len(rets)
    var = sum((r - m) ** 2 for r in rets) / (len(rets) - 1)
    return math.sqrt(var * 252)


def debt_per_share(fund: list[dict], prices: list[dict], on: str) -> tuple[float, dict] | None:
    """Liabilities / shares from the latest filing public by `on`, with shares adjusted for any
    split between the filing date and `on`."""
    avail = [f for f in fund if f["filed"] <= on]
    if not avail:
        return None
    f = avail[-1]
    split = 1.0
    for p in prices:
        if f["filed"] < p["date"] <= on:
            split *= p["split"]
    return f["liabilities"] / (f["shares"] * split), f


def rate_on(us5y: list[tuple[str, float]], on: str) -> float:
    v = [x for d, x in us5y if d <= on]
    y = (v[-1] if v else 4.0) / 100
    return math.log(1 + y)  # continuous


def build_name(prices: list[dict], fund: list[dict], us5y, days: int = 260) -> dict:
    """Spread history (5y, bp) for the last `days` sessions and the full snapshot for the latest."""
    hist = []
    for i in range(max(VOL_WINDOW + 1, len(prices) - days), len(prices)):
        on = prices[i]["date"]
        vol = realised_vol([p["adj"] for p in prices[:i + 1]])
        dps = debt_per_share(fund, prices, on)
        if vol is None or dps is None:
            continue
        f = cg.Firm(prices[i]["close"], vol, dps[0], rate_on(us5y, on))
        s = cg.cds_spread(f, 5.0)
        if math.isfinite(s):
            hist.append([on, round(s * 1e4, 1)])
    if not hist:
        raise ValueError("no usable dates")
    on = prices[-1]["date"]
    vol = realised_vol([p["adj"] for p in prices])
    D, filing = debt_per_share(fund, prices, on)
    age = (date.fromisoformat(on) - date.fromisoformat(filing["filed"])).days
    if age > MAX_FILING_AGE:
        raise ValueError(f"latest usable filing is {age} days old ({filing['filed']})")
    f = cg.Firm(prices[-1]["close"], vol, D, rate_on(us5y, on))
    snap = cg.summary(f)
    vol1y = realised_vol([p["adj"] for p in prices], 252)

    def chg(n):
        return round(hist[-1][1] - hist[-1 - n][1], 1) if len(hist) > n else None

    vals = [h[1] for h in hist]
    mu = sum(vals) / len(vals)
    sd = math.sqrt(sum((v - mu) ** 2 for v in vals) / max(1, len(vals) - 1))
    return {
        "date": on, "price": prices[-1]["close"], "eq_vol": round(vol, 4), "eq_vol_1y": round(vol1y, 4) if vol1y else None,
        "rate": round(rate_on(us5y, on), 5), "debt_ps": round(D, 2),
        "filing_age_days": age, "filing": {"form": filing["form"], "period_end": filing["end"], "filed": filing["filed"],
                   "liabilities_bn": round(filing["liabilities"] / 1e9, 1)},
        **snap,
        "chg_1d": chg(1), "chg_1w": chg(5), "chg_1m": chg(21),
        "z_1y": round((vals[-1] - mu) / sd, 2) if sd > 0 else None,
        "hi_1y": max(vals), "lo_1y": min(vals),
        "hist": hist,
    }


# ---------------------------------------------------------------- run
def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="python -m pipeline.credit")
    ap.add_argument("--out", default=".")
    a = ap.parse_args(argv)
    out = Path(a.out)
    token = os.environ.get("TIINGO_TOKEN", "").strip()
    try:
        prev = json.loads((out / "credit.json").read_text())
    except (OSError, ValueError):
        prev = {"names": {}}
    if not token:
        print("TIINGO_TOKEN not set: single-name credit skipped, previous file kept")
        return 0
    us5y = [(o[0], o[1]) for o in json.loads((out / "history.json").read_text())["series"]["us5y"]["obs"]]
    ciks = cik_map()
    start = date.today() - timedelta(days=int(HIST_DAYS * 1.47))
    names, status = {}, {}
    for tk, nm, sector in UNIVERSE:
        try:
            cik = ciks[tk]
            prices = tiingo_prices(tk, start, token)
            doc_cf = companyfacts(cik)
            fund = parse_fundamentals(doc_cf)
            names[tk] = {"name": nm, "sector": sector, "cik": cik, "captive": tk in CAPTIVE, **build_name(prices, fund, us5y)}
            try:
                names[tk]["fund"] = fu.metrics(doc_cf, names[tk]["date"], fund[-1]["liabilities"] if fund else None)
            except Exception as e:  # fundamentals are a bonus; never lose the name over them
                names[tk]["fund"] = {"error": str(e)[:120]}
            status[tk] = "ok"
            fd = names[tk].get("fund", {})
            print(f"ok   {tk:5} 5y {names[tk]['cds5_bp']:8.1f} bp  vol {names[tk]['eq_vol']:.2f}  "
                  f"D/S {names[tk]['debt_ps']:.1f}/{names[tk]['price']:.1f}  filing {names[tk]['filing']['filed']}  "
                  f"debt {fd.get('debt_bn')}bn EBITDA {fd.get('ebitda_bn')}bn netlev {fd.get('net_lev')} cov {fd.get('coverage')}")
        except Exception as e:
            status[tk] = f"failed: {e}"
            print(f"FAIL {tk:5} {e}", file=sys.stderr)
            if tk in prev.get("names", {}):
                names[tk] = {**prev["names"][tk], "stale": True}
    doc = {"generated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
           "model": {"name": "CreditGrades", "L_bar": cg.L_BAR, "lambda": cg.LAMBDA, "recovery": cg.RECOVERY,
                     "vol_window": VOL_WINDOW, "debt": "total liabilities per share, point-in-time by filing date"},
           "status": status, "names": names}
    (out / "credit.json").write_text(json.dumps(doc, separators=(",", ":")))
    (out / "credit.js").write_text("window.CREDIT=" + json.dumps(doc, separators=(",", ":")) + ";\n")
    ok = sum(1 for v in status.values() if v == "ok")
    print(f"{ok}/{len(UNIVERSE)} names ok")
    return 0 if ok >= len(UNIVERSE) // 2 else 1


if __name__ == "__main__":
    sys.exit(main())
