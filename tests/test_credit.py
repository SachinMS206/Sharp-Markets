import math
import unittest

from pipeline import creditgrades as cg
from pipeline import credit


def numeric_spread(f, T=5.0, n=20000):
    """Price the CDS by brute-force integration of the survival curve."""
    dt = T / n
    p0 = cg.survival(f, 0.0)
    prot, prem, prev = (1 - cg.RECOVERY) * (1 - p0), 0.0, p0
    for i in range(1, n + 1):
        t = i * dt
        p = cg.survival(f, t)
        df = math.exp(-f.r * t)
        prot += (1 - cg.RECOVERY) * (prev - p) * df
        prem += p * df * dt
        prev = p
    return prot / prem


class CreditGrades(unittest.TestCase):
    def test_closed_form_matches_numeric_pricing(self):
        for S, v, D in ((30, .4, 60), (100, .25, 100), (10, .7, 80)):
            f = cg.Firm(S, v, D, .04)
            self.assertAlmostEqual(cg.cds_spread(f), numeric_spread(f), delta=2e-6 + 1e-4 * cg.cds_spread(f))

    def test_spread_rises_with_leverage_and_vol(self):
        base = cg.cds_spread(cg.Firm(50, .3, 50))
        self.assertGreater(cg.cds_spread(cg.Firm(50, .3, 80)), base)
        self.assertGreater(cg.cds_spread(cg.Firm(50, .45, 50)), base)
        self.assertGreater(cg.shocked(cg.Firm(50, .3, 50), -.2), base)

    def test_no_debt_no_risk(self):
        f = cg.Firm(50, .3, 0.0)
        self.assertEqual(cg.cds_spread(f), 0.0)
        self.assertEqual(cg.default_prob(f, 5), 0.0)

    def test_probabilities_are_valid_and_increase_with_time(self):
        f = cg.Firm(20, .5, 60)
        ps = [cg.default_prob(f, t) for t in (0, 1, 3, 5, 10)]
        self.assertTrue(all(0 <= p <= 1 for p in ps))
        self.assertEqual(ps, sorted(ps))


def fact(val, end, filed, form="10-Q"):
    return {"val": val, "end": end, "filed": filed, "form": form}


DOC = {"facts": {
    "us-gaap": {"Liabilities": {"units": {"USD": [
        fact(90e9, "2024-12-31", "2025-02-05", "10-K"),
        fact(80e9, "2023-12-31", "2025-02-05", "10-K"),       # prior-year column in the same 10-K
        fact(100e9, "2025-03-31", "2025-04-30"),
        fact(7e9, "2025-03-31", "2025-04-30", "8-K"),          # ignored form
    ]}}},
    "dei": {"EntityCommonStockSharesOutstanding": {"units": {"shares": [
        fact(4e9, "2025-01-31", "2025-02-05", "10-K"),
        fact(4e9, "2025-04-25", "2025-04-30"),
    ]}}},
}}


class Fundamentals(unittest.TestCase):
    def test_point_in_time_and_latest_period_in_each_filing(self):
        f = credit.parse_fundamentals(DOC)
        self.assertEqual([x["filed"] for x in f], ["2025-02-05", "2025-04-30"])
        self.assertEqual(f[0]["liabilities"], 90e9)   # not the prior-year column
        prices = [{"date": "2025-03-01", "split": 1.0}, {"date": "2025-05-01", "split": 1.0}]
        self.assertEqual(credit.debt_per_share(f, prices, "2025-03-01")[0], 22.5)   # before Q1 was filed
        self.assertEqual(credit.debt_per_share(f, prices, "2025-05-01")[0], 25.0)
        self.assertIsNone(credit.debt_per_share(f, prices, "2025-01-01"))

    def test_split_after_filing_adjusts_shares(self):
        f = credit.parse_fundamentals(DOC)
        prices = [{"date": "2025-05-01", "split": 1.0}, {"date": "2025-05-02", "split": 2.0}]
        self.assertEqual(credit.debt_per_share(f, prices, "2025-05-02")[0], 12.5)

    def test_tiingo_parse(self):
        rows = [{"date": "2025-01-03T00:00:00.000Z", "close": 10, "adjClose": 9.5, "splitFactor": 1.0},
                {"date": "2025-01-02T00:00:00.000Z", "close": 11, "adjClose": 10.4, "splitFactor": 1.0},
                {"date": "2025-01-06T00:00:00.000Z", "close": None, "adjClose": None}]
        p = credit.parse_tiingo(rows)
        self.assertEqual([x["date"] for x in p], ["2025-01-02", "2025-01-03"])


class BuildName(unittest.TestCase):
    def test_build_on_synthetic_prices(self):
        import random
        random.seed(1)
        prices, px = [], 20.0
        d0 = __import__("datetime").date(2024, 1, 1)
        for i in range(1400):
            px *= math.exp(random.gauss(0, .025))
            prices.append({"date": (d0 + __import__("datetime").timedelta(days=i)).isoformat(),
                           "close": px, "adj": px, "split": 1.0})
        fund = [{"filed": "2023-06-01", "end": "2023-03-31", "liabilities": 60e9, "shares": 1e9, "form": "10-Q"}, {"filed": "2027-09-01", "end": "2027-06-30", "liabilities": 60e9, "shares": 1e9, "form": "10-Q"}]
        r = credit.build_name(prices, fund, [("2024-01-01", 4.0)])
        self.assertTrue(0 < r["cds5_bp"] < 5000)
        self.assertAlmostEqual(r["eq_vol"], .025 * math.sqrt(252), delta=.06)
        self.assertEqual(len(r["cds_bp"]), 5)
        self.assertEqual(r["hist"][-1][1], r["cds5_bp"])


if __name__ == "__main__":
    unittest.main()


class CreditMacro(unittest.TestCase):
    def setUp(self):
        from datetime import date, timedelta
        from pipeline import credit_macro as cm
        self.cm = cm
        d0 = date(2024, 1, 1)
        days = [(d0 + timedelta(days=i)).isoformat() for i in range(800)]
        self.data = {sid: [(d, 1.0 + 0.3 * k + 0.001 * i) for i, d in enumerate(days)]
                     for k, (_, sid) in enumerate(cm.LADDER)}
        self.data["BAMLH0A0HYM2"] = [(d, 3.0) for d in days]
        self.data["BAMLC0A0CM"] = [(d, 1.0) for d in days]

    def test_ladder_levels_in_bp_and_ordered(self):
        r = self.cm.build(self.data, None)
        lv = [x["level"] for x in r["ladder"]]
        self.assertEqual(lv, sorted(lv))
        self.assertAlmostEqual(r["ladder"][0]["level"], (1.0 + 0.799) * 100, places=1)
        self.assertAlmostEqual(r["ladder"][0]["chg"]["1m"], 3.0, places=1)   # 0.001%/day x 30 days = 3 bp
        self.assertEqual(r["ladder"][0]["pct"], 1.0)

    def test_quality_cliff_and_implied_default(self):
        r = self.cm.build(self.data, None)
        self.assertAlmostEqual(r["spreads"]["bb_bbb"]["level"], 30.0, places=1)
        self.assertAlmostEqual(r["spreads"]["hy_ig"]["level"], 200.0, places=1)
        self.assertAlmostEqual(r["hy_implied_default"], 0.05, places=4)

    def test_ebp_parse(self):
        t = "date,gz_spread,ebp,est_prob\n2025-09-01,1.80,-0.20,0.10\n2025-10-01,1.90,0.05,NA\n"
        e = self.cm.parse_ebp(t)
        self.assertEqual(len(e), 2)
        self.assertIsNone(e[1]["prob"])
        r = self.cm.build({}, e)
        self.assertEqual(r["ebp"]["ebp"], 0.05)


class DerivedLiabilities(unittest.TestCase):
    def test_missing_liabilities_tag_is_derived_from_balance_sheet(self):
        doc = {"facts": {"us-gaap": {
            "Liabilities": {"units": {"USD": [fact(50e9, "2016-12-31", "2017-02-18", "10-K")]}},
            "LiabilitiesAndStockholdersEquity": {"units": {"USD": [fact(60e9, "2016-12-31", "2017-02-18", "10-K"),
                                                                   fact(90e9, "2026-09-30", "2026-10-29")]}},
            "StockholdersEquity": {"units": {"USD": [fact(10e9, "2016-12-31", "2017-02-18", "10-K"),
                                                     fact(30e9, "2026-09-30", "2026-10-29")]}}},
            "dei": {"EntityCommonStockSharesOutstanding": {"units": {"shares": [fact(1e9, "2026-10-20", "2026-10-29"),
                                                                              fact(1e9, "2017-01-31", "2017-02-18", "10-K")]}}}}}
        f = credit.parse_fundamentals(doc)
        self.assertEqual([x["filed"] for x in f], ["2017-02-18", "2026-10-29"])
        self.assertEqual(f[-1]["liabilities"], 60e9)
        self.assertEqual(f[0]["liabilities"], 50e9)   # reported tag kept where present


class Live(unittest.TestCase):
    def test_reprice_moves_with_price_and_matches_close_at_close_price(self):
        from datetime import datetime, timezone
        from pipeline import credit_live as cl
        f = cg.Firm(20, .45, 60, .04)
        name = {"price": 20, "eq_vol": .45, "debt_ps": 60, "rate": .04, "cds5_bp": round(cg.cds_spread(f) * 1e4, 1),
                "date": "2026-11-30"}
        same = cl.reprice(name, 20)
        self.assertAlmostEqual(same["chg_bp"], 0, places=0)
        down = cl.reprice(name, 16)
        self.assertGreater(down["chg_bp"], 0)
        self.assertAlmostEqual(down["px_chg_pct"], -20.0)
        q = cl.parse_iex([{"ticker": "x", "tngoLast": 16, "prevClose": 20, "timestamp": "2026-12-01T15:00:00Z"},
                          {"ticker": "HYG", "last": 79.0, "prevClose": 80.0, "timestamp": "2026-12-01T15:00:01Z"},
                          {"ticker": "BAD", "tngoLast": None, "prevClose": 1}])
        doc = cl.build({"names": {"X": name}}, q, datetime(2026, 12, 1, 15, 5, tzinfo=timezone.utc))
        self.assertIn("X", doc["names"])
        self.assertAlmostEqual(doc["etfs"]["HYG"]["chg_pct"], -1.25)
        self.assertEqual(doc["quotes_asof"], "2026-12-01T15:00:01Z")


class Fundamentals_TTM(unittest.TestCase):
    def test_ttm_and_leverage(self):
        from pipeline import fundamentals as fu
        def d(val, start, end, filed, form="10-Q"):
            return {"val": val, "start": start, "end": end, "filed": filed, "form": form}
        def i(val, end, filed, form="10-Q"):
            return {"val": val, "end": end, "filed": filed, "form": form}
        doc = {"facts": {"us-gaap": {
            "OperatingIncomeLoss": {"units": {"USD": [
                d(100e9, "2024-01-01", "2024-12-31", "2025-02-10", "10-K"),
                d(60e9, "2024-01-01", "2024-06-30", "2024-08-01"),
                d(70e9, "2025-01-01", "2025-06-30", "2025-08-01")]}},
            "DepreciationDepletionAndAmortization": {"units": {"USD": [
                d(20e9, "2024-01-01", "2024-12-31", "2025-02-10", "10-K"),
                d(10e9, "2024-01-01", "2024-06-30", "2024-08-01"),
                d(10e9, "2025-01-01", "2025-06-30", "2025-08-01")]}},
            "InterestExpense": {"units": {"USD": [d(6e9, "2024-01-01", "2024-12-31", "2025-02-10", "10-K")]}},
            "LongTermDebt": {"units": {"USD": [i(300e9, "2025-06-30", "2025-08-01"), i(280e9, "2024-12-31", "2025-02-10", "10-K")]}},
            "CashAndCashEquivalentsAtCarryingValue": {"units": {"USD": [i(40e9, "2025-06-30", "2025-08-01")]}}}}}
        m = fu.metrics(doc, "2025-09-01")
        self.assertEqual(m["ebitda_bn"], 130.0)        # (100 + 70 - 60) + (20 + 10 - 10)
        self.assertEqual(m["debt_bn"], 300.0)
        self.assertEqual(m["net_lev"], 2.0)             # (300 - 40) / 130
        self.assertEqual(m["coverage"], 21.7)           # 130 / 6 (FY only)
        before = fu.metrics(doc, "2025-03-01")          # before the Q2 filing was public
        self.assertEqual(before["ebitda_bn"], 120.0)
        self.assertEqual(before["debt_bn"], 280.0)


class FundamentalsGuards(unittest.TestCase):
    def test_implausible_debt_is_dropped(self):
        from pipeline import fundamentals as fu
        doc = {"facts": {"us-gaap": {"LongTermDebt": {"units": {"USD": [
            {"val": 0.3e9, "end": "2025-06-30", "filed": "2025-08-01", "form": "10-Q"}]}}}}}
        self.assertIsNone(fu.metrics(doc, "2025-09-01", liabilities=200e9)["debt_bn"])
        self.assertEqual(fu.metrics(doc, "2025-09-01", liabilities=5e9)["debt_bn"], 0.3)
