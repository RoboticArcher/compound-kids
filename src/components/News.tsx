"use client";
import { useRef } from "react";
import { ArrowRight, ArrowUpRight, Radio, X } from "lucide-react";
import news from "@data/news.json";
import { dateLabel } from "@/lib/format";
import { Source } from "./Common";

const feed = [...news].sort((a, b) => b.date.localeCompare(a.date));

export function News() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <aside id="news" className="panel news">
      <div className="flex items-center justify-between gap-2">
        <h2>
          <Radio /> Latest updates
        </h2>
        <button className="text-link" onClick={() => dialog.current?.showModal()}>
          View all <ArrowRight size={16} />
        </button>
      </div>
      {feed.slice(0, 3).map((item) => (
        <a
          className="story"
          key={item.date + item.title}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <time dateTime={item.date}>{dateLabel(item.date)}</time>
          <h3>
            {item.title} <ArrowUpRight size={17} />
          </h3>
        </a>
      ))}
      <dialog
        aria-labelledby="feed-title"
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="dialog-head flex items-center justify-between">
          <h2 id="feed-title">
            <Radio /> All updates
          </h2>
          <button aria-label="Close updates" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        {feed.map((item) => (
          <article className="story" key={item.date + item.title}>
            <time dateTime={item.date}>{dateLabel(item.date)}</time>
            <h3>{item.title}</h3>
            <p>{item.summary}</p>
            <Source href={item.url}>Read source</Source>
          </article>
        ))}
      </dialog>
    </aside>
  );
}
