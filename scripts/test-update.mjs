import assert from "node:assert/strict";
import { merge, parseTracker } from "./update-data.mjs";

const data = {
  stats: { pledged: "$27B+", delivered: "$7B", lastUpdated: "2026-12-11" },
  pledges: [
    { id: "dell", donor: "Michael & Susan Dell", status: "deposited", rule: { birthYearMin: 2016 } },
    { id: "example", donor: "Anne & Pat Example", status: "announced", rule: { states: ["CT"] } },
  ],
  news: [{ title: "Earlier news", date: "2026-12-11" }],
};
const eddy = {
  pledges: [
    { donor: "Michael and Susan Dell", status: "announced" },
    { donor: "Anne and Pat Example (Example Foundation)", status: "delivered" },
    {
      donor: "Another Foundation",
      kind: "Philanthropy",
      status: "pledged",
      amount: "$500 per child",
      sources: ["https://example.org/", "javascript:bad()"],
    },
    null,
  ],
};
const tracker = parseTracker(`
<span class="stat-num rust">$28B+</span><span class="stat-lab">Pledged (at the maximum)</span>
<span class="stat-num sage">$8.5B</span><span class="stat-lab">Delivered</span>
<h2>News and updates</h2><div class="news-item"><div class="news-date">DEC 12, 2026</div>
<div><h3>New &amp; improved<span class="tag">New</span></h3><p>A &ldquo;new&rdquo; <b>gift</b>.</p>
<p>More text</p><a href="https://example.org/a">A</a><a href="https://example.org/b">B</a></div></div>
<div class="news-item"><div class="news-date">DEC 11, 2026</div><h3>Earlier news</h3><p>A duplicate.</p></div></section>`);
const day = "2026-12-12";
const snapshot = structuredClone(data);
assert.deepEqual(merge(data, null, null, day), []);
assert.deepEqual(data, snapshot);
assert.equal(merge(data, eddy, tracker, day).length, 5);
assert.equal(data.pledges.length, 3);
assert.deepEqual(data.pledges[0], snapshot.pledges[0]);
assert.deepEqual(data.pledges[1], { ...snapshot.pledges[1], status: "deposited" });
assert.equal(data.pledges[2].rule, null);
assert.equal(data.pledges[2].addedAt, day);
assert.equal(data.pledges[2].perChildUsd, 500);
assert.deepEqual(data.pledges[2].sources, ["https://example.org/"]);
assert.equal(data.news.length, 2);
assert.equal(data.news[1].title, "New & improved");
assert.equal(data.news[1].summary, "A “new” gift.");
assert.equal(data.news[1].sources.length, 2);
assert.deepEqual(data.stats, { pledged: "$28B+", delivered: "$8.5B", lastUpdated: day });
assert.deepEqual(merge(data, eddy, tracker, "2026-12-13"), []);
assert.equal(data.stats.lastUpdated, day);
console.log("Updater checks passed.");
