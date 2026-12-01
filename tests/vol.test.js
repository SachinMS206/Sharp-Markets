// Options surface maths (src/vol.js) on a synthetic Deribit chain with a known flat volatility.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ctx = { route() {}, head: () => "", $: () => null, $$: () => [], Math, Date, console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname + "/../src/quant.js", "utf8").replace(/^(const|let) /gm, "var "), ctx);
vm.runInContext(fs.readFileSync(__dirname + "/../src/vol.js", "utf8").replace(/^(const|let) /gm, "var "), ctx);
const now = Date.UTC(2026, 11, 1, 8), exp = Date.UTC(2026, 11, 31, 8), F = 60000, vol = 0.6;
const rows = [];
for (let K = 30000; K <= 120000; K += 2000) for (const cp of ["C", "P"])
  rows.push({ instrument_name: `BTC-31DEC26-${K}-${cp}`, mark_iv: vol * 100, underlying_price: F, open_interest: 10 });

test("parses Deribit instrument names", () => {
  const p = ctx.parseInst("BTC-31DEC26-60000-C");
  assert.equal(p.K, 60000); assert.equal(p.cp, "C"); assert.equal(p.exp, exp);
  assert.equal(ctx.parseInst("ETH-27MAR27-1d5-P").K, 1.5);
  assert.equal(ctx.parseInst("BTC-PERPETUAL"), null);
});
test("flat smile: ATM equals the input vol, no skew, no butterfly", () => {
  const [s] = ctx.buildSurface(rows, now);
  assert.ok(Math.abs(s.atm - vol) < 1e-12);
  assert.ok(Math.abs(s.rr) < 1e-9 && Math.abs(s.bf) < 1e-9);
  assert.ok(Math.abs(s.days - 30) < 1e-9);
});
test("risk-neutral density integrates to one with the lognormal median", () => {
  const [s] = ctx.buildSurface(rows, now), D = ctx.rnDensity(s, 801);
  const median = F * Math.exp(-vol * vol * s.T / 2);
  assert.ok(Math.abs(D.q(0.5) / median - 1) < 0.01, `median ${D.q(0.5)} vs ${median}`);
  assert.ok(Math.abs(D.below(1e9) - 1) < 1e-9);
});
test("put skew shows up as a negative risk reversal", () => {
  const skewed = rows.map(r => { const K = +r.instrument_name.split("-")[2]; return { ...r, mark_iv: (vol - 0.2 * Math.log(K / F)) * 100 }; });
  const [s] = ctx.buildSurface(skewed, now);
  assert.ok(s.rr < -0.02, `rr ${s.rr}`);
});
