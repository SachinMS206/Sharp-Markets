"""Python reference implementation of the Sharp Markets quant library.

Mirrors src/quant.js function for function. tests/test_quant.py checks both against
textbook values and against each other, so the browser tools and this module agree.
"""
from __future__ import annotations
from math import exp, log, sqrt, pi, erf


def ncdf(x: float) -> float:
    """Standard normal CDF, exact via the error function."""
    return 0.5 * (1.0 + erf(x / sqrt(2.0)))


def npdf(x: float) -> float:
    return exp(-x * x / 2.0) / sqrt(2.0 * pi)


def black_scholes(S, K, T, r, sigma, q=0.0):
    """Black–Scholes–Merton price and Greeks with continuous dividend (or foreign rate) q.
    Vega and rho are per 1 percentage point; theta is per calendar day."""
    st = sigma * sqrt(T)
    d1 = (log(S / K) + (r - q + sigma * sigma / 2) * T) / st
    d2 = d1 - st
    dq, dr = exp(-q * T), exp(-r * T)
    return {
        "call": S * dq * ncdf(d1) - K * dr * ncdf(d2),
        "put": K * dr * ncdf(-d2) - S * dq * ncdf(-d1),
        "delta_call": dq * ncdf(d1),
        "delta_put": dq * (ncdf(d1) - 1),
        "gamma": dq * npdf(d1) / (S * st),
        "vega": S * dq * npdf(d1) * sqrt(T) / 100,
        "theta_call": (-S * dq * npdf(d1) * sigma / (2 * sqrt(T)) - r * K * dr * ncdf(d2) + q * S * dq * ncdf(d1)) / 365,
        "rho_call": K * T * dr * ncdf(d2) / 100,
    }


def bond(face, coupon, y, years, freq=2):
    """Fixed-coupon bond: price, Macaulay and modified duration, convexity."""
    n = max(1, round(years * freq))
    cpn, yy = face * coupon / freq, y / freq
    P = D = C = 0.0
    for k in range(1, n + 1):
        cf = cpn + (face if k == n else 0.0)
        df = (1 + yy) ** -k
        P += cf * df
        D += k / freq * cf * df
        C += cf * df * k * (k + 1) / freq ** 2
    mac = D / P
    return {"price": P, "macaulay": mac, "modified": mac / (1 + yy), "convexity": C / (P * (1 + yy) ** 2)}


def ytm(price, face, coupon, years, freq=2):
    """Yield to maturity by bisection (price is monotonic in yield)."""
    lo, hi = -0.05, 1.0
    for _ in range(200):
        mid = (lo + hi) / 2
        if bond(face, coupon, mid, years, freq)["price"] > price:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


def dcf(fcf0, g1, g2, wacc, g_terminal):
    """Two-stage DCF (years 1–5 at g1, 6–10 at g2) with a Gordon-growth terminal value."""
    f, pv = fcf0, 0.0
    for year in range(1, 11):
        f *= 1 + (g1 if year <= 5 else g2)
        pv += f / (1 + wacc) ** year
    tv = f * (1 + g_terminal) / (wacc - g_terminal)
    return {"ev": pv + tv / (1 + wacc) ** 10, "pv_explicit": pv, "pv_terminal": tv / (1 + wacc) ** 10}


def portfolio_stats(w, mu, sd, corr):
    """Expected return, volatility and each asset's share of variance (risk contribution)."""
    n = len(w)
    cov_w = [sum(corr[i][j] * sd[i] * sd[j] * w[j] for j in range(n)) for i in range(n)]
    var = sum(w[i] * cov_w[i] for i in range(n))
    return {"mean": sum(w[i] * mu[i] for i in range(n)), "vol": sqrt(var), "risk_contrib": [w[i] * cov_w[i] / var for i in range(n)]}


def min_var_weight(s1, s2, rho):
    return min(1.0, max(0.0, (s2 * s2 - rho * s1 * s2) / (s1 * s1 + s2 * s2 - 2 * rho * s1 * s2)))


def var_es(value, sigma_h, z=1.645):
    """Parametric (normal) value at risk and expected shortfall."""
    return {"VaR": z * sigma_h * value, "ES": npdf(z) / (1 - ncdf(z)) * sigma_h * value}


if __name__ == "__main__":
    o = black_scholes(42, 40, 0.5, 0.10, 0.20)
    print(f"Hull example: call {o['call']:.4f}, put {o['put']:.4f}")
