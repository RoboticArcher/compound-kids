"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { Brand } from "./Common";

const links = [
  ["overview", "Overview"],
  ["eligibility", "Eligibility"],
  ["calculator", "Calculator"],
  ["pledges", "Pledges"],
  ["news", "News"],
];
const extras = [
  ["states", "State gifts"],
  ["employers", "Employer matches"],
  ["faq", "FAQs"],
  ["sources", "Data sources"],
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("overview");
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const update = () => {
      const current = [...links, ...extras, ["claim"]]
        .map(([id]) => document.getElementById(id))
        .filter((el) => el && el.getBoundingClientRect().top <= 130)
        .sort((a, b) => b!.offsetTop - a!.offsetTop)[0];
      setActive(current?.id || "overview");
    };
    const dismiss = (e: Event) => {
      if (!nav.current?.contains(e.target as Node)) setOpen(false);
    };
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("scroll", update);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", close);
    };
  }, []);
  const item = ([key, label]: string[]) => (
    <a
      key={key}
      aria-current={active === key ? "location" : undefined}
      onClick={() => setOpen(false)}
      href={"#" + key}
    >
      {label}
    </a>
  );
  return (
    <header>
      <div className="wrap flex items-center justify-between">
        <Brand />
        <nav aria-label="Main" ref={nav}>
          <div className="navlinks">
            {links.map(item)}
            <button onClick={() => setOpen(!open)} aria-expanded={open}>
              More <ChevronDown size={15} />
            </button>
          </div>
          <button
            className="mobile"
            aria-label="Navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
          {open && (
            <div className="dropdown panel">
              <div className="mobile">{links.map(item)}</div>
              {extras.map(item)}
              <a className="mobile-claim" href="#claim" onClick={() => setOpen(false)}>
                How to claim
              </a>
            </div>
          )}
        </nav>
        <a className="claim-link btn" href="#claim">
          How to claim <ArrowUpRight size={17} />
        </a>
      </div>
    </header>
  );
}
