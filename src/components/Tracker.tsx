"use client";
import { useEffect, useState } from "react";
import { HandCoins, MapPinned, Building2, Search, ChevronDown } from "lucide-react";
import pledges from "@data/pledges.json";
import stats from "@data/stats.json";
import employers from "@data/employers.json";
import { dateLabel, statuses } from "@/lib/format";
import { Badge, Source } from "./Common";

const grid = [
  "AK .. .. .. .. .. .. .. .. .. .. ME",
  ".. .. .. .. .. .. .. .. .. VT NH ..",
  "WA ID MT ND MN WI .. MI .. NY MA RI",
  "OR NV WY SD IA IL IN OH PA NJ CT ..",
  "CA UT CO NE MO KY WV VA MD DE .. ..",
  ".. AZ NM KS AR TN NC SC DC .. .. ..",
  ".. .. .. OK LA MS AL GA .. .. .. ..",
  "HI .. .. TX .. .. .. .. FL .. .. ..",
]
  .join(" ")
  .split(" ");
const types = [...new Set(pledges.map((p) => p.type))].sort();
type Areas = Record<string, string[]>;
function StateMap({ areas, choose }: { areas: Areas; choose: (state: string) => void }) {
  const [tile, setTile] = useState("CA");
  const offers = pledges.filter((p) => areas[p.id]?.includes(tile));
  return (
    <section id="states" className="panel">
      <h2>
        <MapPinned /> State & local gifts
      </h2>
      <p>Select a state to see gifts beyond nationwide pledges.</p>
      <div className="tiles">
        {grid.map((s, i) =>
          s === ".." ? (
            <span key={i} />
          ) : (
            <button
              key={s}
              className={Object.values(areas).some((a) => a.includes(s)) ? "has-gift" : ""}
              aria-pressed={tile === s}
              onClick={() => setTile(s)}
            >
              {s}
            </button>
          ),
        )}
      </div>
      <div className="legend">
        <span>Local gifts</span>
        <span>None listed</span>
      </div>
      <div className="regional">
        <h3>
          {tile} · {offers.length} local {offers.length === 1 ? "pledge" : "pledges"}
        </h3>
        {offers.map((p) => (
          <p key={p.id}>
            {p.donor} · {p.amountText}
          </p>
        ))}
        {offers.length === 0 ? (
          <p>Check nationwide eligibility above.</p>
        ) : (
          <a href="#pledges" className="text-link mt-3" onClick={() => choose(tile)}>
            See {tile} requirements ↑
          </a>
        )}
      </div>
    </section>
  );
}
function Employers() {
  const [query, setQuery] = useState("");
  const companies = employers.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <section id="employers" className="panel">
      <h2>
        <Building2 /> Employer matches
      </h2>
      <p>Confirm start dates and terms with your benefits team.</p>
      <label className="field">
        <Search />
        <input
          aria-label="Search employers"
          type="search"
          placeholder={"Search " + employers.length + " employers"}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <div className="companies" tabIndex={0} role="region" aria-label="Employer matches">
        {companies.map((c) => (
          <div key={c.name}>
            <h3>{c.name}</h3>
            <p>{c.match}</p>
          </div>
        ))}
        {!companies.length && <p>No match listed. Ask HR about new programs.</p>}
      </div>
      <Source href="https://atr.org/trumpaccounts/">More employers at ATR</Source>
    </section>
  );
}

export function Tracker({ areas }: { areas: Areas }) {
  const [today, setToday] = useState(stats.lastUpdated);
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [state, setState] = useState("");
  const [sort, setSort] = useState("Newest");
  const [expanded, setExpanded] = useState(false);
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);
  const filtered = pledges.filter(
    (p) =>
      (!status || p.status === status) &&
      (!type || p.type === type) &&
      (!state || (state === "US" ? !areas[p.id]?.length : areas[p.id]?.includes(state))),
  );
  filtered.sort((a, b) => {
    if (sort === "Donor A–Z") return a.donor.localeCompare(b.donor);
    if (sort === "Highest cash") return (b.perChildUsd ?? -1) - (a.perChildUsd ?? -1);
    if (sort === "Status") return a.status.localeCompare(b.status);
    return (b.announced || b.addedAt).localeCompare(a.announced || a.addedAt);
  });
  return (
    <>
      <section id="pledges" className="block-section">
        <h2>
          <HandCoins /> Pledge tracker
        </h2>
        <p>Explore all {pledges.length} pledges. Open a row for eligibility rules and sources.</p>
        <div className="filters">
          <select aria-label="Filter status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {Object.entries(statuses).map(([s, label]) => (
              <option key={s} value={s}>
                {label}
              </option>
            ))}
          </select>
          <select aria-label="Filter type" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All types</option>
            {types.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
          <select aria-label="Filter state" value={state} onChange={(e) => setState(e.target.value)}>
            <option value="">All locations</option>
            <option value="US">National / unspecified</option>
            {[...new Set(Object.values(areas).flat())].sort().map((s) => (
              <option key={s} value={s}>
                {s} local gifts
              </option>
            ))}
          </select>
          <select aria-label="Sort pledges" value={sort} onChange={(e) => setSort(e.target.value)}>
            {["Newest", "Donor A–Z", "Highest cash", "Status"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="panel ledger">
          <div className="row titles">
            <span>Donor</span>
            <span>Per child</span>
            <span>Total</span>
            <span>Announced</span>
            <span>Status</span>
          </div>
          {filtered.slice(0, expanded ? undefined : 6).map((p) => {
            const days = (Date.parse(today) - Date.parse(p.addedAt)) / 86400000;
            return (
              <details key={p.id}>
                <summary className="row">
                  <span>
                    {p.donor} {days >= 0 && days < 14 && <em>New</em>}
                    <small>{p.type}</small>
                  </span>
                  <span>{p.amountText}</span>
                  <span className="desktop">{p.totalText}</span>
                  <span className="desktop">{p.announced ? dateLabel(p.announced) : "—"}</span>
                  <Badge status={p.status} />
                  <ChevronDown size={18} />
                </summary>
                <div className="detail">
                  <p className="narrow">
                    Total {p.totalText} ·{" "}
                    {p.announced ? "Announced " + dateLabel(p.announced) : "Announcement date unavailable"}
                  </p>
                  <p>{p.whoQualifies}</p>
                  {[...new Set(p.sources)].map((href, i) => (
                    <Source href={href} key={href}>
                      Source {i + 1}
                    </Source>
                  ))}
                </div>
              </details>
            );
          })}
          {!filtered.length && <p className="p-6">No pledges match these filters.</p>}
          <div className="ledger-footer flex justify-between items-center">
            <button
              className="text-link"
              onClick={() => {
                setStatus("");
                setType("");
                setState("");
                setSort("Newest");
                setExpanded(false);
              }}
            >
              Reset filters
            </button>
            {filtered.length > 6 ? (
              <button className="text-link" onClick={() => setExpanded(!expanded)}>
                {expanded ? "Show fewer" : "Show all " + filtered.length + " pledges"}{" "}
                <ChevronDown size={16} />
              </button>
            ) : (
              <span>{filtered.length} results</span>
            )}
          </div>
        </div>
      </section>
      <div className="two-col block-section">
        <StateMap
          areas={areas}
          choose={(s) => {
            setState(s);
            setStatus("");
            setType("");
            setExpanded(true);
          }}
        />
        <Employers />
      </div>
    </>
  );
}
