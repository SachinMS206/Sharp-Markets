"""Offline tests for the intraday markets feed (pipeline/markets_live.py)."""
import json
import unittest

from pipeline import markets_live as ml

NOW = 1_798_000_000  # a fixed clock


def yahoo(price, prev, ts=NOW - 60):
    return json.dumps({"chart": {"result": [{"meta": {"regularMarketPrice": price, "previousClose": prev, "regularMarketTime": ts}}]}})


class ParseTests(unittest.TestCase):
    def test_yahoo(self):
        q = ml.parse_yahoo(yahoo(7318.07, 7349.16))
        self.assertEqual(q, {"last": 7318.07, "prev": 7349.16, "ts": NOW - 60})

    def test_yahoo_prev_from_daily_bars(self):
        day = 86400
        payload = {"chart": {"result": [{"meta": {"regularMarketPrice": 7318.07, "previousClose": 7301.3, "regularMarketTime": NOW, "gmtoffset": 0},
                   "timestamp": [NOW - 2 * day, NOW - day, NOW], "indicators": {"quote": [{"close": [7301.3, 7349.16, 7318.07]}]}}]}}
        q = ml.parse_yahoo(payload)
        self.assertEqual(q["prev"], 7349.16)        # yesterday's bar, not the lagging meta field

    def test_yahoo_empty(self):
        self.assertIsNone(ml.parse_yahoo('{"chart":{"result":null,"error":{"code":"Not Found"}}}'))

    def test_stooq(self):
        q = ml.parse_stooq("Symbol,Date,Time,Close\n^SPX,2026-12-22,21:00:00,7318.07\n")
        self.assertEqual(q["last"], 7318.07)
        self.assertIsNone(q["prev"])

    def test_stooq_no_data(self):
        self.assertIsNone(ml.parse_stooq("Symbol,Date,Time,Close\n^XXX,N/D,N/D,N/D\n"))


class CleanTests(unittest.TestCase):
    def test_day_change(self):
        q = ml.clean("spx", ml.parse_yahoo(yahoo(7318.07, 7349.16)), NOW)
        self.assertAlmostEqual(q["day"], -0.42, places=2)

    def test_yield_in_points_and_bp(self):
        q = ml.clean("us10y", {"last": 50.2, "prev": 49.8, "ts": NOW}, NOW)
        self.assertAlmostEqual(q["last"], 5.02)
        self.assertAlmostEqual(q["chg_bp"], 4.0)
        self.assertNotIn("day", q)

    def test_rejects_bad_prints(self):
        self.assertIsNone(ml.clean("spx", {"last": 0, "prev": 1, "ts": NOW}, NOW))
        self.assertIsNone(ml.clean("spx", {"last": float("nan"), "prev": 1, "ts": NOW}, NOW))
        self.assertIsNone(ml.clean("spx", {"last": 100, "prev": 50, "ts": NOW}, NOW))          # +100% in a day
        self.assertIsNone(ml.clean("spx", {"last": 100, "prev": 99, "ts": NOW - 5 * 86400}, NOW))  # stale

    def test_collect_falls_back_to_stooq(self):
        def get(url):
            if "yahoo" in url:
                raise RuntimeError("429")
            return "Symbol,Date,Time,Close\n^SPX,2026-12-22,21:00:00,7318.07\n"
        quotes, failed = ml.collect(ml.datetime(2026, 12, 22, 21, 5, tzinfo=ml.timezone.utc).timestamp(), get=get)
        self.assertIn("spx", quotes)
        self.assertTrue(quotes["spx"]["src"].startswith("Stooq"))
        self.assertIn("ccmp", failed)                        # no Stooq fallback for it


if __name__ == "__main__":
    unittest.main()
