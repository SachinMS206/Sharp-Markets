// Published pitches are immutable: data.js must keep matching the register in ledger/ideas.json.
// To publish a new pitch, add it to data.js and run `node ledger/register.js` in the same commit.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const crypto = require("node:crypto");
const ctx = {};
vm.runInNewContext(fs.readFileSync(__dirname + "/../data.js", "utf8") + "\n;Object.assign(this,{IDEAS});", ctx);
const reg = JSON.parse(fs.readFileSync(__dirname + "/../ledger/ideas.json", "utf8")).ideas;
const key = x => JSON.stringify([x.id, x.dir, x.date, x.entry, x.target, x.stop]);

test("every published pitch is still on the site, with unchanged terms", () => {
  for (const r of reg) {
    const x = ctx.IDEAS.find(i => i.id === r.id);
    assert.ok(x, `pitch ${r.id} was removed`);
    assert.equal(crypto.createHash("sha256").update(key(x)).digest("hex"), r.hash, `terms of ${r.id} changed after publication`);
  }
});
test("every pitch on the site is registered", () => {
  for (const x of ctx.IDEAS) assert.ok(reg.some(r => r.id === x.id), `${x.id} is not in ledger/ideas.json`);
});
test("each register entry points at a full commit hash", () => {
  for (const r of reg) assert.match(r.first_commit, /^[0-9a-f]{40}$/);
});
