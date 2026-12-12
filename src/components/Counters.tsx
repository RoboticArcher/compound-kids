"use client";
import { useEffect, useState } from "react";
import stats from "@data/stats.json";
import { dateLabel } from "@/lib/format";
import { HandCoins, CircleCheckBig, UsersRound, UserRoundCheck, Info } from "lucide-react";

const metrics = [
  {
    label: "Total pledged",
    value: stats.pledged,
    Icon: HandCoins,
    tip: "Maximum announced value. Actual payouts depend on eligibility and share prices.",
  },
  {
    label: "Delivered",
    value: stats.delivered,
    Icon: CircleCheckBig,
    tip: "Reported deposits across federal and private gifts.",
  },
  {
    label: "Accounts opened",
    value: stats.accounts,
    Icon: UsersRound,
    tip: stats.funded + " accounts funded as of " + dateLabel(stats.assetsAsOf) + ".",
  },
  {
    label: "Accounts claimed",
    value: stats.claimed,
    Icon: UserRoundCheck,
    tip: "Estimated active accounts as of " + dateLabel(stats.claimedAsOf) + ".",
  },
];
function count(value: string, fraction: number) {
  return value.replace(/[\d.]+/, (part) =>
    (parseFloat(part) * fraction).toFixed(part.split(".")[1]?.length || 0),
  );
}

export function Counters() {
  const [progress, setProgress] = useState(1);
  const [tip, setTip] = useState(-1);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame: number;
    const start = performance.now();
    function tick(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / 950));
      setProgress(1 - (1 - t) ** 4);
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div className="metrics panel grid grid-cols-2 md:grid-cols-4">
      {metrics.map(({ label, value, Icon, tip: help }, i) => (
        <div className="metric" key={label}>
          <div className="metric-icon">
            <Icon size={26} strokeWidth={1.8} />
          </div>
          <div>
            <strong aria-label={value}>{count(value, progress)}</strong>
            <button
              aria-expanded={tip === i}
              onKeyDown={(e) => {
                if (e.key === "Escape") setTip(-1);
              }}
              onBlur={() => setTip(-1)}
              onClick={() => setTip(tip === i ? -1 : i)}
            >
              {label} <Info size={13} />
            </button>
            {tip === i && <div className="tip">{help}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}
