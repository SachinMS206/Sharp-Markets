"""Tests for python/quant.py, and a cross-check that the JavaScript library (src/quant.js)
gives the same numbers. Run: python3 -m unittest discover -s tests -p "test_*.py" -v"""
import json, math, pathlib, shutil, subprocess, sys, unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "python"))
import quant as q  # noqa: E402


class TestQuant(unittest.TestCase):
    def test_hull_example(self):
        o = q.black_scholes(42, 40, 0.5, 0.10, 0.20)
        self.assertAlmostEqual(o["call"], 4.76, places=2)
        self.assertAlmostEqual(o["put"], 0.81, places=2)

    def test_put_call_parity(self):
        for S, K, T, r, s, d in [(100, 100, 1, 0.046, 0.24, 0), (120, 100, 0.25, 0.03, 0.4, 0.02)]:
            o = q.black_scholes(S, K, T, r, s, d)
            self.assertAlmostEqual(o["call"] - o["put"], S * math.exp(-d * T) - K * math.exp(-r * T), places=10)

    def test_bond_rules(self):
        self.assertAlmostEqual(q.bond(100, 0.05, 0.05, 10)["price"], 100, places=9)
        self.assertAlmostEqual(q.bond(100, 0.0, 0.04, 7, 1)["macaulay"], 7, places=9)
        for y in (0.01, 0.0494, 0.09):
            self.assertAlmostEqual(q.ytm(q.bond(100, 0.0425, y, 7)["price"], 100, 0.0425, 7), y, places=9)

    def test_dcf_perpetuity(self):
        self.assertAlmostEqual(q.dcf(100, 0, 0, 0.1, 0)["ev"], 1000, places=6)

    def test_portfolio(self):
        p = q.portfolio_stats([0.5, 0.5], [6, 4], [10, 10], [[1, 0], [0, 1]])
        self.assertAlmostEqual(p["vol"], math.sqrt(50), places=12)
        self.assertAlmostEqual(sum(p["risk_contrib"]), 1, places=12)

    @unittest.skipUnless(shutil.which("node"), "node not installed")
    def test_matches_javascript(self):
        js = ("const q=require('./src/quant.js');console.log(JSON.stringify({"
              "bs:q.bs(100,105,0.75,0.04,0.25,0.01),b:q.bond(100,0.045,0.0494,10,2),"
              "y:q.ytm(96.5,100,0.0425,7,2),d:q.dcf(1000,0.1,0.05,0.09,0.025).ev}))")
        out = json.loads(subprocess.check_output(["node", "-e", js], cwd=ROOT))
        py = q.black_scholes(100, 105, 0.75, 0.04, 0.25, 0.01)
        for jk, pk in [("c", "call"), ("p", "put"), ("dc", "delta_call"), ("g", "gamma"), ("v", "vega")]:
            self.assertAlmostEqual(out["bs"][jk], py[pk], places=9, msg=jk)
        b = q.bond(100, 0.045, 0.0494, 10)
        self.assertAlmostEqual(out["b"]["P"], b["price"], places=9)
        self.assertAlmostEqual(out["b"]["mod"], b["modified"], places=9)
        self.assertAlmostEqual(out["y"], q.ytm(96.5, 100, 0.0425, 7), places=9)
        self.assertAlmostEqual(out["d"], q.dcf(1000, 0.1, 0.05, 0.09, 0.025)["ev"], places=6)


if __name__ == "__main__":
    unittest.main()
