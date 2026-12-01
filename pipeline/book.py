"""Risk report for the whole book of pitches, run as one portfolio.

Sizing: every pitch risks the same budget (default $100,000) to its stop, so a move of
(entry - stop) in its level loses exactly the budget. Option spreads spend the budget as
premium and are carried at their delta (the dollar exposure of the spread to a small move).
The bitcoin basis trade is market-neutral by construction and carries funding risk only, so
it is left out of the price-risk numbers and noted.

From a year of daily changes in each pitch's level (pipeline data), it estimates:
  * each pitch's daily volatility in dollars and its 95% value at risk
  * the correlation matrix between pitches
  * the book's volatility, parametric and historical VaR, expected shortfall
  * each pitch's share of total risk (component contributions sum to 100%)
  * scenario P&L: a hawkish policy day, an equity sell-off and an oil spike, using betas
    of each level to the shock measured on the relevant days.
"""

import json
from math import sqrt
from pathlib import Path

from .events import CPI, FOMC
from .ledger import iso, spread_value

BUDGET = 100_000
WINDOW = 252

# level of each pitch from pipeline series: (series a, op, series b, multiplier)
DRIVERS = {
    "breakevens": ("us10y", "-", "tips10", 1), "steepener": ("us30y", "-", "us5y", 100),
    "gold": ("goldp", None, None, 1), "usdjpy": ("usdjpy", None, None, 1), "oil": ("brent", None, None, 1),
    "credit": ("hy", "-", "ig", 100), "eurgbp": ("eurusd", "/", "gbpusd", 1),
}


def level(series: dict, a, op, b, m):
    A = dict(map(tuple, series[a]["obs"]))
    if op is None:
        return sorted(A.items())
    B = dict(map(tuple, series[b]["obs"]))
    return sorted((d, ((A[d] - B[d]) if op == "-" else A[d] / B[d]) * m) for d in set(A) & set(B))


def sign(direction: str) -> int:
    return -1 if "short" in direction.lower() else 1


def exposure(idea: dict) -> tuple[float, str]:
    """Dollars of P&L per one unit move in the pitch's level, and how that was derived."""
    o = idea.get("option")
    if o:  # spread bought for BUDGET of premium; delta by finite difference
        S, T = idea["entry"], o["T"]
        prem = spread_value(o, S, T)
        h = S * 1e-4
        delta = (spread_value(o, S + h, T) - spread_value(o, S - h, T)) / (2 * h)
        # notional = budget / premium per unit of underlying. For USD/JPY the premium is in JPY per USD of
        # notional, so notional (USD) = budget * S / prem and the P&L per yen move, in USD, is notional * delta / S.
        per = BUDGET * delta / prem
        return per, f"Option spread: premium = budget, delta {delta:.2f}"
    return sign(idea["dir"]) * BUDGET / abs(idea["entry"] - idea["stop"]), "Linear: the stop loses the budget"


def daily_moves(lv: list[tuple[str, float]]) -> dict[str, float]:
    return {b[0]: b[1] - a[1] for a, b in zip(lv, lv[1:])}


def pct_moves(lv: list[tuple[str, float]]) -> dict[str, float]:
    return {b[0]: (b[1] / a[1] - 1) * 100 for a, b in zip(lv, lv[1:])}


def beta(x: list[float], y: list[float]) -> float:
    n = len(x)
    if n < 3:
        return 0.0
    mx, my = sum(x) / n, sum(y) / n
    sxx = sum((a - mx) ** 2 for a in x)
    return sum((a - mx) * (b - my) for a, b in zip(x, y)) / sxx if sxx else 0.0


def build(ledger_path: Path, series: dict) -> dict:
    reg = {i["id"]: i for i in json.loads(ledger_path.read_text())["ideas"]}
    ideas, moves, notes = [], {}, []
    for iid, idea in reg.items():
        key = iid
        if key not in DRIVERS or any(s and s not in series for s in DRIVERS[key][:3:2]):
            why = ("market-neutral; funding risk only" if iid == "basis" else
                   "Topix has no free daily feed, so the ratio has no history yet" if iid == "japan" else
                   "no free daily history for its level yet")
            notes.append({"id": iid, "short": idea["short"], "why": why})
            continue
        lv = level(series, *DRIVERS[key])
        per, how = exposure(idea)
        mv = daily_moves(lv)
        moves[iid] = {d: per * m for d, m in mv.items()}
        ideas.append({"id": iid, "short": idea["short"], "per_unit": per, "how": how, "level_now": lv[-1][1], "level_date": lv[-1][0]})
    # common calendar: union of dates in the window; a pitch with no observation that day did not move
    dates = sorted(set().union(*[set(m) for m in moves.values()]))[-WINDOW:]
    P = {i: [moves[i].get(d, 0.0) for d in dates] for i in moves}
    ids = [x["id"] for x in ideas]
    n = len(dates)
    mean = {i: sum(P[i]) / n for i in ids}
    cov = {(i, j): sum((P[i][t] - mean[i]) * (P[j][t] - mean[j]) for t in range(n)) / (n - 1) for i in ids for j in ids}
    sd = {i: sqrt(cov[(i, i)]) for i in ids}
    book = [sum(P[i][t] for i in ids) for t in range(n)]
    var_b = sum(cov[(i, j)] for i in ids for j in ids)
    sd_b = sqrt(var_b)
    srt = sorted(book)
    q = lambda p: srt[max(0, int(p * n) - 1)]  # noqa: E731
    tail = srt[: max(1, int(0.025 * n))]
    for x in ideas:
        i = x["id"]
        x["vol_day"] = sd[i]
        x["var95"] = 1.645 * sd[i]
        x["contrib"] = sum(cov[(i, j)] for j in ids) / var_b  # component share of book variance
    # scenarios: betas of each level's daily move to the shock variable on the relevant days
    y2 = daily_moves(level(series, "us2y", None, None, 1))
    spx = pct_moves(level(series, "spx", None, None, 1))
    brent = pct_moves(level(series, "brent", None, None, 1))
    ev = set(FOMC) | set(CPI)
    scen = [("Hawkish policy day", "2-year yield +15 bp on an FOMC or CPI day", y2, 0.15, lambda d: d in ev),
            ("Equity sell-off", "S&P 500 −3% in a day", spx, -3.0, lambda d: True),
            ("Oil spike", "Brent +10% in a day", brent, 10.0, lambda d: True)]
    scenarios = []
    for name, desc, shock, size, keep in scen:
        by, nobs = {}, 0
        for x in ideas:
            i = x["id"]
            common = [d for d in moves[i] if d in shock and keep(d)]
            nobs = max(nobs, len(common))
            by[i] = beta([shock[d] for d in common], [moves[i][d] for d in common]) * size
        scenarios.append({"name": name, "desc": desc, "n": nobs, "by": by, "total": sum(by.values())})
    worst = sorted(zip(dates, book), key=lambda r: r[1])[:5]
    return {
        "budget": BUDGET, "window": n, "start": dates[0], "end": dates[-1], "ideas": ideas, "excluded": notes,
        "corr": {"ids": ids, "m": [[cov[(i, j)] / (sd[i] * sd[j]) if sd[i] and sd[j] else 0 for j in ids] for i in ids]},
        "book": {"vol_day": sd_b, "var95": 1.645 * sd_b, "var99": 2.326 * sd_b, "hvar95": -q(0.05), "hvar99": -q(0.01),
                 "es975": -sum(tail) / len(tail), "sum_standalone_vol": sum(sd.values()), "diversification": sum(sd.values()) / sd_b if sd_b else None,
                 "max_loss_at_stops": BUDGET * len(ideas)},
        "scenarios": scenarios, "worst_days": [[d, round(v)] for d, v in worst],
    }
