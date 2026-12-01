"""Event study: how the 2-year yield and the S&P 500 react on FOMC and CPI days.

There is no free source of consensus forecasts, so the surprise is measured the way
much of the literature does when futures data is unavailable: by the market's own
reaction. The close-to-close change in the 2-year Treasury yield on the day is the
market-implied policy surprise (positive = hawkish). We then ask how equities
respond per basis point of surprise, and how much bigger moves are on event days.
"""

FOMC_SOURCE = "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm"
CPI_SOURCE = "https://www.bls.gov/bls/news-release/cpi.htm"

# Decision days (final day of each scheduled meeting), Federal Reserve calendar.
FOMC = """2021-01-27 2021-03-17 2021-04-28 2021-06-16 2021-07-28 2021-09-22 2021-11-03 2021-12-15
2022-01-26 2022-03-16 2022-05-04 2022-06-15 2022-07-27 2022-09-21 2022-11-02 2022-12-14
2023-02-01 2023-03-22 2023-05-03 2023-06-14 2023-07-26 2023-09-20 2023-11-01 2023-12-13
2024-01-31 2024-03-20 2024-05-01 2024-06-12 2024-07-31 2024-09-18 2024-11-07 2024-12-18
2025-01-29 2025-03-19 2025-05-07 2025-06-18 2025-07-30 2025-09-17 2025-10-29 2025-12-10
2026-01-28 2026-03-18 2026-04-29 2026-06-17 2026-07-29 2026-09-16 2026-10-28 2026-12-09""".split()

# CPI release days, BLS news-release archive (October 2025 CPI was not published).
CPI = """2021-02-10 2021-03-10 2021-04-13 2021-05-12 2021-06-10 2021-07-13 2021-08-11 2021-09-14 2021-10-13
2021-11-10 2021-12-10 2022-01-12 2022-02-10 2022-03-10 2022-04-12 2022-05-11 2022-06-10 2022-07-13
2022-08-10 2022-09-13 2022-10-13 2022-11-10 2022-12-13 2023-01-12 2023-02-14 2023-03-14 2023-04-12
2023-05-10 2023-06-13 2023-07-12 2023-08-10 2023-09-13 2023-10-12 2023-11-14 2023-12-12 2024-01-11
2024-02-13 2024-03-12 2024-04-10 2024-05-15 2024-06-12 2024-07-11 2024-08-14 2024-09-11 2024-10-10
2024-11-13 2024-12-11 2025-01-15 2025-02-12 2025-03-12 2025-04-10 2025-05-13 2025-06-11 2025-07-15
2025-08-12 2025-09-11 2025-10-24 2025-12-18 2026-01-13 2026-02-13 2026-03-11 2026-04-10 2026-05-12
2026-06-10 2026-07-14 2026-08-12 2026-09-11 2026-10-14 2026-11-10""".split()


def daily_changes(y2: list[tuple[str, float]], spx: list[tuple[str, float]]) -> list[tuple[str, float, float]]:
    """(date, change in 2y in bp, S&P 500 % change) on days where both have today's and the previous close."""
    m2, ms = dict(y2), dict(spx)
    dates = sorted(set(m2) & set(ms))
    return [(d, (m2[d] - m2[p]) * 100, (ms[d] / ms[p] - 1) * 100) for p, d in zip(dates, dates[1:])]


def ols(x: list[float], y: list[float]) -> dict:
    n = len(x)
    mx, my = sum(x) / n, sum(y) / n
    sxx = sum((a - mx) ** 2 for a in x)
    sxy = sum((a - mx) * (b - my) for a, b in zip(x, y))
    beta = sxy / sxx if sxx else 0.0
    alpha = my - beta * mx
    ss_res = sum((b - alpha - beta * a) ** 2 for a, b in zip(x, y))
    ss_tot = sum((b - my) ** 2 for b in y)
    se = (ss_res / (n - 2) / sxx) ** 0.5 if n > 2 and sxx else None
    return {"n": n, "alpha": alpha, "beta": beta, "r2": 1 - ss_res / ss_tot if ss_tot else 0.0,
            "t": beta / se if se else None}


def summary(rows):
    a2 = [abs(r[1]) for r in rows]
    asp = [abs(r[2]) for r in rows]
    n = len(rows)
    return {"n": n, "mean_abs_2y_bp": sum(a2) / n if n else None, "mean_abs_spx_pct": sum(asp) / n if n else None}


def build(y2, spx) -> dict:
    ch = daily_changes(y2, spx)
    fomc, cpi = set(FOMC), set(CPI)
    ev = {"FOMC": [r for r in ch if r[0] in fomc], "CPI": [r for r in ch if r[0] in cpi]}
    other = [r for r in ch if r[0] not in fomc and r[0] not in cpi]
    out = {"sources": {"fomc": FOMC_SOURCE, "cpi": CPI_SOURCE}, "other": summary(other),
           "all_days_fit": ols([r[1] for r in other], [r[2] for r in other]), "events": {}}
    for k, rows in ev.items():
        if len(rows) < 5:
            continue
        s = summary(rows)
        s["ratio_2y"] = s["mean_abs_2y_bp"] / out["other"]["mean_abs_2y_bp"]
        s["ratio_spx"] = s["mean_abs_spx_pct"] / out["other"]["mean_abs_spx_pct"]
        s["fit"] = ols([r[1] for r in rows], [r[2] for r in rows])
        s["points"] = [[d, round(a, 2), round(b, 3)] for d, a, b in rows]
        s["largest"] = [[d, round(a, 1), round(b, 2)] for d, a, b in sorted(rows, key=lambda r: -abs(r[1]))[:5]]
        out["events"][k] = s
    out["start"], out["end"] = ch[0][0], ch[-1][0]
    return out
