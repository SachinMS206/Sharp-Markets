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
        self.assertEqual((q["last"], q["prev"], q["ts"]), (7318.07, 7349.16, NOW - 60))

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


def bars(price, meta_prev, closes, ts):
    day = 86400
    return {"chart": {"result": [{"meta": {"regularMarketPrice": price, "chartPreviousClose": meta_prev, "regularMarketTime": ts, "gmtoffset": 0},
            "timestamp": [ts - (len(closes) - 1 - k) * day for k in range(len(closes))], "indicators": {"quote": [{"close": closes}]}}]}}


class ChooseTests(unittest.TestCase):
    TS = int(ml.datetime(2026, 12, 23, 6, 0, tzinfo=ml.timezone.utc).timestamp())   # a Wednesday

    def _get(self, one_day, five_day):
        return lambda url: json.dumps(one_day if "range=1d" in url else five_day)

    def test_index_uses_yesterdays_bar(self):
        g = self._get(bars(7318.07, 7301.3, [7318.07], self.TS), bars(7318.07, 7200, [7301.3, 7349.16, 7318.07], self.TS))
        self.assertEqual(ml.quote_yahoo("^GSPC", g)["prev"], 7349.16)

    def test_index_with_missing_bar_uses_meta(self):
        five = bars(60196.6, 1, [61437.0, None, 60196.6], self.TS)   # yesterday's bar missing
        g = self._get(bars(60196.6, 61013.6, [60196.6], self.TS), five)
        self.assertEqual(ml.quote_yahoo("^N225", g)["prev"], 61013.6)

    def test_futures_use_meta(self):
        g = self._get(bars(89.62, 91.34, [89.62], self.TS), bars(89.62, 80, [90.2, 93.9, 89.62], self.TS))
        self.assertEqual(ml.quote_yahoo("BZ=F", g)["prev"], 91.34)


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
