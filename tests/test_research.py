"""Offline tests for the research layer: linear algebra, curve model, backtests, events, ledger."""

import json
import random
import sys
import unittest
from datetime import date, timedelta
from math import isclose
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from pipeline import backtest, curve, events, ledger  # noqa: E402
from pipeline.linalg import covariance, jacobi_eig, solve  # noqa: E402


def bdays(n, start=date(2026, 1, 1)):
    d, out = start, []
    while len(out) < n:
        if d.weekday() < 5:
            out.append(d.isoformat())
        d += timedelta(days=1)
    return out


class LinAlg(unittest.TestCase):
    def test_solve(self):
        x = solve([[2, 1, 0], [1, 3, 1], [0, 1, 4]], [3, 5, 5])
        for a, b in zip(x, [1, 1, 1]):
            self.assertAlmostEqual(a, b, places=12)

    def test_singular(self):
        with self.assertRaises(ValueError):
            solve([[1, 2], [2, 4]], [1, 2])

    def test_jacobi_known(self):
        vals, vecs = jacobi_eig([[2.0, 1.0], [1.0, 2.0]])
        self.assertAlmostEqual(vals[0], 3)
        self.assertAlmostEqual(vals[1], 1)
        self.assertAlmostEqual(abs(vecs[0][0]), 2 ** -0.5)

    def test_jacobi_reconstructs(self):
        rnd = random.Random(1)
        X = [[rnd.gauss(0, 1) for _ in range(6)] for _ in range(50)]
        S = covariance(X)
        vals, V = jacobi_eig(S)
        for i in range(6):
            for j in range(6):
                self.assertAlmostEqual(sum(V[i][k] * vals[k] * V[j][k] for k in range(6)), S[i][j], places=10)
        self.assertEqual(vals, sorted(vals, reverse=True))


class Curve(unittest.TestCase):
    def synth(self, n=80, beta=(5.0, -1.0, 0.5)):
        taus = [t for _, t, _ in curve.TENORS]
        ds = bdays(n)
        rnd = random.Random(7)
        s = {k: {"obs": []} for k, _, _ in curve.TENORS}
        for i, d in enumerate(ds):
            lvl = rnd.gauss(0, 0.03)
            b = (beta[0] + 0.01 * i, beta[1], beta[2])
            for (k, t, _) in curve.TENORS:
                s[k]["obs"].append([d, curve.ns_yield(b, t) + lvl])
        return s, taus

    def test_fit_recovers_betas(self):
        taus = [t for _, t, _ in curve.TENORS]
        b = [4.8, -0.9, 0.7]
        fit = curve.fit_ns(taus, [curve.ns_yield(b, t) for t in taus])
        for a, c in zip(fit, b):
            self.assertAlmostEqual(a, c, places=10)

    def test_build_on_ns_curve(self):
        s, _ = self.synth()
        r = curve.build(s)
        self.assertLess(r["rmse_bp"], 1e-6)  # an exact Nelson–Siegel curve fits perfectly
        pc1 = r["pca"]["components"][0]
        self.assertGreater(pc1["share"], 0.99)  # moves are pure parallel shifts
        self.assertTrue(all(l > 0 for l in pc1["loadings"]))
        self.assertAlmostEqual(r["s5s30"]["resid_bp"], 0, places=6)

    def test_needs_complete_panel(self):
        s, _ = self.synth(n=10)
        with self.assertRaises(ValueError):
            curve.build(s)


class Backtest(unittest.TestCase):
    def test_pnl_uses_yesterdays_position_and_costs(self):
        pnl = backtest.run(None, [0, 10, 15, 12], [1, 1, 0, 0], cost_bp=1.0)
        # day1: +10 (pos0=1); day2: +5 (pos1=1), no change before; day3: pos2=0 earns 0, cost on change 1->0
        self.assertEqual(pnl, [0.0, 10.0, 5.0, -1.0])

    def test_gap_earns_nothing(self):
        pnl = backtest.run(["2002-02-01", "2006-02-09", "2006-02-10"], [50, 90, 95], [1, 1, 1], cost_bp=0)
        self.assertEqual(pnl, [0.0, 0.0, 5.0])

    def test_rolling_z(self):
        z = backtest.rolling_z([1, 2, 3, 4, 5], 3)
        self.assertIsNone(z[1])
        self.assertAlmostEqual(z[2], (3 - 2) / (2 / 3) ** 0.5)

    def test_stats_drawdown(self):
        s = backtest.stats(["a", "b", "c", "d"], [0, 5, -8, 2], [1, 1, 1, 1])
        self.assertEqual(s["max_dd_bp"], -8)
        self.assertEqual(s["total_bp"], -1)

    def test_deflated_sharpe_penalises_more_trials(self):
        rnd = random.Random(3)
        pnl = [rnd.gauss(0.05, 1) for _ in range(2000)]
        few = backtest.deflated_sharpe(pnl, [0.05, 0.0])["dsr"]
        many = backtest.deflated_sharpe(pnl, [0.05, 0.0, 0.04, -0.03, 0.06, 0.02, -0.05, 0.03])["dsr"]
        self.assertLess(many, few)
        self.assertTrue(0 <= many <= 1)

    def test_build_on_synthetic_history(self):
        rnd = random.Random(5)
        ds = bdays(900, date(2014, 1, 1))
        walk = lambda s0, v: [s0 := s0 + rnd.gauss(0, v) for _ in ds]  # noqa: E731
        data = {k: list(zip(ds, walk(s0, 0.03))) for k, s0 in
                [("us5y", 2.0), ("us30y", 3.0), ("dff", 1.0), ("baa", 5.0), ("aaa", 4.0)]}
        r = backtest.build(data)
        self.assertEqual(len(r["strategies"]), 4)
        for s in r["strategies"]:
            self.assertIsNotNone(s["out_sample"])
            self.assertTrue(0 <= s["deflated"]["dsr"] <= 1)
            json.dumps(s, allow_nan=False)


class Events(unittest.TestCase):
    def test_changes_and_fit(self):
        y2 = [("2026-01-01", 4.0), ("2026-01-02", 4.10), ("2026-01-05", 4.05)]
        sp = [("2026-01-01", 100.0), ("2026-01-02", 99.0), ("2026-01-05", 99.5)]
        ch = events.daily_changes(y2, sp)
        self.assertAlmostEqual(ch[0][1], 10)
        self.assertAlmostEqual(ch[0][2], -1)
        f = events.ols([1, 2, 3, 4], [2, 4, 6, 8])
        self.assertAlmostEqual(f["beta"], 2)
        self.assertAlmostEqual(f["r2"], 1)

    def test_build(self):
        ds = bdays(1500, date(2021, 1, 1))
        rnd = random.Random(9)
        y, s, y2, sp = 1.0, 4000.0, [], []
        fomc = set(events.FOMC)
        for d in ds:
            dy = rnd.gauss(0, 0.12 if d in fomc else 0.04)
            y += dy
            s *= 1 - 0.05 * dy + rnd.gauss(0, 0.005)
            y2.append((d, y))
            sp.append((d, s))
        r = events.build(y2, sp)
        self.assertGreater(r["events"]["FOMC"]["ratio_2y"], 1.5)
        self.assertLess(r["events"]["FOMC"]["fit"]["beta"], 0)


class Ledger(unittest.TestCase):
    def series(self, **cols):
        return {k: {"obs": v} for k, v in cols.items()}

    def test_long_spread_to_target(self):
        idea = {"id": "x", "dir": "Steepener", "date": "30 Nov 2026", "entry": 58, "target": 85, "stop": 45,
                "expr": {"a": "us30y", "op": "-", "b": "us5y", "mult": 100}, "option": None}
        s = self.series(us30y=[["2026-11-30", 5.33], ["2026-12-01", 5.50], ["2026-12-02", 5.70]],
                        us5y=[["2026-11-30", 4.75], ["2026-12-01", 4.80], ["2026-12-02", 4.84]])
        m = ledger.mark(idea, s)
        self.assertEqual(len(m["marks"]), 2)  # the pitch-date close is not a mark
        self.assertAlmostEqual(m["marks"][0][2], (70 - 58) / 13, places=3)
        self.assertTrue(m["status"].startswith("Target hit 2026-12-02"))

    def test_short_stopped(self):
        idea = {"id": "o", "dir": "Short", "date": "30 Nov 2026", "entry": 90.6, "target": 80, "stop": 97,
                "expr": {"a": "brent"}, "option": None}
        m = ledger.mark(idea, self.series(brent=[["2026-12-01", 92.0], ["2026-12-02", 97.5]]))
        self.assertAlmostEqual(m["marks"][0][2], -(92 - 90.6) / 6.4, places=3)
        self.assertTrue(m["status"].startswith("Stopped"))

    def test_option_r_is_return_on_premium(self):
        idea = {"id": "u", "dir": "Long (capped)", "date": "30 Nov 2026", "entry": 159.51, "target": 163, "stop": None,
                "expr": {"a": "usdjpy"}, "option": {"K1": 160, "K2": 163, "T": 1 / 12, "vol": 10, "rd": 1.25, "rf": 3.9}}
        m = ledger.mark(idea, self.series(usdjpy=[["2026-12-01", 159.51]]))
        self.assertLess(m["r"], 0)  # same spot one day later: time decay
        self.assertGreater(m["r"], -0.2)

    def test_site_marked_and_waiting(self):
        self.assertEqual(ledger.mark({"id": "g", "expr": None}, {})["marked_by"], "site")
        idea = {"id": "b", "dir": "Long", "date": "30 Nov 2026", "entry": 1, "target": 2, "stop": 0.5,
                "expr": {"a": "z"}, "option": None}
        self.assertIn("Awaiting", ledger.mark(idea, self.series(z=[["2026-11-27", 1.0]]))["status"])

    def test_register_hashes(self):
        import hashlib
        reg = json.loads((ROOT / "ledger" / "ideas.json").read_text())["ideas"]
        for i in reg:
            key = json.dumps([i["id"], i["dir"], i["date"], i["entry"], i["target"], i["stop"]],
                             separators=(",", ":"), ensure_ascii=False)
            self.assertEqual(hashlib.sha256(key.encode()).hexdigest(), i["hash"], i["id"])


if __name__ == "__main__":
    unittest.main()
