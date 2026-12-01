"""Backtests of systematic versions of two trade ideas, on long FRED history.

The live pitches are discretionary; these test the rule behind each one, so the
evidence (and where it fails) is on the record.

P&L is in basis points of the spread, per unit of position (a DV01-neutral curve
trade or a duration-matched credit pair), with a cost charged on every change of
position. Positions are decided on day t's close and earn day t+1's move: no
look-ahead.

Deflated Sharpe ratio (Bailey and Lopez de Prado, 2014): the probability that the
true Sharpe ratio is above the best one expected by luck from the number of
variants tried, allowing for skew and fat tails.
"""

from math import e, sqrt
from statistics import NormalDist

N = NormalDist()
EULER = 0.5772156649
SPLIT = "2016-01-01"


def align(*series: list[tuple[str, float]]) -> tuple[list[str], list[list[float]]]:
    maps = [dict(s) for s in series]
    dates = sorted(set.intersection(*(set(m) for m in maps)))
    return dates, [[m[d] for d in dates] for m in maps]


def rolling_z(x: list[float], n: int) -> list[float | None]:
    out: list[float | None] = [None] * len(x)
    s = s2 = 0.0
    for i, v in enumerate(x):
        s += v
        s2 += v * v
        if i >= n:
            s -= x[i - n]
            s2 -= x[i - n] ** 2
        if i >= n - 1:
            m = s / n
            var = max(s2 / n - m * m, 1e-12)
            out[i] = (v - m) / sqrt(var)
    return out


MAX_GAP_DAYS = 7  # e.g. the 30-year was not issued from 2002 to 2006: never book a gap as one day


def run(dates, spread_bp, pos, cost_bp):
    """Daily P&L: yesterday's position times today's change, minus costs on changes.
    A move across a data gap longer than MAX_GAP_DAYS earns nothing."""
    from datetime import date as _d
    pnl = [0.0]
    for i in range(1, len(spread_bp)):
        if dates and (_d.fromisoformat(dates[i]) - _d.fromisoformat(dates[i - 1])).days > MAX_GAP_DAYS:
            pnl.append(0.0)
            continue
        p = pos[i - 1] * (spread_bp[i] - spread_bp[i - 1])
        if i >= 2:
            p -= cost_bp * abs(pos[i - 1] - pos[i - 2])
        pnl.append(p)
    return pnl


def moments(x: list[float]):
    n = len(x)
    m = sum(x) / n
    v = sum((a - m) ** 2 for a in x) / (n - 1)
    sd = sqrt(v) if v > 0 else 0.0
    if sd == 0:
        return m, 0.0, 0.0, 3.0
    sk = sum(((a - m) / sd) ** 3 for a in x) / n
    ku = sum(((a - m) / sd) ** 4 for a in x) / n
    return m, sd, sk, ku


def stats(dates, pnl, pos) -> dict:
    m, sd, _, _ = moments(pnl)
    eq, peak, mdd = 0.0, 0.0, 0.0
    for p in pnl:
        eq += p
        peak = max(peak, eq)
        mdd = min(mdd, eq - peak)
    active = [p for p, q in zip(pnl[1:], pos[:-1]) if q != 0]
    trades = sum(1 for a, b in zip(pos, pos[1:]) if a != b)
    return {
        "start": dates[0], "end": dates[-1], "days": len(pnl),
        "ann_bp": m * 252, "vol_bp": sd * sqrt(252), "sharpe": (m / sd * sqrt(252)) if sd else 0.0,
        "max_dd_bp": mdd, "total_bp": eq, "hit": (sum(1 for p in active if p > 0) / len(active)) if active else None,
        "in_market": sum(1 for q in pos if q != 0) / len(pos), "trades": trades,
    }


def deflated_sharpe(pnl: list[float], trial_sharpes: list[float]) -> dict:
    """Inputs are daily; Sharpe ratios here are per day (not annualised)."""
    m, sd, sk, ku = moments(pnl)
    sr = m / sd if sd else 0.0
    n = len(trial_sharpes)
    if n > 1:
        mu = sum(trial_sharpes) / n
        var = sum((s - mu) ** 2 for s in trial_sharpes) / (n - 1)
        sr0 = sqrt(var) * ((1 - EULER) * N.inv_cdf(1 - 1 / n) + EULER * N.inv_cdf(1 - 1 / (n * e)))
    else:
        sr0 = 0.0
    T = len(pnl)
    den = sqrt(max(1 - sk * sr + (ku - 1) / 4 * sr * sr, 1e-12))
    return {"sr_daily": sr, "sr0_daily": sr0, "skew": sk, "kurt": ku, "trials": n,
            "dsr": N.cdf((sr - sr0) * sqrt(T - 1) / den)}


def strategies(data: dict) -> list[dict]:
    """data: {"us5y","us30y","dff","baa","aaa": [(date, value)]} from FRED."""
    out = []
    # 5s30s curve
    d, (y5, y30) = align(data["us5y"], data["us30y"])
    slope = [(b - a) * 100 for a, b in zip(y5, y30)]
    z = rolling_z(slope, 252)
    pos, state = [], 0
    for zz in z:  # enter when unusually flat, exit back at the average
        if zz is not None:
            state = 1 if zz < -1 else (0 if zz >= 0 else state)
        pos.append(state)
    out.append({"id": "curve_mr", "idea": "steepener", "name": "Steepener when the curve is unusually flat",
                "rule": "Long 5s30s steepener when the slope is more than 1 standard deviation below its 1-year average; exit when it returns to the average.",
                "cost_bp": 1.0, "dates": d, "spread": slope, "pos": pos})
    dd, (y5b, y30b, ff) = align(data["us5y"], data["us30y"], data["dff"])
    slope_b = [(b - a) * 100 for a, b in zip(y5b, y30b)]
    pos_h = [1 if i >= 63 and ff[i] - ff[i - 63] > 0.1 else 0 for i in range(len(ff))]
    out.append({"id": "curve_hike", "idea": "steepener", "name": "Steepener while the Fed is hiking",
                "rule": "Long 5s30s steepener whenever the effective fed funds rate is more than 10 bp above its level three months earlier.",
                "cost_bp": 1.0, "dates": dd, "spread": slope_b, "pos": pos_h})
    # Credit quality spread (Moody's Baa minus Aaa)
    dc, (baa, aaa) = align(data["baa"], data["aaa"])
    q = [(a - b) * 100 for a, b in zip(baa, aaa)]
    pos_m = [0 if i < 63 else (1 if q[i] - q[i - 63] > 0 else -1) for i in range(len(q))]
    out.append({"id": "credit_mom", "idea": "credit", "name": "Credit decompression: follow widening",
                "rule": "Long the Baa−Aaa spread (gain if it widens) when it has widened over the past three months; short it when it has narrowed.",
                "cost_bp": 2.0, "dates": dc, "spread": q, "pos": pos_m})
    zq = rolling_z(q, 252)
    pos_r = [0 if zz is None or abs(zz) < 1 else (-1 if zz > 0 else 1) for zz in zq]
    out.append({"id": "credit_mr", "idea": "credit", "name": "Credit: fade the extremes",
                "rule": "Short the Baa−Aaa spread when it is more than 1 standard deviation above its 1-year average, long when more than 1 below.",
                "cost_bp": 2.0, "dates": dc, "spread": q, "pos": pos_r})
    return out


def build(data: dict) -> dict:
    S = strategies(data)
    for s in S:
        s["pnl"] = run(s["dates"], s["spread"], s["pos"], s["cost_bp"])
        s["gross"] = run(s["dates"], s["spread"], s["pos"], 0.0)
    trial_sr = [moments(s["pnl"])[0] / (moments(s["pnl"])[1] or 1) for s in S]
    res = []
    for s in S:
        d, p, q = s["dates"], s["pnl"], s["pos"]
        k = next((i for i, x in enumerate(d) if x >= SPLIT), len(d))
        eq, curve = 0.0, []
        for i, (dt, x) in enumerate(zip(d, p)):
            eq += x
            if i == len(d) - 1 or d[i + 1][:7] != dt[:7]:  # month-end points for the chart
                curve.append([dt, round(eq, 1)])
        res.append({
            "id": s["id"], "idea": s["idea"], "name": s["name"], "rule": s["rule"], "cost_bp": s["cost_bp"],
            "full": stats(d, p, q), "gross": stats(d, s["gross"], q), "in_sample": stats(d[:k], p[:k], q[:k]) if k > 300 else None,
            "out_sample": stats(d[k:], p[k:], q[k:]) if len(d) - k > 300 else None,
            "deflated": deflated_sharpe(p, trial_sr), "equity": curve,
            "position_now": q[-1], "spread_now_bp": s["spread"][-1],
        })
    return {"split": SPLIT, "strategies": res}
