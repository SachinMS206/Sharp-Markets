"""Intraday re-pricing of the credit monitor, every 15 minutes in US trading hours.

    TIINGO_TOKEN=... python -m pipeline.credit_live --out live

Volatility and debt per share barely move within a day, so the only fresh input is the share
price. One batched Tiingo IEX request fetches all names plus the main credit ETFs (HYG, JNK,
LQD); each name's CreditGrades curve is re-priced from the inputs in credit.json.
Writes live/credit_live.json, which the site reads from the `live-data` branch.
"""

from __future__ import annotations

import argparse
import json
import math
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

from . import creditgrades as cg
from .credit import _get_json

ETFS = {"HYG": "iShares iBoxx $ High Yield Corporate Bond", "JNK": "SPDR Bloomberg High Yield Bond",
        "LQD": "iShares iBoxx $ Investment Grade Corporate Bond"}


def parse_iex(rows: list[dict]) -> dict[str, dict]:
    out = {}
    for r in rows:
        tk = (r.get("ticker") or "").upper()
        last = r.get("tngoLast") or r.get("last") or r.get("mid")
        prev = r.get("prevClose")
        if not tk or not last or not prev:
            continue
        out[tk] = {"last": float(last), "prev": float(prev), "ts": r.get("timestamp") or r.get("lastSaleTimestamp")}
    return out


def reprice(name: dict, last: float) -> dict:
    f = cg.Firm(last, name["eq_vol"], name["debt_ps"], name.get("rate", math.log(1.04)))
    c = cg.curve(f)
    s5 = c[5] * 1e4
    return {"px": round(last, 2), "px_chg_pct": round((last / name["price"] - 1) * 100, 2),
            "cds5_bp": round(s5, 1), "chg_bp": round(s5 - name["cds5_bp"], 1),
            "cds_bp": {str(k): round(v * 1e4, 1) for k, v in c.items()},
            "pd5": round(cg.default_prob(f, 5.0), 4)}


def build(credit: dict, quotes: dict[str, dict], now: datetime) -> dict:
    names = {}
    for tk, n in credit.get("names", {}).items():
        q = quotes.get(tk)
        if not q or n.get("stale"):
            continue
        try:
            names[tk] = {**reprice(n, q["last"]), "ts": q["ts"]}
        except (ValueError, KeyError, ZeroDivisionError):
            continue
    etfs = {tk: {"name": nm, "last": round(quotes[tk]["last"], 2),
                 "chg_pct": round((quotes[tk]["last"] / quotes[tk]["prev"] - 1) * 100, 2), "ts": quotes[tk]["ts"]}
            for tk, nm in ETFS.items() if tk in quotes}
    stamps = [q["ts"] for q in quotes.values() if q.get("ts")]
    return {"generated": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "quotes_asof": max(stamps) if stamps else None,
            "close_date": next(iter(credit.get("names", {}).values()), {}).get("date"),
            "names": names, "etfs": etfs}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="python -m pipeline.credit_live")
    ap.add_argument("--out", default="live")
    ap.add_argument("--credit", default="credit.json")
    a = ap.parse_args(argv)
    token = os.environ.get("TIINGO_TOKEN", "").strip()
    if not token:
        print("TIINGO_TOKEN not set")
        return 0
    credit = json.loads(Path(a.credit).read_text())
    tickers = list(credit["names"]) + list(ETFS)
    rows = _get_json(f"https://api.tiingo.com/iex/?tickers={','.join(tickers)}&token={token}",
                     {"Content-Type": "application/json"})
    quotes = parse_iex(rows)
    doc = build(credit, quotes, datetime.now(timezone.utc))
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    (out / "credit_live.json").write_text(json.dumps(doc, separators=(",", ":")))
    print(f"{len(doc['names'])}/{len(credit['names'])} names, {len(doc['etfs'])} ETFs, quotes as of {doc['quotes_asof']}")
    for tk, v in sorted(doc["names"].items(), key=lambda kv: -abs(kv[1]["chg_bp"]))[:5]:
        print(f"  {tk:5} {v['cds5_bp']:8.1f} bp ({v['chg_bp']:+.1f} vs close), shares {v['px_chg_pct']:+.2f}%")
    return 0 if doc["names"] else 1


if __name__ == "__main__":
    sys.exit(main())
