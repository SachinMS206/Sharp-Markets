"""Offline tests for the data pipeline: parsing, validation and derived figures."""

import json
import sys
import unittest
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from pipeline.checks import move, validate  # noqa: E402
from pipeline.sources import parse_coinbase, parse_coingecko, parse_fred_csv, parse_stooq  # noqa: E402
from pipeline.spec import BY_KEY, SERIES  # noqa: E402
from pipeline.transform import compact, latest, month_to_date  # noqa: E402

FRED_CSV = """observation_date,DGS10
2026-10-29,4.95
2026-10-30,4.934
2026-11-02,.
2026-11-03,5.01
2026-11-30,4.94
"""


class ParseFred(unittest.TestCase):
    def test_skips_missing_and_parses(self):
        obs = parse_fred_csv(FRED_CSV)
        self.assertEqual(obs[0], ("2026-10-29", 4.95))
        self.assertEqual(len(obs), 4)  # the '.' row is dropped
        self.assertEqual(obs[-1], ("2026-11-30", 4.94))

    def test_old_header_name(self):
        self.assertEqual(parse_fred_csv("DATE,SP500\n2026-11-27,7297.2\n"), [("2026-11-27", 7297.2)])

    def test_bad_header(self):
        with self.assertRaises(ValueError):
            parse_fred_csv("nonsense")

    def test_bad_date(self):
        with self.assertRaises(ValueError):
            parse_fred_csv("DATE,X\n30/11/2026,1\n")


class ParseCoinGecko(unittest.TestCase):
    def test_one_value_per_day_last_wins(self):
        day = 86_400_000
        t0 = 1_796_083_200_000  # 2026-12-01 00:00 UTC
        payload = {"prices": [[t0 - day, 59000.0], [t0, 59404.0], [t0 + 3_600_000, 59500.0]]}
        obs = parse_coingecko(json.dumps(payload))
        self.assertEqual(obs, [("2026-11-30", 59000.0), ("2026-12-01", 59500.0)])


class ParseStooq(unittest.TestCase):
    def test_close_column(self):
        txt = "Date,Open,High,Low,Close,Volume\n2026-11-27,3600,3650,3590,3644.05,0\n2026-11-30,3644,3660,3620,3635.4,0\n"
        self.assertEqual(parse_stooq(txt), [("2026-11-27", 3644.05), ("2026-11-30", 3635.4)])

    def test_rejects_html_or_no_data(self):
        for bad in ("No data", "<html>captcha</html>", ""):
            with self.assertRaises(ValueError):
                parse_stooq(bad)


class ParseCoinbase(unittest.TestCase):
    def test_close_oldest_first(self):
        t0 = 1_796_083_200  # 2026-12-01 00:00 UTC
        rows = [[t0, 58000, 60000, 59404, 59800, 10], [t0 - 86400, 57000, 60000, 58000, 59404, 12]]
        self.assertEqual(parse_coinbase(rows), [("2026-11-30", 59404.0), ("2026-12-01", 59800.0)])

    def test_error_payload(self):
        with self.assertRaises(ValueError):
            parse_coinbase({"message": "NotFound"})


class Validate(unittest.TestCase):
    def test_clean_series_passes(self):
        rep = validate(BY_KEY["us10y"], parse_fred_csv(FRED_CSV), today=date(2026, 12, 1))
        self.assertTrue(rep.ok)
        self.assertEqual(rep.warnings, [])

    def test_out_of_range_is_an_error(self):
        rep = validate(BY_KEY["us10y"], [("2026-11-30", 49.4)], today=date(2026, 12, 1))
        self.assertFalse(rep.ok)

    def test_unsorted_is_an_error(self):
        rep = validate(BY_KEY["us10y"], [("2026-11-30", 4.9), ("2026-11-27", 4.9)], today=date(2026, 12, 1))
        self.assertFalse(rep.ok)

    def test_jump_and_staleness_are_warnings(self):
        obs = [("2026-11-02", 6000.0), ("2026-11-03", 7000.0)]  # +16.7% in a day
        rep = validate(BY_KEY["spx"], obs, today=date(2026, 12, 1))
        self.assertTrue(rep.ok)
        self.assertEqual(len(rep.warnings), 2)

    def test_future_date_is_an_error(self):
        rep = validate(BY_KEY["btc"], [("2026-12-02", 59000.0)], today=date(2026, 12, 1))
        self.assertFalse(rep.ok)

    def test_empty_is_an_error(self):
        self.assertFalse(validate(BY_KEY["spx"], []).ok)


class Derived(unittest.TestCase):
    def test_move_units(self):
        self.assertAlmostEqual(move("level", 100, 101), 1.0)
        self.assertAlmostEqual(move("rate", 4.90, 4.94), 0.04)

    def test_month_to_date_uses_prior_month_end(self):
        obs = parse_fred_csv(FRED_CSV)
        self.assertAlmostEqual(month_to_date("rate", obs), 4.94 - 4.934, places=6)
        self.assertIsNone(month_to_date("rate", [("2026-11-30", 4.94)]))

    def test_latest(self):
        obs = [("2026-10-30", 7000.0), ("2026-11-27", 7297.2), ("2026-11-30", 7344.73)]
        L = latest(BY_KEY["spx"], obs)
        self.assertEqual(L["date"], "2026-11-30")
        self.assertAlmostEqual(L["day"], (7344.73 / 7297.2 - 1) * 100, places=3)
        self.assertAlmostEqual(L["mtd"], (7344.73 / 7000 - 1) * 100, places=3)

    def test_compact_rounding(self):
        self.assertEqual(compact([("d", 1.234567891), ("e", 7344.7311)]), [["d", 1.234568], ["e", 7344.73]])


class Spec(unittest.TestCase):
    def test_keys_unique_and_ranges_sane(self):
        self.assertEqual(len({s.key for s in SERIES}), len(SERIES))
        for s in SERIES:
            self.assertLess(s.lo, s.hi, s.key)
            self.assertIn(s.kind, ("level", "rate"))
            self.assertIn(s.source, ("fred", "stooq", "coinbase", "coingecko"))

    def test_feeds_real_site_instruments(self):
        data = (Path(__file__).resolve().parents[1] / "data.js").read_text()
        for s in SERIES:
            if s.inst:
                self.assertIn(f'{{id:"{s.inst}"', data, f"{s.key} feeds unknown instrument {s.inst}")


if __name__ == "__main__":
    unittest.main()
