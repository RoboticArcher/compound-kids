"use client";
import { useState, useRef, type FormEvent } from "react";
import { ArrowRight, CalendarDays, ChevronDown, Gift, LockKeyhole, MapPin, TrendingUp } from "lucide-react";
import pledges from "@data/pledges.json";
import employers from "@data/employers.json";
import stats from "@data/stats.json";
import { evaluate, RULE_YEAR } from "@/lib/eligibility.mjs";
import { money, type Pledge } from "@/lib/format";
import { Badge, Source } from "./Common";
import { Calculator, type StartingPoint } from "./Calculator";

const cutoff = pledges.find((p) => p.id === "dell")!.rule!.maxMedianFamilyIncome!;
const years = Array.from({ length: 21 }, (_, i) => 2028 - i);
const prices: Record<string, number> = stats.sharePrices;
type Area = [number | null, string, string, string];
type Matches = ReturnType<typeof evaluate>;
type Item = { pledge: Pledge; reason: string; group: string };
const groups = [
  ["cash", "Deposited cash programs"],
  ["shares", "Share gifts · delivery varies"],
  ["pending", "Pending & announced"],
  ["review", "Needs verification"],
  ["excluded", "Why other gifts don’t match"],
];

function Income({ area: [income, state, , county], zip }: { area: Area; zip: string }) {
  const max = Math.max(cutoff * 1.55, (income || 0) * 1.08);
  return (
    <div className="income">
      <h3>
        {zip} · {county}, {state}
      </h3>
      <div className="flex justify-between gap-3">
        <span>ZIP median family income</span>
        <b>{income === null ? "Unreported" : money(income)}</b>
      </div>
      <div className="gauge">
        <div style={{ width: (100 * (income || 0)) / max + "%" }} />
        <i style={{ left: (100 * cutoff) / max + "%" }} />
      </div>
      <div className="flex justify-between gap-3">
        <span>Dell cutoff</span>
        <b>{money(cutoff)}</b>
      </div>
    </div>
  );
}

function MatchList({ result }: { result: Matches }) {
  return groups.map(([key, title]) => {
    const items: Item[] = result.items.filter((i: Item) => i.group === key);
    if (!items.length) return null;
    const cards = items.map(({ pledge: p, reason }) => (
      <article key={p.id} className="gift">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3>{p.donor}</h3>
          <Badge status={p.status} />
        </div>
        <strong>
          {p.amountText}
          {p.shareTicker && p.shares && prices[p.shareTicker]
            ? " ≈ " + money(prices[p.shareTicker] * p.shares, 2)
            : ""}
        </strong>
        <p>{reason}</p>
        <Source href={p.sources[0]} />
      </article>
    ));
    return key === "excluded" || key === "review" ? (
      <details key={key}>
        <summary>
          {title} ({items.length})
        </summary>
        {cards}
      </details>
    ) : (
      <div key={key}>
        <h3 className="group-title">{title}</h3>
        {cards}
      </div>
    );
  });
}

export function Tools({ news, disclaimer }: { news: React.ReactNode; disclaimer: React.ReactNode }) {
  const [projectionId, setProjectionId] = useState(0);
  const [start, setStart] = useState<StartingPoint>({ age: 0, balance: 1250, shares: 1 });
  const [zip, setZip] = useState("");
  const [year, setYear] = useState("");
  const [hasMatch, setHasMatch] = useState(false);
  const [employer, setEmployer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<{ area: Area; result: Matches } | null>(null);
  const revision = useRef(0);
  function clear() {
    revision.current++;
    setData(null);
    setError("");
    setBusy(false);
  }
  async function check(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const version = ++revision.current;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/zips/" + zip.slice(0, 3) + ".json");
      if (!res.ok && res.status !== 404) throw Error();
      const area: Area = res.ok && (await res.json())[zip];
      if (version !== revision.current) return;
      if (!area) {
        setError(
          "We couldn’t find that ZIP in the Census data. Check the five digits or review the pledge tracker below.",
        );
        return;
      }
      const result = evaluate(
        pledges,
        {
          zip,
          area,
          year: Number(year),
          military: form.has("military"),
          foster: form.has("foster"),
          claimed: form.has("claimed"),
        },
        prices,
      );
      setData({ area, result });
      requestAnimationFrame(() => {
        const results = document.getElementById("results");
        results?.focus({ preventScroll: true });
        results?.scrollIntoView({ block: "start" });
      });
    } catch {
      if (version === revision.current)
        setError("ZIP data couldn’t load. Check your connection and try again.");
    } finally {
      if (version === revision.current) setBusy(false);
    }
  }
  const result = data?.result;
  const company = employers.find((c) => c.name.toLowerCase() === employer.trim().toLowerCase());
  return (
    <>
      <div className="tools-grid">
        <section className="panel checker" id="eligibility">
          <div className="flex items-center justify-between gap-2">
            <h2>
              <Gift /> What does my kid get?
            </h2>
            <span
              className="private"
              title="Your entries stay in this browser. Only a three-digit ZIP prefix is used to request data."
            >
              <LockKeyhole size={14} /> Private
            </span>
          </div>
          <p>Find gifts and contributions your child may qualify for.</p>
          <form onSubmit={check} onChange={clear}>
            <div className="pair">
              <label>
                ZIP code
                <span className="field">
                  <MapPin />
                  <input
                    required
                    inputMode="numeric"
                    pattern="[0-9]{5}"
                    maxLength={5}
                    placeholder="Enter ZIP code"
                    autoComplete="postal-code"
                    value={zip}
                    onChange={(e) => setZip(e.target.value.replace(/\D/g, ""))}
                  />
                </span>
              </label>
              <label>
                Child’s birth year
                <span className="field">
                  <CalendarDays />
                  <select
                    className={year ? "" : "empty"}
                    required
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                  >
                    <option value="" disabled>
                      Select year
                    </option>
                    {years.map((y) => (
                      <option key={y}>{y}</option>
                    ))}
                  </select>
                  <ChevronDown />
                </span>
              </label>
            </div>
            <div className="options">
              <label>
                <input type="checkbox" name="military" /> We live on a military base
              </label>
              <label>
                <input type="checkbox" name="foster" /> Child is in foster care
              </label>
              <label>
                <input type="checkbox" name="claimed" /> Account already claimed
              </label>
              <label>
                <input type="checkbox" checked={hasMatch} onChange={(e) => setHasMatch(e.target.checked)} />{" "}
                Parent has an employer match
              </label>
            </div>
            {hasMatch && (
              <label className="block mb-5">
                Employer (optional)
                <input
                  list="companies"
                  placeholder="Company name"
                  value={employer}
                  onChange={(e) => setEmployer(e.target.value)}
                />
                <datalist id="companies">
                  {employers.map((c) => (
                    <option key={c.name}>{c.name}</option>
                  ))}
                </datalist>
              </label>
            )}
            <button className="btn primary w-full" disabled={busy}>
              {busy ? "Checking…" : "Check eligibility"} <ArrowRight size={18} />
            </button>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
          </form>
          {disclaimer}
          {data && result && (
            <div id="results" tabIndex={-1}>
              <div className="summary">
                <h3>Estimated cash from confirmed programs</h3>
                <strong>{money(result.cash)}</strong>
                <p>
                  {result.shareCount
                    ? "+" +
                      result.shareCount +
                      " share" +
                      (result.shareCount === 1 ? "" : "s") +
                      " ≈ " +
                      money(result.shareValue, 2) +
                      " at reference prices"
                    : "No matching share gifts"}
                </p>
                <p>
                  Based on published rules for {year} births and age in {RULE_YEAR}. Verify actual deposits
                  and any required elections in the official app. Pending gifts and shares are excluded from
                  cash.
                </p>
                {hasMatch && (
                  <p>
                    <b>{company?.name || employer.trim() || "Employer match"}</b> ·{" "}
                    {company?.match || "Check availability with HR"}. Employer gifts are separate.
                  </p>
                )}
                <a
                  href="#calculator"
                  className="btn primary mt-5"
                  onClick={() => {
                    setProjectionId((id) => id + 1);
                    setStart({
                      age: Math.min(17, Math.max(0, RULE_YEAR - Number(year))),
                      balance: result.cash,
                      shares: result.spaceX || 1,
                      fromChecker: true,
                    });
                  }}
                >
                  <TrendingUp size={18} /> Project this balance
                </a>
              </div>
              <Income area={data.area} zip={zip} />
              <MatchList result={result} />
            </div>
          )}
        </section>
        {news}
      </div>
      <Calculator key={projectionId} initial={start} />
    </>
  );
}
