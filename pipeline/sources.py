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


def fetch(series, start: date):
    if series.source == "fred":
        return fetch_fred(series.sid, start)
    if series.source == "coingecko":
        days = max(2, (date.today() - start).days)
        return fetch_coingecko(series.sid, days)
    raise ValueError(f"unknown source {series.source}")


def default_start(today: date | None = None, days: int = 400) -> date:
    return (today or date.today()) - timedelta(days=days)
