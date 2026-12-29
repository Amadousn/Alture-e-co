"use client";

// The public Journal page shows a controlled preview, not the whole sample journal:
// one account, one month, three days that open, two trades with their chart, and
// three share cards that can be looked at but not exported. Everything is built from
// the real journal components and the labelled sample trades.

import { useEffect, useMemo, useRef, useState } from "react";
import type { ClosedTrade } from "@/utils/bybit";
import { THEMES } from "@/app/components/altur/workspace/os/design";
import { SampleAccount, useSample } from "./journal-demo";
import TradeRecap from "./trade-recap";
import TradeDetails, { TradeDetail } from "./trade-details";
import { sampleReview } from "./journal-showcase";
import { drawShareCard, SHARE_FORMATS, ShareCardData, ShareFormat, SharePeriod, ShareTemplate } from "./share-card";
import { shareCardFor } from "./share-month";

const vars = THEMES.dark as unknown as React.CSSProperties;
const UP = "#4DD0E1";
const DN = "#E955A8";
const DOW = ["S", "M", "T", "W", "T", "F", "S"];
const usd = (v: number, d = 0) => `${v < 0 ? "−" : "+"}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })}`;
const asset = (s: string) => s.replace(/USDT$/, "");
const utcDay = (t: ClosedTrade) => new Date(t.closedAt).getUTCDate();

export const DemoLabel = () => <span className="whitespace-nowrap text-[10.5px] uppercase tracking-[0.18em] text-white/35">Sample data</span>;

// The latest month of one sample account, or of all of them together.
export function useMonth(account: SampleAccount | "all" = "main") {
    const data = useSample(account === "all" ? undefined : account);
    return useMemo(() => {
        if (!data?.trades.length) return null;
        const last = new Date(Math.max(...data.trades.map((t) => t.closedAt)));
        const year = last.getUTCFullYear();
        const month = last.getUTCMonth();
        const trades = data.trades.filter((t) => { const d = new Date(t.closedAt); return d.getUTCFullYear() === year && d.getUTCMonth() === month; }).sort((a, b) => a.closedAt - b.closedAt);
        const byDay = new Map<number, ClosedTrade[]>();
        trades.forEach((t) => byDay.set(utcDay(t), [...(byDay.get(utcDay(t)) ?? []), t]));
        // Three days open in the preview: the last three trading days.
        const open = [...byDay.keys()].sort((a, b) => a - b).slice(-3);
        // Two trades open with their chart: the first trade of the two latest open days.
        const openTrades = open.slice(-2).map((d) => byDay.get(d)![0].id);
        return {
            year, month, trades, byDay, open, openTrades,
            label: last.toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }),
            short: last.toLocaleString("en-US", { month: "short", timeZone: "UTC" }),
        };
    }, [data]);
}

// Hero: the calendar, with a trade open over it, as in the journal itself.
export const HeroPreview = () => {
    const m = useMonth();
    const [day, setDay] = useState<number | null>(null);
    const [tradeId, setTradeId] = useState<string | null>(null);
    const [open, setOpen] = useState<TradeDetail | null>(null);
    useEffect(() => {
        if (m && day === null) { setDay(m.open[m.open.length - 1]); setTradeId(m.openTrades[m.openTrades.length - 1]); }
    }, [m, day]);
    if (!m) return <div className="h-[560px] animate-pulse rounded-[14px] border border-white/10 bg-white/[0.02]" role="status" aria-label="Loading the preview" />;
    const first = new Date(Date.UTC(m.year, m.month, 1)).getUTCDay();
    const days = new Date(Date.UTC(m.year, m.month + 1, 0)).getUTCDate();
    const total = m.trades.reduce((s, t) => s + t.profitLoss, 0);
    const dayTrades = day ? m.byDay.get(day) ?? [] : [];
    const trade = m.trades.find((t) => t.id === tradeId) ?? null;
    return (
        <div style={vars} className="relative overflow-hidden rounded-[14px] border border-white/10 bg-[#07070a] text-[var(--j-ink)] shadow-[0_40px_120px_rgba(0,0,0,0.6)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-3.5">
                <div className="flex items-center gap-3">
                    <span className="text-[13px] text-white/50">Bybit · Main</span>
                    <DemoLabel />
                </div>
                <div className="flex items-baseline gap-3">
                    <span className="text-[13px] text-white/50">{m.label}</span>
                    <span className="font-logo text-[22px] font-extralight tabular-nums" style={{ color: total >= 0 ? UP : DN }}>{usd(total, 2)}</span>
                </div>
            </div>
            <div className="grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
                {/* Calendar */}
                <div className="p-4 md:p-6">
                    <div className="grid grid-cols-7 gap-1.5 text-center text-[10.5px] uppercase tracking-[0.12em] text-white/30">
                        {DOW.map((d, i) => <span key={i}>{d}</span>)}
                    </div>
                    <div className="mt-2 grid grid-cols-7 gap-1.5">
                        {Array.from({ length: first }, (_, i) => <span key={`e${i}`} />)}
                        {Array.from({ length: days }, (_, i) => {
                            const d = i + 1;
                            const list = m.byDay.get(d);
                            const pnl = list?.reduce((s, t) => s + t.profitLoss, 0) ?? 0;
                            const open = !!list && m.open.includes(d);
                            const on = d === day;
                            const tint = list ? (pnl >= 0 ? "77,208,225" : "233,85,168") : null;
                            return (
                                <button
                                    key={d}
                                    type="button"
                                    disabled={!open}
                                    title={open ? undefined : list ? "Opens in your own journal" : undefined}
                                    onClick={() => { setDay(d); const t = m.byDay.get(d)!.find((x) => m.openTrades.includes(x.id)); setTradeId(t?.id ?? null); }}
                                    className={`relative flex aspect-square flex-col justify-between rounded-[6px] p-1.5 text-left transition-colors md:p-2 ${on ? "ring-1 ring-white" : ""} ${open ? "cursor-pointer hover:ring-1 hover:ring-white/50" : "cursor-default"}`}
                                    style={{ background: open ? `rgba(${tint},0.22)` : list ? "repeating-linear-gradient(135deg,rgba(255,255,255,0.035) 0 2px,transparent 2px 6px)" : "rgba(255,255,255,0.02)" }}
                                >
                                    <span className={`text-[10.5px] ${open ? "text-white/80" : "text-white/30"}`}>{d}</span>
                                    {list && open && <span className="hidden font-mono text-[10.5px] tabular-nums sm:block" style={{ color: pnl >= 0 ? UP : DN }}>{usd(pnl)}</span>}
                                    {open && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" />}
                                </button>
                            );
                        })}
                    </div>
                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[11.5px] text-white/40"><span><span className="mr-1.5 inline-block h-2 w-2 rounded-[2px] bg-[#4DD0E1]/40 align-middle" />Open in this preview</span><span><span className="mr-1.5 inline-block h-2 w-2 rounded-[2px] align-middle" style={{ background: "repeating-linear-gradient(135deg,rgba(255,255,255,0.3) 0 1px,transparent 1px 3px)" }} />Traded, opens in your journal</span></div>
                    {/* The chosen day */}
                    {day && (
                        <div className="mt-5 border-t border-white/[0.07] pt-4">
                            <p className="text-[11px] uppercase tracking-[0.14em] text-white/40">{m.short} {day} · {dayTrades.length} trade{dayTrades.length === 1 ? "" : "s"}</p>
                            <ul className="mt-2 divide-y divide-white/[0.06]">
                                {dayTrades.map((t) => {
                                    const can = m.openTrades.includes(t.id);
                                    return (
                                        <li key={t.id}>
                                            <button type="button" disabled={!can} onClick={() => { setTradeId(t.id); setOpen({ kind: "closed", trade: t }); }} className={`flex w-full items-center justify-between gap-3 py-2.5 text-left text-[13px] ${can ? "hover:text-white" : "cursor-default text-white/35"} ${t.id === tradeId ? "text-white" : "text-white/70"}`}>
                                                <span>{asset(t.instrument)} <span style={{ color: t.direction === "Long" ? UP : DN }}>{t.direction}</span> <span className="text-white/35">· {t.setup}</span></span>
                                                <span className="flex items-center gap-3">
                                                    <span className="font-mono tabular-nums" style={{ color: t.profitLoss >= 0 ? UP : DN }}>{usd(t.profitLoss, 2)}</span>
                                                    <span className="text-[11px] text-white/40">{can ? "Details →" : "In your journal"}</span>
                                                </span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    )}
                </div>
                {/* The trade, open over the calendar */}
                <div className="border-t border-white/[0.07] bg-[#0b0b10] p-4 md:p-6 lg:border-l lg:border-t-0">
                    {trade ? (
                        <div key={trade.id} style={{ animation: "jp-in .35s both" }}>
                            <div className="flex items-baseline justify-between gap-3">
                                <p className="text-[17px] font-medium">{asset(trade.instrument)} <span className="text-white/45">{trade.direction} · {trade.setup}</span></p>
                                <p className="font-logo text-[28px] font-extralight tabular-nums" style={{ color: trade.profitLoss >= 0 ? UP : DN }}>{usd(trade.profitLoss, 2)}</p>
                            </div>
                            <div className="mt-3"><TradeRecap trade={trade} sample bare /></div>
                            <dl className="mt-4 grid grid-cols-3 gap-4 text-[12px]">
                                {[["Entry", trade.entryPrice], ["Exit", trade.exitPrice], ["Fees", `$${trade.fee.toFixed(2)}`]].map(([k, v]) => (
                                    <div key={k as string}><dt className="text-[10.5px] uppercase tracking-[0.12em] text-white/35">{k}</dt><dd className="mt-1 font-mono text-white/85">{typeof v === "number" ? v.toLocaleString("en-US", { maximumFractionDigits: v >= 100 ? 1 : 4 }) : v}</dd></div>
                                ))}
                            </dl>
                            <div className="mt-5 border-t border-white/[0.07] pt-4">
                                <div className="flex items-center justify-between">
                                    <p className="text-[10.5px] uppercase tracking-[0.12em] text-white/35">Trader&apos;s note</p>
                                    <p className="text-[12px] text-white/50">Execution {sampleReview(trade).rating} / 5 · {sampleReview(trade).strategy}</p>
                                </div>
                                <p className="mt-2 text-[13.5px] leading-relaxed text-white/80">{sampleReview(trade).notes}</p>
                            </div>
                        </div>
                    ) : null}
                    {trade && (
                        <button type="button" onClick={() => setOpen({ kind: "closed", trade })} className="mt-5 w-full rounded-sm border border-white/15 py-2.5 text-[12.5px] text-white/80 transition-colors hover:border-white hover:text-white">Open the trade details</button>
                    )}
                </div>
            </div>
            {open && <TradeDetails detail={open} colours={vars} onClose={() => setOpen(null)} />}
        </div>
    );
};

// Three share cards, each a different period and template. Looked at, not exported.
const CARDS: { period: SharePeriod; template: ShareTemplate; name: string }[] = [
    { period: "day", template: "obsidian", name: "Day · Obsidian" },
    { period: "week", template: "terminal", name: "Week · Terminal" },
    { period: "month", template: "editorial", name: "Month · Editorial" },
];

const Card = ({ data, format }: { data: ShareCardData | null; format: ShareFormat }) => {
    const ref = useRef<HTMLCanvasElement>(null);
    const { width, height } = SHARE_FORMATS[format];
    useEffect(() => {
        const c = ref.current;
        if (!c || !data) return;
        c.width = width; c.height = height;
        const ctx = c.getContext("2d");
        if (ctx) drawShareCard(ctx, width, height, data, 1);
    }, [data, width, height]);
    return <canvas ref={ref} onContextMenu={(e) => e.preventDefault()} className="block h-auto w-full rounded-[10px] shadow-[0_24px_60px_rgba(0,0,0,0.55)]" style={{ aspectRatio: `${width} / ${height}` }} />;
};

export const SharePreview = () => {
    const m = useMonth();
    const [format, setFormat] = useState<ShareFormat>("story");
    const [fonts, setFonts] = useState<{ sans: string; logo: string } | null>(null);
    useEffect(() => {
        const sans = getComputedStyle(document.body).fontFamily;
        const logo = getComputedStyle(document.body).getPropertyValue("--font-logo").trim() || sans;
        Promise.all([`400 20px ${sans}`, `500 20px ${sans}`, `600 20px ${sans}`, `200 20px ${logo}`].map((f) => document.fonts.load(f))).catch(() => undefined).then(() => setFonts({ sans, logo }));
    }, []);
    const cards = useMemo(() => {
        if (!m || !fonts) return null;
        const day = m.open[m.open.length - 1];
        const first = new Date(Date.UTC(m.year, m.month, 1)).getUTCDay();
        const week = Math.floor((first + day - 1) / 7);
        return CARDS.map((c) => ({ ...c, data: { ...shareCardFor({ trades: m.trades, period: c.period, week, day, year: m.year, month: m.month, monthLabel: m.label, monthShort: m.short }).data, showAmount: true, theme: "dark" as const, template: c.template, sample: true, fonts } as ShareCardData }));
    }, [m, fonts]);
    return (
        <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div role="tablist" aria-label="Format" className="flex gap-1 rounded-full border border-white/10 p-1 text-[12.5px]">
                    {(["story", "post", "square"] as ShareFormat[]).map((f) => (
                        <button key={f} type="button" role="tab" aria-selected={format === f} onClick={() => setFormat(f)} className={`rounded-full px-4 py-1.5 capitalize transition-colors ${format === f ? "bg-white text-black" : "text-white/55 hover:text-white"}`}>
                            {f} <span className="opacity-50">{f === "story" ? "9:16" : f === "post" ? "4:5" : "1:1"}</span>
                        </button>
                    ))}
                </div>
                <DemoLabel />
            </div>
            <div className="-mx-4 flex snap-x gap-5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
                {(cards ?? CARDS).map((c) => (
                    <figure key={c.name} className="w-[72vw] flex-shrink-0 snap-center md:w-auto">
                        {"data" in c ? <Card data={(c as { data: ShareCardData }).data} format={format} /> : <div className="aspect-[9/16] animate-pulse rounded-[10px] bg-white/[0.03]" />}
                        <figcaption className="mt-3 text-[12.5px] text-white/50">{c.name}</figcaption>
                    </figure>
                ))}
            </div>
        </div>
    );
};
