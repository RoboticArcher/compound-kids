"use client";
import { useState } from "react";
import { ChartNoAxesCombined } from "lucide-react";
import stats from "@data/stats.json";
import { project } from "@/lib/projection.mjs";
import { money } from "@/lib/format";

export type StartingPoint = { age: number; balance: number; shares: number; fromChecker?: boolean };
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
type Row = { age: number; paid: number; total: number; low: number; base: number; high: number };

function Chart({ years }: { years: Row[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const end = years.length - 1;
  const max = Math.max(years[end].total, years[end].high, 1) * 1.08;
  const x = (i: number) => (600 * i) / end;
  const y = (n: number) => 240 * (1 - n / max);
  const path = (key: keyof Row) =>
    years.map((row, i) => (i ? "L" : "M") + x(i) + " " + y(row[key])).join(" ");
  const selection = hover === null ? undefined : years[hover];
  const ticks = Math.min(end, 4);
  return (
    <>
      <div
        className="chart"
        onPointerMove={(e) => {
          const bounds = e.currentTarget.getBoundingClientRect();
          setHover(Math.min(end, Math.max(0, Math.round((end * (e.clientX - bounds.left)) / bounds.width))));
        }}
        onPointerLeave={() => setHover(null)}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="gridline" style={{ bottom: i * 25 + "%" }}>
            <span>${compact.format((i * max) / 4)}</span>
          </div>
        ))}
        <svg
          viewBox="0 0 600 240"
          preserveAspectRatio="none"
          role="img"
          aria-label={
            "Projected balance grows from " + money(years[0].total) + " to " + money(years[end].total)
          }
        >
          <defs>
            <linearGradient id="fill" x2="0" y2="1">
              <stop stopColor="#4cebac" stopOpacity=".46" />
              <stop offset="1" stopColor="#4cebac" stopOpacity=".03" />
            </linearGradient>
          </defs>
          <path d={path("total") + "L600 240H0Z"} fill="url(#fill)" />
          <path d={path("paid") + "L600 240H0Z"} fill="#24466a" opacity=".85" />
          <path d={path("paid")} fill="none" stroke="#7ebaff" strokeWidth="1.5" />
          <path d={path("total")} fill="none" stroke="var(--mint)" strokeWidth="3.5" />
          {(["low", "base", "high"] as const).map((key, i) => (
            <path
              key={key}
              d={path(key)}
              fill="none"
              stroke={["#bba3fa", "#e8fffc", "#ffcf77"][i]}
              strokeWidth="1.7"
              strokeDasharray="6 6"
            />
          ))}
        </svg>
        {Array.from({ length: ticks + 1 }, (_, i) => {
          const idx = Math.round((i * end) / ticks);
          return (
            <span key={idx} className="axis" style={{ left: x(idx) / 6 + "%" }}>
              Age {years[idx].age}
            </span>
          );
        })}
        {selection && hover !== null && (
          <div className="hair" style={{ left: x(hover) / 6 + "%" }}>
            <div className="tip" style={hover > end / 2 ? { right: 5 } : { left: 5 }}>
              Age {selection.age}
              <br />
              {money(selection.total)}
            </div>
          </div>
        )}
      </div>
      <div className="scenarios">
        {(["low", "base", "high"] as const).map((key, i) => (
          <div key={key}>
            <span>{["5% Conservative", "7% Base", "10% S&P historical*"][i]}</span>
            <b>{money(years[end][key])}</b>
          </div>
        ))}
      </div>
    </>
  );
}

function Slider({
  label,
  amount,
  set,
  max,
  percent = false,
}: {
  label: string;
  amount: number;
  set: (n: number) => void;
  max: number;
  percent?: boolean;
}) {
  const output = percent ? amount + "%" : money(amount);
  return (
    <label className="slider">
      <span className="flex justify-between gap-2">
        {label}
        <b>{output}</b>
      </span>
      <input
        type="range"
        min={0}
        max={max}
        step={percent ? 0.5 : 50}
        value={amount}
        onChange={(e) => set(+e.target.value)}
        aria-valuetext={output}
      />
    </label>
  );
}

export function Calculator({ initial }: { initial: StartingPoint }) {
  const [age, setAge] = useState(initial.age);
  const [end, setEnd] = useState(18);
  const [balance, setBalance] = useState(String(initial.balance));
  const [annual, setAnnual] = useState(1000);
  const [employer, setEmployer] = useState(0);
  const [rate, setRate] = useState(7);
  const [include, setInclude] = useState(false);
  const [shares, setShares] = useState(initial.shares);
  const [price, setPrice] = useState(String(stats.sharePrices.SpaceX));
  const years: Row[] = project({
    age,
    end,
    balance: +balance + (include ? shares * Number(price) : 0),
    annual: annual + employer,
    rate,
  });
  const last = years[years.length - 1];
  const age18 = years[18 - age];
  return (
    <section id="calculator" className="block-section">
      <h2>
        <ChartNoAxesCombined /> Growth calculator
      </h2>
      <p>See what a head start could be worth over time.</p>
      <div className="panel calc-grid">
        <div className="inputs">
          {initial.fromChecker && (
            <p className="prefill">Loaded your estimated cash and age (0–17). Shares are optional.</p>
          )}
          <div className="pair">
            <label>
              Current age
              <select value={age} onChange={(e) => setAge(+e.target.value)}>
                {Array.from({ length: 18 }, (_, i) => (
                  <option key={i}>{i}</option>
                ))}
              </select>
            </label>
            <label>
              Starting balance ($)
              <input
                type="number"
                inputMode="decimal"
                min={0}
                step=".01"
                value={balance}
                onChange={(e) => setBalance(+e.target.value < 0 ? "0" : e.target.value)}
                onBlur={() => setBalance(balance || "0")}
              />
            </label>
          </div>
          <Slider
            label="Annual contribution"
            max={stats.annualLimit}
            amount={annual}
            set={(n) => {
              setAnnual(n);
              setEmployer(Math.min(employer, stats.annualLimit - n));
            }}
          />
          <Slider
            label="Employer contribution"
            max={stats.employerLimit}
            amount={employer}
            set={(n) => {
              setEmployer(n);
              setAnnual(Math.min(annual, stats.annualLimit - n));
            }}
          />
          <p className="fine">
            Combined {money(annual + employer)} of {money(stats.annualLimit)} per year. Increasing one may
            reduce the other.
          </p>
          <Slider label="Annual return" max={12} amount={rate} set={setRate} percent />
          <label className="toggle">
            <input type="checkbox" checked={include} onChange={(e) => setInclude(e.target.checked)} /> Include
            SpaceX shares
          </label>
          {include && (
            <div className="pair mt-4">
              <label>
                Shares
                <input
                  type="number"
                  min="1"
                  value={shares || ""}
                  onBlur={() => setShares(shares || 1)}
                  onChange={(e) => setShares(Math.max(0, Math.floor(+e.target.value)))}
                />
              </label>
              <label>
                Price per share ($)
                <input
                  type="number"
                  min="0"
                  step=".01"
                  value={price}
                  onBlur={() => setPrice(price || "0")}
                  onChange={(e) => setPrice(+e.target.value < 0 ? "0" : e.target.value)}
                />
              </label>
            </div>
          )}
        </div>
        <div className="output">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3>Projected balance at {end}</h3>
            <div className="segments" role="group" aria-label="Project to age">
              {[18, 25, 30, 65].map((n) => (
                <button key={n} aria-pressed={n === end} onClick={() => setEnd(n)}>
                  {n}
                </button>
              ))}
            </div>
          </div>
          <strong aria-live="polite">{money(last.total)}</strong>
          {end !== 18 && <p className="fine">{money(age18.total)} at 18, then left invested.</p>}
          <div className="legend">
            <span>Contributions {money(last.paid)}</span>
            <span>Growth {money(last.total - last.paid)}</span>
          </div>
          <Chart years={years} />
        </div>
      </div>
      <p className="fine">
        Illustration only. Contributions go in at the start of each year until 18, when traditional IRA rules
        apply. Assumes a constant return on the whole balance, including any shares, before taxes and fees.
        *Approximate historical scenario. Returns can vary and losses are possible.
      </p>
    </section>
  );
}
