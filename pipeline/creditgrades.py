"""CreditGrades: equity-implied default probabilities and CDS spreads.

Finger, Finkelstein, Lardy, Pan, Ta & Tierney (2002), "CreditGrades Technical Document",
RiskMetrics Group. A structural model: the firm defaults when its asset value falls to a
default barrier L*D, where D is debt per share and the recovery L is uncertain
(lognormal with mean L_BAR and standard deviation LAMBDA). The uncertain barrier is what
gives the model realistic short-dated spreads, unlike plain Merton.

Inputs per name: share price S, equity volatility sigma_S, debt per share D, risk-free r.
Standard parameters from the technical document: L_BAR = 0.5, LAMBDA = 0.3.
R = 0.4 is the recovery on the CDS (market convention for senior unsecured).

Pure standard library so it runs in the data pipeline with no dependencies.
"""

from __future__ import annotations

import math
from dataclasses import dataclass

L_BAR = 0.5
LAMBDA = 0.3
RECOVERY = 0.4


def _phi(x: float) -> float:
    return 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))


@dataclass(frozen=True)
class Firm:
    S: float  # share price
    sigma_s: float  # equity volatility (annualised, decimal)
    D: float  # debt per share
    r: float = 0.04  # risk-free rate (continuous, decimal)

    def __post_init__(self):
        if self.S <= 0 or self.sigma_s <= 0 or self.D < 0:
            raise ValueError("need S > 0, sigma_s > 0, D >= 0")

    @property
    def sigma(self) -> float:
        """Asset volatility implied by de-levering equity volatility."""
        return self.sigma_s * self.S / (self.S + L_BAR * self.D)

    @property
    def d(self) -> float:
        """Distance of assets above the expected barrier (ratio, includes barrier uncertainty)."""
        return (self.S + L_BAR * self.D) / (L_BAR * self.D) * math.exp(LAMBDA**2)


def survival(f: Firm, t: float) -> float:
    """Probability the firm has not defaulted by time t (years)."""
    if f.D == 0:
        return 1.0
    a = math.sqrt(f.sigma**2 * t + LAMBDA**2)
    ld = math.log(f.d)
    p = _phi(-a / 2 + ld / a) - f.d * _phi(-a / 2 - ld / a)
    return min(1.0, max(0.0, p))


def default_prob(f: Firm, t: float) -> float:
    return 1.0 - survival(f, t)


def cds_spread(f: Firm, t: float = 5.0, recovery: float = RECOVERY) -> float:
    """Par CDS spread (decimal per year) for maturity t, closed form from the technical document."""
    if f.D == 0:
        return 0.0
    r, s2, d = f.r, f.sigma**2, f.d
    ld = math.log(d)
    xi = LAMBDA**2 / s2
    z = math.sqrt(0.25 + 2 * r / s2)

    def G(u: float) -> float:
        su = f.sigma * math.sqrt(u)
        return (d ** (z + 0.5) * _phi(-ld / su - z * su)
                + d ** (-z + 0.5) * _phi(-ld / su + z * su))

    H = math.exp(r * xi) * (G(t + xi) - G(xi))
    p0 = survival(f, 0.0)
    pt = survival(f, t)
    num = 1 - p0 + H
    den = p0 - pt * math.exp(-r * t) - H
    if den <= 0:
        return float("nan")
    return r * (1 - recovery) * num / den


def curve(f: Firm, tenors=(1, 3, 5, 7, 10)) -> dict[float, float]:
    return {t: cds_spread(f, t) for t in tenors}


def shocked(f: Firm, equity_move: float, t: float = 5.0) -> float:
    """5y spread if the share price moves by equity_move (e.g. -0.2), debt and equity vol unchanged."""
    return cds_spread(Firm(f.S * (1 + equity_move), f.sigma_s, f.D, f.r), t)


def summary(f: Firm) -> dict:
    """Everything the site shows for one name, spreads in basis points."""
    c = curve(f)
    return {
        "cds_bp": {str(k): round(v * 1e4, 1) for k, v in c.items()},
        "cds5_bp": round(c[5] * 1e4, 1),
        "pd5": round(default_prob(f, 5.0), 4),
        "pd1": round(default_prob(f, 1.0), 4),
        "asset_vol": round(f.sigma, 4),
        "leverage": round(L_BAR * f.D / (f.S + L_BAR * f.D), 4),
        "eq_down20_bp": round(shocked(f, -0.2) * 1e4, 1),
        "eq_up20_bp": round(shocked(f, 0.2) * 1e4, 1),
    }
