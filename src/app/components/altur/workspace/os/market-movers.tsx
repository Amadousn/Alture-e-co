"use client";

import { useState } from "react";
import type { News } from "@/utils/use-market-intel";
import { EconomicCalendar } from "./tv";

// Under the favorites: what can move the whole market. The high-importance
// releases come from the TradingView calendar, the headlines from the news desks.
const MOVERS = ["Central banks", "Inflation", "Jobs", "Markets", "Regulation", "Crypto ETFs"];
const DAY = 24 * 60 * 60 * 1000;
const ago = (at: number) => {
    const m = Math.max(0, Math.round((Date.now() - at) / 60000));
    return m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)} h` : `${Math.floor(m / 1440)} d`;
};

export const MarketMovers = ({ crypto, macro, calendar }: { crypto: News; macro: News; calendar: boolean }) => {
    const [more, setMore] = useState(false);
    const all = [macro, crypto].flatMap((n) => (n.status === "live" ? n.items : []));
    const items = all
        .filter((i) => i.kind !== "Opinion" && Date.now() - i.publishedAt < 3 * DAY && i.topics.some((t) => MOVERS.includes(t)))
        .sort((a, b) => b.publishedAt - a.publishedAt)
        .filter((i, n, list) => list.findIndex((x) => x.title === i.title) === n)
        .slice(0, 8);
    const loading = macro.status === "loading" || crypto.status === "loading";
    return (
        <div className="pb-3">
            <p className="px-3 pt-5 text-[16px] text-white">Market-moving news</p>
            <ul className="mt-1.5">
                {(more ? items : items.slice(0, 3)).map((i) => (
                    <li key={i.id}>
                        <a href={i.url} target="_blank" rel="noopener noreferrer" className="block px-3 py-2 hover:bg-[var(--j-s2)]">
                            <span className="line-clamp-3 text-[13px] leading-snug text-white">{i.title}</span>
                            <span className="mt-0.5 block text-[12px] text-white/45">{i.source}, {ago(i.publishedAt)}</span>
                        </a>
                    </li>
                ))}
            </ul>
            {!items.length && <p className="px-3 py-2 text-[13px] text-white/45">{loading ? "Loading…" : "Nothing major in the last three days."}</p>}
            {items.length > 3 && <button type="button" onClick={() => setMore(!more)} aria-expanded={more} className="px-3 py-1 text-[13px] text-white/45 hover:text-[var(--j-ink)]">{more ? "Show less" : `${items.length - 3} more`}</button>}
            <p className="px-3 pt-4 text-[16px] text-white">High-impact releases</p>
            <div className="mt-1 h-[320px]">{calendar && <EconomicCalendar highOnly />}</div>
        </div>
    );
};
