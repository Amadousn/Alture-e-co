"use client";

// Same colours and day cells as the real Journal calendar (journal-studio, dark theme).
// The homepage Journal on a phone: one month of the public demo trader, then the latest trades.
// The figures come from the same labelled demo the Journal page uses; they are never a customer's.

import { useMemo } from "react";
import { buildSample } from "@/app/components/altur/journal/journal-demo";
import type { ClosedTrade } from "@/utils/bybit";

const UP = "#4DD0E1", DOWN = "#E955A8";
const money = (v: number, sign = true) => `${v < 0 ? "−" : sign ? "+" : ""}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const short = (v: number) => `${v < 0 ? "−" : "+"}${Math.abs(v) >= 1000 ? `${(Math.abs(v) / 1000).toFixed(1)}k` : Math.round(Math.abs(v))}`;
const price = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: v < 10 ? 4 : 2 });
const day = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const asset = (s: string) => s.replace(/USDT$/, "");
const key = (t: number) => { const d = new Date(t); return d.getUTCFullYear() * 12 + d.getUTCMonth(); };

const Row = ({ t }: { t: ClosedTrade }) => (
    <div className="grid grid-cols-[44px_1fr_auto] items-center gap-3 py-3">
        <span className="text-[12px] tabular-nums text-white/45">{day(t.closedAt)}</span>
        <div className="min-w-0">
            <div className="flex items-center gap-2">
                <span className="text-[14px] text-white">{asset(t.instrument)}</span>
                <span className="rounded-full px-2 py-0.5 text-[11px]" style={{ color: t.direction === "Long" ? UP : DOWN, background: t.direction === "Long" ? "#4DD0E114" : "#E955A814" }}>{t.direction}</span>
            </div>
            <p className="mt-0.5 truncate text-[11.5px] tabular-nums text-white/45">{price(t.entryPrice)} → {price(t.exitPrice)}</p>
        </div>
        <span className="text-[13.5px] tabular-nums" style={{ color: t.profitLoss >= 0 ? UP : DOWN }}>{money(t.profitLoss)}</span>
    </div>
);

const JournalMobile = () => {
    const view = useMemo(() => {
        const trades = buildSample("main").trades;
        // The demo month with the most trades, so the calendar is full.
        const count: Record<number, number> = {};
        trades.forEach((t) => (count[key(t.closedAt)] = (count[key(t.closedAt)] ?? 0) + 1));
        const best = Number(Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0] ?? key(Date.now()));
        const y = Math.floor(best / 12), m = best % 12;
        const inMonth = trades.filter((t) => key(t.closedAt) === best).sort((a, b) => b.closedAt - a.closedAt);
        const byDay: Record<number, number> = {};
        inMonth.forEach((t) => { const d = new Date(t.closedAt).getUTCDate(); byDay[d] = (byDay[d] ?? 0) + t.profitLoss; });
        const wins = inMonth.filter((t) => t.profitLoss > 0).length;
        return {
            label: new Date(Date.UTC(y, m, 1)).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }),
            first: (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7,
            days: new Date(Date.UTC(y, m + 1, 0)).getUTCDate(),
            byDay,
            total: inMonth.reduce((a, t) => a + t.profitLoss, 0),
            count: inMonth.length,
            winRate: inMonth.length ? Math.round((wins / inMonth.length) * 100) : 0,
            latest: inMonth.slice(0, 3),
        };
    }, []);

    return (
        <div className="rounded-2xl bg-white/[0.025] p-4">
            <div className="flex items-center justify-between">
                <span className="text-[13px] text-white/70">{view.label}</span>
                <span className="rounded-full bg-[#FACC15]/10 px-2.5 py-0.5 text-[10.5px] text-[#FACC15]">Demo data</span>
            </div>
            <p className="mt-2 font-logo text-[32px] font-extralight leading-none tabular-nums" style={{ color: view.total >= 0 ? UP : DOWN }}>{money(view.total)}</p>
            <p className="mt-2 text-[12px] text-white/45">{view.count} trades · {view.winRate}% winners</p>
            <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[10px] text-white/35">
                {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i}>{d}</span>)}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1">
                {Array.from({ length: view.first }, (_, i) => <span key={`e${i}`} />)}
                {Array.from({ length: view.days }, (_, i) => {
                    const v = view.byDay[i + 1];
                    const has = v !== undefined;
                    return (
                        <span key={i} className="flex h-[58px] min-w-0 flex-col justify-between overflow-hidden rounded-lg p-1" style={{ background: !has ? "transparent" : v >= 0 ? "rgba(77,208,225,0.13)" : "rgba(233,85,168,0.13)" }}>
                            <span className="text-[12px] text-[#9a93a3]">{i + 1}</span>
                            {has && <span className="block text-[10px] font-medium tracking-tight" style={{ color: v >= 0 ? UP : DOWN }}>{short(v)}</span>}
                        </span>
                    );
                })}
            </div>
            <div className="mt-4 divide-y divide-white/[0.06]">{view.latest.map((t) => <Row key={t.id} t={t} />)}</div>
        </div>
    );
};

export default JournalMobile;
