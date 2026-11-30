// Integrity checks on data.js, the file the daily refresh rewrites. Run: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ctx = {};
vm.runInNewContext(fs.readFileSync(__dirname + "/../data.js", "utf8") + "\n;Object.assign(this,{INST,SOURCES,PATHS,TD,CAL,NOTES,CALENDAR,FED,COTD});", ctx);

test("every instrument cites a known source", () => {
  for (const i of ctx.INST) assert.ok(ctx.SOURCES[i.src], `${i.id} → ${i.src}`);
});
test("chart anchors are increasing and inside their date axis", () => {
  for (const [k, p] of Object.entries(ctx.PATHS)) {
    let prev = -1;
    for (const [i, v] of p.anch) { assert.ok(i > prev && i < p.x.length && v > 0, `${k} anchor ${i}`); prev = i; }
  }
});
test("latest note is complete and its sources exist", () => {
  const n = ctx.NOTES[0];
  assert.ok(n.date && n.title && n.points.length === 3 && n.body.length >= 4);
  for (const s of n.sources) assert.ok(ctx.SOURCES[s], s);
});
test("Fed odds add up to about 100%", () => {
  const t = ctx.FED.odds.reduce((a, r) => a + r[1], 0);
  assert.ok(Math.abs(t - 100) <= 2, String(t));
});
