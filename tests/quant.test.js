// Unit tests for the quant library. Run: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const q = require("../src/quant.js");
const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b} ± ${tol}`);

test("normal CDF matches known values", () => {
  close(q.ncdf(0), 0.5, 1e-7, "N(0)");
  close(q.ncdf(1.96), 0.9750021, 1e-6, "N(1.96)");
  close(q.ncdf(-1.645), 0.0499849, 1e-6, "N(-1.645)");
  close(q.ncdf(2) + q.ncdf(-2), 1, 1e-9, "symmetry");
});

test("Black–Scholes: textbook value (Hull, S=42 K=40 r=10% σ=20% T=0.5)", () => {
  const o = q.bs(42, 40, 0.5, 0.10, 0.20, 0);
  close(o.c, 4.76, 0.01, "call");
  close(o.p, 0.81, 0.01, "put");
});

test("Black–Scholes: put–call parity holds with dividends", () => {
  for (const [S, K, T, r, s, d] of [[100, 100, 1, 0.046, 0.24, 0], [120, 100, 0.25, 0.03, 0.4, 0.02], [80, 100, 2, 0.05, 0.15, 0.01]]) {
    const o = q.bs(S, K, T, r, s, d);
    close(o.c - o.p, S * Math.exp(-d * T) - K * Math.exp(-r * T), 1e-9, "C − P = S·e^(−qT) − K·e^(−rT)");
  }
});

test("Black–Scholes Greeks match finite differences", () => {
  const S = 100, K = 105, T = 0.75, r = 0.04, s = 0.25, h = 1e-3, o = q.bs(S, K, T, r, s, 0);
  close(o.dc, (q.bs(S + h, K, T, r, s, 0).c - q.bs(S - h, K, T, r, s, 0).c) / (2 * h), 1e-5, "delta");
  close(o.g, (q.bs(S + h, K, T, r, s, 0).dc - q.bs(S - h, K, T, r, s, 0).dc) / (2 * h), 1e-5, "gamma");
  close(o.v, (q.bs(S, K, T, r, s + h, 0).c - q.bs(S, K, T, r, s - h, 0).c) / (2 * h) / 100, 1e-5, "vega per point");
});

test("bonds: par bond prices at face, and duration rules", () => {
  const b = q.bond(100, 0.05, 0.05, 10, 2);
  close(b.P, 100, 1e-9, "par bond");
  const z = q.bond(100, 0, 0.04, 7, 1);
  close(z.mac, 7, 1e-9, "zero-coupon Macaulay duration equals maturity");
  close(z.P, 100 / Math.pow(1.04, 7), 1e-9, "zero-coupon price");
  const up = q.bond(100, 0.045, 0.0494 + 0.0001, 10, 2).P, dn = q.bond(100, 0.045, 0.0494 - 0.0001, 10, 2).P, mid = q.bond(100, 0.045, 0.0494, 10, 2);
  close((dn - up) / (2 * 0.0001) / mid.P, mid.mod, 1e-4, "modified duration = −dP/dy / P");
});

test("yield to maturity inverts the price function", () => {
  for (const y of [0.01, 0.0494, 0.09]) close(q.ytm(q.bond(100, 0.0425, y, 7, 2).P, 100, 0.0425, 7, 2), y, 1e-9, "round trip");
});

test("DCF: flat cash flows with no growth equal a perpetuity", () => {
  const o = q.dcf(100, 0, 0, 0.1, 0);
  close(o.ev, 1000, 1e-6, "100 / 10%");
});

test("portfolio maths: risk contributions sum to one; two uncorrelated equal assets", () => {
  const p = q.pstats([0.5, 0.5], [6, 4], [10, 10], [[1, 0], [0, 1]]);
  close(p.m, 5, 1e-12, "expected return");
  close(p.v, Math.sqrt(50), 1e-12, "volatility = 10/√2");
  close(p.rc.reduce((a, b) => a + b, 0), 1, 1e-12, "contributions sum to 1");
  close(q.minVarWeight(10, 10, 0), 0.5, 1e-12, "min-variance weight");
});

test("VaR and expected shortfall at 95%", () => {
  const r = q.varES(1e6, 0.02, 1.645);
  close(r.VaR, 32900, 1, "VaR");
  assert.ok(r.ES > r.VaR, "ES exceeds VaR");
});
