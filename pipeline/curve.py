"""Treasury curve model.

Nelson–Siegel with the Diebold–Li decay fixed at 0.0609 per month (0.7308 per year):

    y(t) = b0 + b1 * (1 - e) / (l t) + b2 * ((1 - e) / (l t) - e),   e = exp(-l t)

b0 is the long-run level, -b1 the slope (long minus short), b2 the hump in the belly.
With l fixed the fit is ordinary least squares, solved through the normal equations.

PCA runs on daily changes (bp) across all tenors over the last year: the first three
components are the classic level, slope and curvature factors.
"""

from math import exp, sqrt

from .linalg import covariance, jacobi_eig, solve

LAMBDA = 0.0609 * 12
TENORS = [("us1m", 1 / 12, "1M"), ("us3m", 0.25, "3M"), ("us6m", 0.5, "6M"), ("us1y", 1, "1Y"),
          ("us2y", 2, "2Y"), ("us3y", 3, "3Y"), ("us5y", 5, "5Y"), ("us7y", 7, "7Y"),
          ("us10y", 10, "10Y"), ("us20y", 20, "20Y"), ("us30y", 30, "30Y")]


def ns_loadings(t: float, lam: float = LAMBDA) -> tuple[float, float, float]:
    x = lam * t
    e = exp(-x)
    f = (1 - e) / x
    return 1.0, f, f - e


def fit_ns(taus: list[float], ys: list[float], lam: float = LAMBDA) -> list[float]:
    X = [ns_loadings(t, lam) for t in taus]
    XtX = [[sum(r[i] * r[j] for r in X) for j in range(3)] for i in range(3)]
    Xty = [sum(r[i] * y for r, y in zip(X, ys)) for i in range(3)]
    return solve(XtX, Xty)


def ns_yield(beta: list[float], t: float, lam: float = LAMBDA) -> float:
    return sum(b * l for b, l in zip(beta, ns_loadings(t, lam)))


def panel(series: dict) -> tuple[list[str], list[list[float]]]:
    """Dates on which every tenor has an observation, with the yields in TENORS order."""
    maps = [dict(map(tuple, series[k]["obs"])) for k, _, _ in TENORS]
    dates = sorted(set.intersection(*(set(m) for m in maps)))
    return dates, [[m[d] for m in maps] for d in dates]


def pca(changes: list[list[float]], k: int = 3) -> dict:
    vals, vecs = jacobi_eig(covariance(changes))
    total = sum(v for v in vals if v > 0)
    comps = []
    for i in range(k):
        v = [vecs[r][i] for r in range(len(vecs))]
        if i == 0 and sum(v) < 0:  # level: all loadings positive
            v = [-x for x in v]
        if i == 1 and v[-1] < v[0]:  # slope: long end up
            v = [-x for x in v]
        if i == 2 and v[len(v) // 2] > 0:  # curvature: belly down relative to the wings
            v = [-x for x in v]
        comps.append({"share": vals[i] / total, "vol_bp": sqrt(max(vals[i], 0)), "loadings": v})
    return {"components": comps}


def build(series: dict, window: int = 252) -> dict:
    dates, Y = panel(series)
    if len(dates) < 30:
        raise ValueError("not enough complete curve observations")
    taus = [t for _, t, _ in TENORS]
    betas = [fit_ns(taus, y) for y in Y]
    last_y, last_b = Y[-1], betas[-1]
    fitted = [ns_yield(last_b, t) for t in taus]
    resid_bp = [(a - f) * 100 for a, f in zip(last_y, fitted)]
    rmse = sqrt(sum(r * r for r in resid_bp) / len(resid_bp))
    ch = [[(b - a) * 100 for a, b in zip(Y[i - 1], Y[i])] for i in range(max(1, len(Y) - window), len(Y))]
    P = pca(ch)
    today = ch[-1]
    for c in P["components"]:
        c["today_bp"] = sum(l * x for l, x in zip(c["loadings"], today))  # score of today's move
    i5, i30 = [k for k, _, _ in TENORS].index("us5y"), [k for k, _, _ in TENORS].index("us30y")
    slope_act = (last_y[i30] - last_y[i5]) * 100
    slope_fit = (fitted[i30] - fitted[i5]) * 100
    return {
        "date": dates[-1], "lambda": LAMBDA, "labels": [l for _, _, l in TENORS], "taus": taus,
        "actual": last_y, "fitted": fitted, "resid_bp": resid_bp, "rmse_bp": rmse,
        "smooth": [[t, ns_yield(last_b, t)] for t in [0.08 + i * 0.25 for i in range(121)]],
        "betas": [[d, round(b[0], 4), round(b[1], 4), round(b[2], 4)] for d, b in zip(dates, betas)],
        "pca": P, "pca_window": len(ch), "today_change_bp": today,
        "s5s30": {"actual_bp": slope_act, "fitted_bp": slope_fit, "resid_bp": slope_act - slope_fit},
        "repo": last_y[1], "carry": carry_roll(last_b, last_y[1]), "forwards": forwards(last_b),
    }


# ---------- Carry, roll-down and forwards (from the fitted curve) ----------

CARRY_TENORS = [1, 2, 3, 5, 7, 10, 20, 30]


def mod_duration(y_pct: float, T: float) -> float:
    """Modified duration of a par bond paying semi-annual coupons at yield y (per cent)."""
    y = y_pct / 100
    return T if y == 0 else (1 - (1 + y / 2) ** (-2 * T)) / y


def carry_roll(beta, repo_pct: float, horizon: float = 0.25) -> list[dict]:
    """Expected 3-month return of holding each maturity, in basis points of yield, if the curve does not move.
    carry: coupon income minus funding at the 3-month bill rate, converted to yield terms by duration.
    roll:  the bond ages by three months and is revalued at the shorter point on the same curve."""
    out = []
    for T in CARRY_TENORS:
        y, y_roll = ns_yield(beta, T), ns_yield(beta, max(T - horizon, 1 / 12))
        d = mod_duration(y, T)
        carry = (y - repo_pct) * horizon * 100 / d
        roll = (y - y_roll) * 100
        out.append({"tenor": T, "yield": y, "duration": d, "carry_bp": carry, "roll_bp": roll,
                    "total_bp": carry + roll, "total_pct": (carry + roll) * d / 100})
    return out


def forward(beta, start: float, length: float) -> float:
    """Annually compounded forward rate (per cent) for `length` years starting in `start` years.
    Fitted par yields are used as zero rates: a close approximation for Treasuries, noted on the site."""
    za, zb = ns_yield(beta, start) / 100 if start > 0 else 0.0, ns_yield(beta, start + length) / 100
    return (((1 + zb) ** (start + length) / (1 + za) ** start) ** (1 / length) - 1) * 100


FORWARDS = [("1y in 1y", 1, 1), ("2y in 1y", 1, 2), ("5y in 1y", 1, 5), ("10y in 1y", 1, 10), ("5y in 5y", 5, 5), ("10y in 10y", 10, 10)]


def forwards(beta) -> list[dict]:
    out = []
    for name, a, n in FORWARDS:
        spot = ns_yield(beta, n)
        f = forward(beta, a, n)
        out.append({"name": name, "start": a, "length": n, "spot": spot, "forward": f, "implied_change_bp": (f - spot) * 100})
    return out
