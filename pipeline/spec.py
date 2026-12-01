"""What the pipeline collects.

Each entry: key, source, source id, label, kind, and (optionally) the id of the
instrument on the site that this series is authoritative for.

kind controls validation and how changes are expressed:
  level   price or index level; daily change in per cent
  rate    yield or spread in per cent; daily change in percentage points
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class Series:
    key: str
    source: str  # "fred", "stooq", "coinbase" or "coingecko"
    sid: str  # FRED series id or CoinGecko coin id
    label: str
    kind: str  # "level" or "rate"
    lo: float  # plausible range: values outside it fail validation
    hi: float
    max_move: float  # largest believable one-day move (% for level, pp for rate)
    stale_days: int = 7  # older than this (calendar days) is flagged
    inst: str | None = None  # site instrument id this series feeds


FRED_URL = "https://fred.stlouisfed.org/series/{sid}"
COINGECKO_URL = "https://www.coingecko.com/en/coins/{sid}"
COINBASE_URL = "https://exchange.coinbase.com/trade/{sid}"
STOOQ_URL = "https://stooq.com/q/?s={sid}"

SERIES = [
    # US equities (closing levels)
    Series("spx", "fred", "SP500", "S&P 500", "level", 1000, 20000, 15, inst="spx"),
    Series("ccmp", "fred", "NASDAQCOM", "Nasdaq Composite", "level", 3000, 60000, 18, inst="ccmp"),
    Series("indu", "fred", "DJIA", "Dow Jones Industrial Average", "level", 10000, 120000, 15, inst="indu"),
    Series("vix", "fred", "VIXCLS", "CBOE VIX", "level", 5, 120, 200, inst="vix"),
    # Treasury curve (constant maturity, per cent)
    Series("us1m", "fred", "DGS1MO", "US 1-month bill", "rate", -1, 15, 1.0),
    Series("us3m", "fred", "DGS3MO", "US 3-month bill", "rate", -1, 15, 1.0),
    Series("us6m", "fred", "DGS6MO", "US 6-month bill", "rate", -1, 15, 1.0),
    Series("us1y", "fred", "DGS1", "US 1-year", "rate", -1, 15, 1.0),
    Series("us2y", "fred", "DGS2", "US 2-year", "rate", -1, 15, 1.0, inst="us2y"),
    Series("us3y", "fred", "DGS3", "US 3-year", "rate", -1, 15, 1.0),
    Series("us5y", "fred", "DGS5", "US 5-year", "rate", -1, 15, 1.0),
    Series("us7y", "fred", "DGS7", "US 7-year", "rate", -1, 15, 1.0),
    Series("us10y", "fred", "DGS10", "US 10-year", "rate", -1, 15, 1.0, inst="us10y"),
    Series("us20y", "fred", "DGS20", "US 20-year", "rate", -1, 15, 1.0),
    Series("us30y", "fred", "DGS30", "US 30-year", "rate", -1, 15, 1.0, inst="us30y"),
    Series("tips10", "fred", "DFII10", "US 10-year real (TIPS)", "rate", -3, 10, 1.0, inst="tips10"),
    Series("be10", "fred", "T10YIE", "10-year breakeven inflation", "rate", -2, 8, 1.0),
    # Credit (ICE BofA option-adjusted spreads, per cent)
    Series("hy", "fred", "BAMLH0A0HYM2", "US high-yield OAS", "rate", 1, 25, 3.0, inst="hy"),
    Series("ig", "fred", "BAMLC0A0CM", "US investment-grade OAS", "rate", 0.2, 8, 1.0, inst="ig"),
    # FX (Federal Reserve H.10, noon New York buying rates)
    Series("eurusd", "fred", "DEXUSEU", "EUR/USD", "level", 0.6, 2.0, 6, stale_days=10, inst="eurusd"),
    Series("gbpusd", "fred", "DEXUSUK", "GBP/USD", "level", 0.8, 2.5, 8, stale_days=10, inst="gbpusd"),
    Series("usdjpy", "fred", "DEXJPUS", "USD/JPY", "level", 60, 250, 8, stale_days=10, inst="usdjpy"),
    Series("usdinr", "fred", "DEXINUS", "USD/INR", "level", 40, 150, 6, stale_days=10, inst="usdinr"),
    Series("usdbroad", "fred", "DTWEXBGS", "Broad US dollar index (Fed)", "level", 80, 160, 5, stale_days=14),
    # Oil (spot, $/barrel; EIA via FRED, published with a lag)
    Series("brent", "fred", "DCOILBRENTEU", "Brent crude", "level", 10, 250, 25, stale_days=14, inst="brent"),
    Series("wti", "fred", "DCOILWTICO", "WTI crude", "level", 10, 250, 25, stale_days=14, inst="wti"),
    # Metals and non-US equity indices (Stooq daily closes; FRED fallback where one exists)
    Series("gold", "stooq", "xauusd", "Gold, spot ($/oz)", "level", 500, 10000, 12, stale_days=7, inst="gold"),
    Series("silver", "stooq", "xagusd", "Silver, spot ($/oz)", "level", 5, 300, 20, stale_days=7, inst="silver"),
    Series("copperf", "stooq", "hg.f", "Copper, COMEX front month ($/lb)", "level", 1, 20, 20, stale_days=7),
    Series("nikkei", "stooq", "^nkx", "Nikkei 225", "level", 10000, 150000, 15, stale_days=7, inst="nikkei"),
    Series("topix", "stooq", "^tpx", "Topix", "level", 500, 10000, 15, stale_days=7, inst="topix"),
    Series("nifty", "stooq", "^nsei|^nif50|^nifty", "Nifty 50", "level", 5000, 100000, 15, stale_days=7, inst="nifty"),
    # Crypto (Coinbase daily candles, close at 00:00 UTC; BNB is not on Coinbase)
    Series("btc", "coinbase", "BTC-USD", "Bitcoin", "level", 1000, 1_000_000, 30, stale_days=3, inst="btc"),
    Series("eth", "coinbase", "ETH-USD", "Ether", "level", 50, 50_000, 35, stale_days=3, inst="eth"),
    Series("sol", "coinbase", "SOL-USD", "Solana", "level", 1, 5000, 45, stale_days=3, inst="sol"),
    Series("xrp", "coinbase", "XRP-USD", "XRP", "level", 0.05, 100, 50, stale_days=3, inst="xrp"),
    Series("bnb", "coingecko", "binancecoin", "BNB", "level", 10, 10000, 40, stale_days=3, inst="bnb"),
]

BY_KEY = {s.key: s for s in SERIES}


def source_url(s: Series) -> str:
    return {"fred": FRED_URL, "stooq": STOOQ_URL, "coinbase": COINBASE_URL, "coingecko": COINGECKO_URL}[s.source].format(sid=s.sid.split("|")[0])
