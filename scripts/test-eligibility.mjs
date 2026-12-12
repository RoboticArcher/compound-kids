import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { evaluate } from "../src/lib/eligibility.mjs";
import { project } from "../src/lib/projection.mjs";

const load = (name) => JSON.parse(readFileSync(new URL("../data/" + name + ".json", import.meta.url)));
const pledges = load("pledges"),
  zips = load("zips"),
  { sharePrices } = load("stats");
function run(zip, year, extra = {}) {
  const result = evaluate(pledges, { zip, year, area: zips[zip], ...extra }, sharePrices);
  return { ...result, group: (id) => result.items.find((i) => i.pledge.id === id).group };
}
const military = run("23188", 2019, { military: true, claimed: true });
assert.equal(military.cash, 250);
assert.equal(military.group("dell"), "cash");
assert.equal(military.group("spacex"), "shares");
assert.equal(military.spaceX, 2);
assert.equal(run("23188", 2019).cash, 0);
assert.equal(run("23188", 2019).spaceX, 0);
for (const [zip, year, donor, amount] of [
  ["94110", 2020, "mehta", 100],
  ["11234", 2020, "bisignano", 250],
  ["59715", 2024, "slootman", 1000],
]) {
  const result = run(zip, year);
  assert.equal(result.cash, amount);
  assert.equal(result.group(donor), "cash");
  assert.equal(result.group("dell"), "excluded");
}
for (const zip of ["23188", "94110", "11234", "59715", "03910"]) {
  const baby = run(zip, 2026);
  assert.equal(baby.cash, 1000);
  assert.equal(baby.group("treasury"), "cash");
  assert.equal(baby.group("brown"), "shares");
  assert.equal(baby.shareValue, sharePrices.Anthropic);
}
assert.equal(run("03910", 2013).group("shotwell"), "shares");
assert.equal(run("96815", 2013, { foster: true }).group("stable-road"), "pending");
assert.equal(run("96815", 2013).group("stable-road"), "excluded");
assert.equal(run("06511", 2020, { area: [150000, "CT"] }).group("dalio"), "excluded");
assert.equal(run("06511", 2020, { area: [117300, "CT"] }).group("dell"), "cash");
assert.equal(run("06511", 2020, { area: [117300, "CT"] }).group("dalio"), "pending");
assert.equal(run("06511", 2020).group("minaj"), "review");
assert.equal(run("23188", 2028).cash, 1000);
const projection = project({ age: 17, end: 25, balance: 100, annual: 500, rate: 7 });
assert.equal(projection[1].total, 642);
assert.equal(projection.at(-1).paid, 600);
assert.ok(Math.abs(projection.at(-1).total - 600 * 1.07 ** 8) < 1e-8);
console.log("Eligibility and projection checks passed.");
