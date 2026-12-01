"""Stock–bond correlation since 1990.

Correlation between the daily return of US equities (Nasdaq Composite, FRED NASDAQCOM, the
longest free daily equity index on FRED) and the daily return of a 10-year Treasury, proxied by
minus the change in its yield. Negative: bonds rally when stocks fall, so they hedge. Positive:
they fall together, as in an inflation-driven market.
"""

from math import sqrt


def corr(x, y):
    n = len(x)
    mx, my = sum(x) / n, sum(y) / n
    sxy = sum((a - mx) * (b - my) for a, b in zip(x, y))
    sxx = sum((a - mx) ** 2 for a in x)
    syy = sum((b - my) ** 2 for b in y)
    return sxy / sqrt(sxx * syy) if sxx and syy else 0.0


def returns(stocks, y10):
    """(date, equity % return, bond return proxy = -change in yield in bp) on common consecutive days."""
    ms, my = dict(stocks), dict(y10)
    d = sorted(set(ms) & set(my))
    return [(b, (ms[b] / ms[a] - 1) * 100, -(my[b] - my[a]) * 100) for a, b in zip(d, d[1:])]


def rolling(rows, n):
    out = []
    for i in range(n, len(rows) + 1):
        w = rows[i - n:i]
        out.append((w[-1][0], corr([r[1] for r in w], [r[2] for r in w])))
    return out


def regimes(series, min_len=63):
    """Contiguous spans where the 1-year correlation keeps one sign (spans shorter than min_len days merge)."""
    spans = []
    for d, c in series:
        s = "positive" if c > 0 else "negative"
        if spans and spans[-1]["sign"] == s:
            spans[-1]["end"], spans[-1]["n"] = d, spans[-1]["n"] + 1
        else:
            spans.append({"sign": s, "start": d, "end": d, "n": 1})
    merged = []
    for sp in spans:
        if merged and (sp["n"] < min_len or merged[-1]["sign"] == sp["sign"]):
            merged[-1]["end"], merged[-1]["n"] = sp["end"], merged[-1]["n"] + sp["n"]
        else:
            merged.append(dict(sp))
    return merged


def build(stocks, y10) -> dict:
    rows = returns(stocks, y10)
    c3, c12 = rolling(rows, 63), dict(rolling(rows, 252))
    monthly = []
    for i, (d, v) in enumerate(c3):
        if i == len(c3) - 1 or c3[i + 1][0][:7] != d[:7]:
            monthly.append([d, round(v, 3), round(c12[d], 3) if d in c12 else None])
    c12s = sorted(c12.items())
    since2000 = [v for d, v in c12s if d >= "2000-01-01"]
    return {"start": rows[0][0], "end": rows[-1][0], "now_3m": c3[-1][1], "now_1y": c12s[-1][1],
            "share_positive_since_2000": sum(1 for v in since2000 if v > 0) / len(since2000),
            "monthly": monthly, "regimes": regimes(c12s)}
