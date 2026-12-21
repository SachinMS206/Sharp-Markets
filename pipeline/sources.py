"""Fetchers. Each returns a list of (ISO date, float) pairs, oldest first.

Parsing is separated from fetching so it can be unit-tested offline.
"""

import csv
import io
import json
import os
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
    safe = url.split("api_key=")[0]  # never print the FRED key
    raise RuntimeError(f"GET failed after {retries} tries: {safe}: {last}")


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


def fred_api_url(sid: str, start: date, key: str) -> str:
    return ("https://api.stlouisfed.org/fred/series/observations"
            f"?series_id={sid}&observation_start={start.isoformat()}&file_type=json&api_key={key}")


def parse_fred_json(payload: str | dict) -> list[tuple[str, float]]:
    """The official API's {"observations": [{"date", "value"}, ...]}; '.' means missing."""
    data = json.loads(payload) if isinstance(payload, str) else payload
    out = []
    for o in data["observations"]:
        d, v = o["date"], str(o["value"]).strip()
        if v in ("", "."):
            continue
        datetime.strptime(d, "%Y-%m-%d")
        out.append((d, float(v)))
    return out


def fetch_fred(sid: str, start: date) -> list[tuple[str, float]]:
    """Official API when FRED_API_KEY is set (FRED began refusing the keyless CSV
    link from GitHub's runners in Dec 2026); otherwise the CSV link."""
    key = os.environ.get("FRED_API_KEY", "").strip()
    if key:
        return parse_fred_json(_get(fred_api_url(sid, start, key)))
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
    if source == "fred":
        return fetch_fred(sid, start)
    if source == "coinbase":
        return fetch_coinbase(sid, start)
    if source == "coingecko":  # free tier: at most 365 days
        return fetch_coingecko(sid, min(365, max(2, (date.today() - start).days)))
    raise ValueError(f"unknown source {source}")


def default_start(today: date | None = None, days: int = 400) -> date:
    return (today or date.today()) - timedelta(days=days)
