"""Intraday quotes for every market on the site, every 10 minutes on weekdays.

    python -m pipeline.markets_live --out live

One small request per instrument to Yahoo Finance's public chart endpoint (no key), with
Stooq's CSV quote as a fallback for the instruments it carries. Each quote is checked
(positive, finite, a plausible day change, not stale) before it is written.
Writes live/markets_live.json, which the site reads from the `live-markets` branch and
overlays on the recorded closes; crypto and gold stream in the browser from Coinbase instead.
"""

from __future__ import annotations

import argparse
import json
import math
import sys
import time
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

UA = "Mozilla/5.0 (compatible; SharpMarkets/1.0; +https://sachinms206.github.io/Sharp-Markets/)"

# site instrument id -> Yahoo symbol
YAHOO = {
    "spx": "^GSPC", "ccmp": "^IXIC", "indu": "^DJI", "ndx": "^NDX", "sox": "^SOX", "vix": "^VIX",
    "rut": "^RUT", "sensex": "^BSESN", "nifty": "^NSEI", "nikkei": "^N225", "topix": ("^TOPX", "998405.T"),
    "stoxx": "^STOXX", "dax": "^GDAXI", "cac": "^FCHI",
    "us10y": "^TNX", "us30y": "^TYX",
    "dxy": "DX-Y.NYB", "eurusd": "EURUSD=X", "gbpusd": "GBPUSD=X", "usdjpy": "JPY=X", "usdinr": "INR=X",
    "silver": "SI=F", "brent": "BZ=F", "wti": "CL=F",
}
# fallback: site id -> Stooq symbol (no previous close in this endpoint, so no day change)
STOOQ = {"topix": "^tpx", "spx": "^spx", "indu": "^dji", "ndx": "^ndx", "nikkei": "^nkx", "dax": "^dax", "cac": "^cac",
         "eurusd": "eurusd", "gbpusd": "gbpusd", "usdjpy": "usdjpy", "silver": "xagusd"}
RATES = {"us10y", "us30y"}
LABEL = {"us10y": "US 10-year yield (CBOE ^TNX)", "us30y": "US 30-year yield (CBOE ^TYX)",
         "silver": "Silver futures (COMEX, front month)", "brent": "Brent futures (ICE, front month)",
         "wti": "WTI futures (NYMEX, front month)"}
MAX_DAY_MOVE = 25.0          # per cent; anything larger is treated as a bad print
MAX_AGE_S = 4 * 86400        # a quote older than four days is stale (covers weekends and holidays)


def _get(url: str, retries: int = 2, pause: float = 1.5) -> str:
    err = None
    for k in range(retries + 1):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
            with urllib.request.urlopen(req, timeout=20) as r:
                return r.read().decode("utf-8", "replace")
        except Exception as e:  # noqa: BLE001 - network errors of every kind fall through to the next try
            err = e
            time.sleep(pause * (k + 1))
    raise RuntimeError(f"{url}: {err}")


def yahoo_url(sym: str, rng: str = "1d") -> str:
    return f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(sym)}?range={rng}&interval=1d"


def parse_yahoo(payload: str | dict) -> dict | None:
    """Latest price, its time, and a previous close.

    With daily bars in the payload, the previous close is the last bar dated before the latest
    trade (and prev_day is that bar's date); otherwise it is the chart's previousClose fields."""
    j = json.loads(payload) if isinstance(payload, str) else payload
    res = ((j or {}).get("chart") or {}).get("result") or []
    if not res:
        return None
    r0 = res[0]
    m = r0.get("meta") or {}
    last, ts = m.get("regularMarketPrice"), m.get("regularMarketTime")
    if last is None or ts is None:
        return None
    off = int(m.get("gmtoffset") or 0)
    day = lambda t: datetime.fromtimestamp(int(t) + off, timezone.utc).date()
    prev, prev_day = None, None
    stamps = r0.get("timestamp") or []
    closes = (((r0.get("indicators") or {}).get("quote") or [{}])[0] or {}).get("close") or []
    for t, c in zip(stamps, closes):
        if c is not None and day(t) < day(ts):
            prev, prev_day = float(c), day(t)
    if prev is None:                     # no earlier bar in the window: fall back to the meta fields
        prev = m.get("chartPreviousClose") or m.get("previousClose")
    return {"last": float(last), "prev": float(prev) if prev else None, "ts": int(ts),
            "prev_day": prev_day, "day": day(ts)}


def prev_business_day(d):
    d -= timedelta(days=1)
    while d.weekday() >= 5:
        d -= timedelta(days=1)
    return d


def quote_yahoo(sym: str, get=None) -> dict | None:
    """Yahoo's two previous-close sources each fail somewhere: the chart's previousClose field lags
    a session for US and European indices, and the daily bars can miss a session (Japan) or span a
    futures roll. Futures and FX use the field (same contract); indices use the daily bar when it is
    the previous business day's, otherwise the field."""
    get = get or _get
    q = parse_yahoo(get(yahoo_url(sym, "1d")))
    if not q or sym.endswith(("=F", "=X")):
        return q
    try:
        b = parse_yahoo(get(yahoo_url(sym, "5d")))
    except Exception:  # noqa: BLE001
        b = None
    if b and b["prev_day"] is not None and b["prev_day"] == prev_business_day(q["day"]):
        q["prev"] = b["prev"]
    return q


def stooq_url(sym: str) -> str:
    return f"https://stooq.com/q/l/?s={urllib.parse.quote(sym)}&f=sd2t2c&h&e=csv"


def parse_stooq(text: str) -> dict | None:
    lines = [l for l in text.strip().splitlines() if l.strip()]
    if len(lines) < 2:
        return None
    head = [h.strip().lower() for h in lines[0].split(",")]
    row = dict(zip(head, [c.strip() for c in lines[1].split(",")]))
    try:
        last = float(row["close"])
        ts = int(datetime.strptime(f'{row["date"]} {row["time"]}', "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc).timestamp())
    except (KeyError, ValueError):
        return None
    return {"last": last, "prev": None, "ts": ts}


def clean(iid: str, q: dict | None, now: float) -> dict | None:
    """Validate one quote and put it in the site's units; None if it fails a check."""
    if not q:
        return None
    last, prev = q["last"], q["prev"]
    if iid in RATES and last > 20:       # older feeds quote yields x10
        last, prev = last / 10, (prev / 10 if prev else None)
    if not (math.isfinite(last) and last > 0):
        return None
    if now - q["ts"] > MAX_AGE_S or q["ts"] - now > 3600:
        return None
    out = {"last": round(last, 6), "ts": q["ts"]}
    if prev and prev > 0:
        if iid in RATES:
            out["chg_bp"] = round((last - prev) * 100, 1)
        else:
            day = (last / prev - 1) * 100
            if abs(day) > MAX_DAY_MOVE:
                return None
            out["day"] = round(day, 2)
    return out


def collect(now: float, get=_get) -> tuple[dict, list[str]]:
    quotes, failed = {}, []
    for iid, sym in YAHOO.items():
        q = None
        for one in (sym if isinstance(sym, tuple) else (sym,)):
            try:
                q = clean(iid, quote_yahoo(one, get), now)
            except Exception:  # noqa: BLE001
                q = None
            if q:
                q["src"] = "Yahoo Finance " + one
                break
        if not q and iid in STOOQ:
            try:
                q = clean(iid, parse_stooq(get(stooq_url(STOOQ[iid]))), now)
                if q:
                    q["src"] = "Stooq " + STOOQ[iid]
            except Exception:  # noqa: BLE001
                q = None
        if q:
            if iid in LABEL:
                q["label"] = LABEL[iid]
            quotes[iid] = q
        else:
            failed.append(iid)
    return quotes, failed


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="live")
    a = ap.parse_args(argv)
    now = time.time()
    quotes, failed = collect(now)
    out = {"generated": datetime.fromtimestamp(now, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
           "ok": len(quotes), "total": len(YAHOO), "failed": failed, "quotes": quotes}
    d = Path(a.out)
    d.mkdir(parents=True, exist_ok=True)
    (d / "markets_live.json").write_text(json.dumps(out, separators=(",", ":")))
    print(f"markets_live: {len(quotes)}/{len(YAHOO)} quotes; failed: {', '.join(failed) or 'none'}")
    return 0 if quotes else 1


if __name__ == "__main__":
    sys.exit(main())
