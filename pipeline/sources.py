"""Fetchers. Each returns a list of (ISO date, float) pairs, oldest first.

Parsing is separated from fetching so it can be unit-tested offline.
"""

import csv
import io
import json
import time
import urllib.request
from datetime import date, datetime, timedelta, timezone

UA = "SharpMarkets-pipeline/1.0 (+https://github.com/SachinMS206/Sharp-Markets)"


def _get(url: str, retries: int = 3, pause: float = 2.0) -> str:
    """GET with a polite user agent and simple retry/backoff."""
    last = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read().decode("utf-8")
        except Exception as e:  # network errors, 429s, 5xx
            last = e
            time.sleep(pause * (attempt + 1))
    raise RuntimeError(f"GET failed after {retries} tries: {url}: {last}")


# ---------- FRED ----------

def fred_url(sid: str, start: date) -> str:
    return f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={sid}&cosd={start.isoformat()}"


def parse_fred_csv(text: str) -> list[tuple[str, float]]:
    """FRED's CSV: a header row (DATE or observation_date, then the series id),
    one row per day; missing observations are '.' or empty."""
    rows = list(csv.reader(io.StringIO(text.strip())))
    if not rows or len(rows[0]) < 2:
        raise ValueError("unexpected FRED CSV header")
    out = []
    for r in rows[1:]:
        if len(r) < 2:
            continue
        d, v = r[0].strip(), r[1].strip()
        if v in ("", "."):
            continue
        datetime.strptime(d, "%Y-%m-%d")  # validates the date
        out.append((d, float(v)))
    return out


def fetch_fred(sid: str, start: date) -> list[tuple[str, float]]:
    return parse_fred_csv(_get(fred_url(sid, start)))


# ---------- CoinGecko ----------

def coingecko_url(coin: str, days: int) -> str:
    return (f"https://api.coingecko.com/api/v3/coins/{coin}/market_chart"
            f"?vs_currency=usd&days={days}&interval=daily")


def parse_coingecko(payload: str | dict) -> list[tuple[str, float]]:
    """market_chart returns {"prices": [[ms, price], ...]}. Daily points sit at
    00:00 UTC; the final point is the live price. One value per date (the last)."""
    data = json.loads(payload) if isinstance(payload, str) else payload
    by_day: dict[str, float] = {}
    for ms, price in data["prices"]:
        d = datetime.fromtimestamp(ms / 1000, tz=timezone.utc).date().isoformat()
        by_day[d] = float(price)
    return sorted(by_day.items())


def fetch_coingecko(coin: str, days: int) -> list[tuple[str, float]]:
    return parse_coingecko(_get(coingecko_url(coin, days)))


# ---------- Stooq (daily CSV; used for series with no official free feed) ----------

def stooq_url(sym: str) -> str:
    return f"https://stooq.com/q/d/l/?s={sym}&i=d"


def parse_stooq(text: str) -> list[tuple[str, float]]:
    """Date,Open,High,Low,Close[,Volume]; returns (date, close)."""
    rows = list(csv.reader(io.StringIO(text.strip())))
    if not rows or not rows[0] or rows[0][0].lower() != "date" or "close" not in [c.lower() for c in rows[0]]:
        raise ValueError(f"unexpected Stooq response: {text[:80]!r}")
    ci = [c.lower() for c in rows[0]].index("close")
    out = []
    for r in rows[1:]:
        if len(r) > ci and r[ci] not in ("", "null"):
            datetime.strptime(r[0], "%Y-%m-%d")
            out.append((r[0], float(r[ci])))
    return out


def fetch_stooq(sym: str, start: date) -> list[tuple[str, float]]:
    return [(d, v) for d, v in parse_stooq(_get(stooq_url(sym))) if d >= start.isoformat()]


# ---------- Coinbase Exchange (public candles, no key) ----------

def coinbase_url(product: str, start: date, end: date) -> str:
    return (f"https://api.exchange.coinbase.com/products/{product}/candles"
            f"?granularity=86400&start={start.isoformat()}T00:00:00Z&end={end.isoformat()}T00:00:00Z")


def parse_coinbase(payload: str | list) -> list[tuple[str, float]]:
    """Candles are [time, low, high, open, close, volume], newest first.
    Returns (date, close) oldest first, one per UTC day."""
    rows = json.loads(payload) if isinstance(payload, str) else payload
    if not isinstance(rows, list):
        raise ValueError(f"unexpected Coinbase payload: {str(rows)[:120]}")
    by_day = {datetime.fromtimestamp(r[0], tz=timezone.utc).date().isoformat(): float(r[4]) for r in rows}
    return sorted(by_day.items())


def fetch_coinbase(product: str, start: date, today: date | None = None) -> list[tuple[str, float]]:
    """Coinbase returns at most 300 candles per call, so page through the range."""
    today = today or date.today()
    out: dict[str, float] = {}
    lo = start
    while lo <= today:
        hi = min(lo + timedelta(days=299), today + timedelta(days=1))
        out.update(parse_coinbase(_get(coinbase_url(product, lo, hi))))
        lo = hi + timedelta(days=1)
        time.sleep(0.5)
    return sorted((d, v) for d, v in out.items() if d <= today.isoformat())  # never trust a future-dated candle


def fetch(series, start: date):
    """A source id may list fallbacks separated by '|': the first that works wins."""
    errors = []
    for sid in series.sid.split("|"):
        try:
            return _fetch_one(series.source, sid, start)
        except Exception as e:
            errors.append(f"{sid}: {e}")
    raise RuntimeError("; ".join(errors))


def _fetch_one(source: str, sid: str, start: date):
    if source == "stooq":
        return fetch_stooq(sid, start)
    if source == "fred":
        return fetch_fred(sid, start)
    if source == "coinbase":
        return fetch_coinbase(sid, start)
    if source == "coingecko":  # free tier: at most 365 days
        return fetch_coingecko(sid, min(365, max(2, (date.today() - start).days)))
    raise ValueError(f"unknown source {source}")


def default_start(today: date | None = None, days: int = 400) -> date:
    return (today or date.today()) - timedelta(days=days)
