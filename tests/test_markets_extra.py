import unittest
from datetime import date, timedelta

from pipeline import markets_extra as mx


def series(n, f, start=date(2024, 1, 1)):
    return [((start + timedelta(days=i)).isoformat(), f(i)) for i in range(n)]


class TermPremium(unittest.TestCase):
    def test_split_adds_up(self):
        data = {}
        for t in mx.TP_TENORS:
            data[f"tp{t}"] = series(800, lambda i, t=t: 0.1 * t + 0.0005 * i)
            data[f"fy{t}"] = series(800, lambda i, t=t: 3.5 + 0.1 * t)
        r = mx.term_premium(data)
        self.assertAlmostEqual(r["yield10"], r["tp10"] + r["exp10"], places=3)
        self.assertEqual(r["pct"], 1.0)
        self.assertAlmostEqual(r["tp_chg_bp"]["1m"], 1.5, places=1)
        self.assertEqual([c["tenor"] for c in r["curve"]], list(mx.TP_TENORS))


class Vix(unittest.TestCase):
    def test_parse_and_inversion(self):
        txt = "DATE,OPEN,HIGH,LOW,CLOSE\n01/03/2024,13,14,12,13.5\n01/02/2024,12,13,11,12.5\n"
        self.assertEqual(mx.parse_cboe(txt), [("2024-01-02", 12.5), ("2024-01-03", 13.5)])
        vix = series(400, lambda i: 30.0 if 100 <= i < 110 else 15.0)
        v3m = series(400, lambda i: 20.0)
        r = mx.vix_curve({"VIX": vix, "VIX3M": v3m})
        self.assertEqual(r["state"], "contango")
        self.assertEqual(len(r["episodes"]), 1)
        self.assertAlmostEqual(r["episodes"][0]["peak"], 1.5)


class Auctions(unittest.TestCase):
    def test_parse_and_compare(self):
        rows = []
        for i in range(8):
            rows.append({"securityType": "Note", "securityTerm": "10-Year", "originalSecurityTerm": "10-Year",
                         "competitiveAuctionCloseDate": f"2026-{i + 1:02d}-10T00:00:00", "highYield": f"{4.0 + i * 0.05:.3f}",
                         "bidToCoverRatio": "2.50" if i < 7 else "2.20",
                         "primaryDealersCompetitiveParAwarded": "6000000000" if i < 7 else "12000000000",
                         "directBiddersCompetitiveParAwarded": "8000000000",
                         "indirectBiddersCompetitiveParAwarded": "28000000000" if i < 7 else "22000000000",
                         "reopening": "No", "inflationProtected": "No", "floatingRate": "No", "cusip": f"X{i}"})
        rows.append({"securityType": "Note", "originalSecurityTerm": "10-Year", "inflationProtected": "Yes", "highYield": "1",
                     "bidToCoverRatio": "2", "competitiveAuctionCloseDate": "2026-12-01", "primaryDealersCompetitiveParAwarded": "1"})
        r = mx.auctions(rows)
        last = r["latest"][0]
        self.assertEqual(last["term"], "10-Year")
        self.assertEqual(last["btc"], 2.2)
        self.assertEqual(last["avg_btc"], 2.5)
        self.assertAlmostEqual(last["dealer"], 12 / 42, places=3)
        self.assertAlmostEqual(last["yield_chg_bp"], 5.0, places=1)


if __name__ == "__main__":
    unittest.main()
