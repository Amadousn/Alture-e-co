"use client";

// The cinematic parts of the public Journal page: the Alture Score,
// the Share Studio stage and the comparison. Everything is drawn from the labelled
// sample trades.

import { useEffect, useMemo, useRef, useState } from "react";
import { useTr } from "@/app/i18n/page-copy";
import { scoreOf } from "@/utils/journal-insights";
import { useSample } from "./journal-demo";
import { useMonth } from "./journal-preview";
import { IMPROVE } from "./journal-studio";
import { drawShareCard, SHARE_FORMATS, ShareCardData, ShareFormat, SharePeriod, SHARE_TEMPLATES, ShareTemplate } from "./share-card";
import { shareCardFor } from "./share-month";

const UP = "#4DD0E1";
const DN = "#E955A8";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const asset = (s: string) => s.replace(/USDT$/, "");

function useReducedMotion() {
    const [reduced, setReduced] = useState(false);
    useEffect(() => {
        const q = window.matchMedia("(prefers-reduced-motion: reduce)");
        setReduced(q.matches);
        const on = () => setReduced(q.matches);
        q.addEventListener("change", on);
        return () => q.removeEventListener("change", on);
    }, []);
    return reduced;
}

// Starts once, the first time the element comes into view.
function useInView<T extends Element>(threshold = 0.3) {
    const ref = useRef<T>(null);
    const [seen, setSeen] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el || seen) return;
        const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold });
        io.observe(el);
        return () => io.disconnect();
    }, [seen, threshold]);
    return [ref, seen] as const;
}

// A number that climbs to its value over `ms`, once `run` is true.
function useCount(target: number, run: boolean, ms = 1400) {
    const [v, setV] = useState(0);
    const reduced = useReducedMotion();
    useEffect(() => {
        if (!run) return;
        if (reduced) return setV(target);
        let raf = 0;
        const start = performance.now();
        const tick = (now: number) => {
            const p = ease((now - start) / ms);
            setV(target * p);
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [target, run, ms, reduced]);
    return v;
}

// ---------- Alture Score ----------

export const ScoreReveal = () => {
    const tr = useTr();
    const data = useSample("main");
    const score = useMemo(() => (data ? scoreOf(data.trades, {}) : null), [data]);
    const [ref, seen] = useInView<HTMLDivElement>(0.35);
    // The five measured factors; Discipline needs the trader's own ratings.
    const parts = score ? score.parts.filter((p) => p.label !== "Discipline") : [];
    const total = parts.length ? Math.round(parts.reduce((s, p) => s + p.value, 0) / parts.length) : 0;
    const shown = useCount(total, seen && !!score, 1800);
    const best = [...parts].sort((a, b) => b.value - a.value)[0];
    const worst = [...parts].sort((a, b) => a.value - b.value)[0];
    const R = 120;
    const C = 2 * Math.PI * R;
    const gap = 10;
    const seg = (C - gap * 5) / 5;
    return (
        <div ref={ref}>
            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
                <div className="relative mx-auto aspect-square w-full max-w-[340px]">
                    <svg viewBox="0 0 300 300" className="h-full w-full -rotate-90">
                        {parts.map((p, i) => (
                            <g key={p.label}>
                                <circle cx="150" cy="150" r={R} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="12" strokeDasharray={`${seg} ${C - seg}`} strokeDashoffset={-i * (seg + gap)} />
                                <circle cx="150" cy="150" r={R} fill="none" stroke={p === worst ? DN : p === best ? UP : "rgba(255,255,255,0.55)"} strokeWidth="12" strokeDasharray={`${seen ? (seg * p.value) / 100 : 0} ${C}`} strokeDashoffset={-i * (seg + gap)} style={{ transition: `stroke-dasharray 1.4s cubic-bezier(.2,.7,.2,1) ${0.15 * i}s` }} />
                            </g>
                        ))}
                    </svg>
                    <div className="absolute inset-0 grid place-items-center text-center">
                        <div>
                            <p className="font-logo text-[84px] font-extralight leading-none tabular-nums text-white">{Math.round(shown)}</p>
                            <p className="mt-2 text-[10.5px] uppercase tracking-[0.3em] text-white/45">Alture Score</p>
                        </div>
                    </div>
                </div>
                <div>
                    <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-[12px] border border-white/[0.08] bg-white/[0.08] sm:grid-cols-3">
                        {parts.map((p, i) => {
                            const tone = p === best ? UP : p === worst ? DN : undefined;
                            return (
                                <li key={p.label} className="bg-[#050607] p-4 md:p-5">
                                    <p className="text-[10.5px] uppercase tracking-[0.16em]" style={{ color: tone ?? "rgba(255,255,255,0.45)" }}>{p === best ? "Strongest · " : p === worst ? "Weakest · " : ""}{p.label}</p>
                                    <p className="mt-2 font-logo text-[38px] font-extralight leading-none tabular-nums" style={{ color: tone ?? "#fff" }}><Count v={p.value} run={seen} delay={i} /></p>
                                    <p className="mt-2 text-[12px] text-white/45">{p.detail}</p>
                                </li>
                            );
                        })}
                        {worst && (
                            <li className="bg-[#050607] p-4 md:p-5">
                                <p className="text-[10.5px] uppercase tracking-[0.16em] text-white/45">Next step</p>
                                <p className="mt-2 text-[13px] leading-relaxed text-white/85">{IMPROVE[worst.label]?.(worst.detail) ?? worst.detail}</p>
                            </li>
                        )}
                    </ul>
                    <p className="mt-3 text-[11.5px] text-white/35">{tr("Computed by the Journal from the sample trades of Bybit · Main.")}</p>
                </div>
            </div>
        </div>
    );
};

const Count = ({ v, run, delay }: { v: number; run: boolean; delay: number }) => {
    const [go, setGo] = useState(false);
    useEffect(() => {
        if (!run) return;
        const id = setTimeout(() => setGo(true), delay * 120);
        return () => clearTimeout(id);
    }, [run, delay]);
    return <>{Math.round(useCount(v, go, 1300))}</>;
};

// ---------- Share Studio stage ----------

export const ShareStage = () => {
    const tr = useTr();
    const m = useMonth();
    const reduced = useReducedMotion();
    const [period, setPeriod] = useState<SharePeriod>("month");
    const [template, setTemplate] = useState<ShareTemplate>("editorial");
    const [format, setFormat] = useState<ShareFormat>("story");
    const [fonts, setFonts] = useState<{ sans: string; logo: string } | null>(null);
    const ref = useRef<HTMLCanvasElement>(null);
    const [wrap, seen] = useInView<HTMLDivElement>(0.25);
    useEffect(() => {
        const sans = getComputedStyle(document.body).fontFamily;
        const logo = getComputedStyle(document.body).getPropertyValue("--font-logo").trim() || sans;
        Promise.all([`400 20px ${sans}`, `500 20px ${sans}`, `600 20px ${sans}`, `200 20px ${logo}`].map((f) => document.fonts.load(f))).catch(() => undefined).then(() => setFonts({ sans, logo }));
    }, []);
    const data = useMemo<ShareCardData | null>(() => {
        if (!m || !fonts) return null;
        const day = m.open[m.open.length - 1];
        const week = Math.floor((new Date(Date.UTC(m.year, m.month, 1)).getUTCDay() + day - 1) / 7);
        return { ...shareCardFor({ trades: m.trades, period, week, day, year: m.year, month: m.month, monthLabel: m.label, monthShort: m.short }).data, showAmount: true, theme: "dark", template, sample: true, fonts } as ShareCardData;
    }, [m, fonts, period, template]);
    const { width, height } = SHARE_FORMATS[format];
    // Each change plays the card's own build animation, the one its video export uses.
    useEffect(() => {
        const c = ref.current;
        if (!c || !data || !seen) return;
        c.width = width;
        c.height = height;
        const ctx = c.getContext("2d");
        if (!ctx) return;
        if (reduced) return drawShareCard(ctx, width, height, data, 1);
        let raf = 0;
        const start = performance.now();
        const tick = (now: number) => {
            const p = Math.min(1, (now - start) / 1600);
            drawShareCard(ctx, width, height, data, p);
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [data, width, height, seen, reduced]);
    const opt = (on: boolean) => `rounded-sm px-3 py-1.5 text-[12px] transition-colors ${on ? "bg-white text-black" : "text-white/55 hover:text-white"}`;
    const H = format === "story" ? 520 : format === "post" ? 440 : 400;
    return (
        <div ref={wrap} className="glow-panel grid overflow-hidden md:grid-cols-[minmax(0,1fr)_300px]">
            <div className="flex items-center justify-center bg-[radial-gradient(70%_60%_at_50%_40%,#10141a,#050506)] p-5 md:p-8">
                <canvas ref={ref} onContextMenu={(e) => e.preventDefault()} className="max-w-full rounded-[10px] shadow-[0_30px_80px_rgba(0,0,0,0.7)]" style={{ aspectRatio: `${width} / ${height}`, height: H, maxHeight: "68vh", width: "auto" }} />
            </div>
            <div className="space-y-5 border-t border-white/[0.07] p-5 md:border-l md:border-t-0">
                <div>
                    <p className="mb-2 text-[10.5px] uppercase tracking-[0.18em] text-white/40">Period</p>
                    <div className="flex gap-1 rounded-md border border-white/10 p-1">{(["day", "week", "month"] as SharePeriod[]).map((p) => <button key={p} type="button" aria-pressed={period === p} onClick={() => setPeriod(p)} className={`flex-1 capitalize ${opt(period === p)}`}>{p}</button>)}</div>
                </div>
                <div>
                    <p className="mb-2 text-[10.5px] uppercase tracking-[0.18em] text-white/40">Template</p>
                    <div className="grid grid-cols-2 gap-1 rounded-md border border-white/10 p-1">{SHARE_TEMPLATES.map((x) => <button key={x.id} type="button" aria-pressed={template === x.id} onClick={() => setTemplate(x.id)} className={`text-left ${opt(template === x.id)}`}>{x.label}</button>)}</div>
                </div>
                <div>
                    <p className="mb-2 text-[10.5px] uppercase tracking-[0.18em] text-white/40">Format</p>
                    <div className="flex gap-1 rounded-md border border-white/10 p-1">{([["story", "9:16"], ["post", "4:5"], ["square", "1:1"]] as [ShareFormat, string][]).map(([f, l]) => <button key={f} type="button" aria-pressed={format === f} onClick={() => setFormat(f)} className={`flex-1 ${opt(format === f)}`}>{l}</button>)}</div>
                </div>
                <p className="border-t border-white/[0.07] pt-4 text-[12px] leading-relaxed text-white/45">{tr("In your Journal, each card exports as an image or a video, from your own trades. Sample cards here cannot be downloaded.")}</p>
            </div>
        </div>
    );
};

// ---------- Comparison ----------

// Checked on the providers' own pricing pages on 14 November 2026. List prices, billed monthly.
const RIVALS: { name: string; url: string; free: string; plans: string; restricted: string[] }[] = [
    { name: "TradeZella", url: "https://www.tradezella.com/pricing", free: "No free plan listed", plans: "Essential $35 · Pro $59 · Ultra $99", restricted: ["1 trading account on Essential", "Trade replay not on Essential", "10 strategies on Essential"] },
    { name: "Tradervue", url: "https://www.tradervue.com/site/pricing/", free: "Mentioned, not described", plans: "Silver $29.95 · Gold $49.95", restricted: ["Exit analysis on Gold only", "Max potential P&L on Gold only", "Commissions and fees on Gold only"] },
    { name: "TradesViz", url: "https://www.tradesviz.com/pricing/", free: "Basic: stocks only, 1 account", plans: "Pro $19.99 · Platinum $29.99", restricted: ["All asset types from Pro", "Full simulator on Platinum only", "Exit analysis on Platinum only"] },
    { name: "Edgewonk", url: "https://edgewonk.com/pricing", free: "No free plan · 14-day refund", plans: "One plan, $35 a month", restricted: ["None: one plan with every feature"] },
];

export const Compare = ({ journal, full }: { journal: number; full: number }) => {
    const tr = useTr();
    const cols = [
        { name: "AltureLock", ours: true, plans: `Free $0 · Journal $${journal} · AltureLock $${full}`, free: "Yes: the Journal, trades by hand", tiers: ["Read-only exchange sync and trade review from Journal", "Unlimited exchange connections on AltureLock"], url: "" },
        ...RIVALS.map((r) => ({ name: r.name, ours: false, plans: r.plans, free: r.free, tiers: r.restricted, url: r.url })),
    ];
    return (
        <div>
            <div className="space-y-px overflow-hidden rounded-[12px] border border-white/[0.08] bg-white/[0.08] md:hidden">
                {cols.map((c) => (
                    <div key={c.name} className={c.ours ? "bg-[#06191c] p-4" : "bg-black p-4"}>
                        <p className={`text-[11px] uppercase tracking-[0.2em] ${c.ours ? "text-[#4DD0E1]" : "text-white/50"}`}>{c.name}</p>
                        <p className="mt-2 text-[14px] text-white">{tr(c.plans)}</p>
                        <p className="mt-1 text-[12px] text-white/45">{tr("Free plan")}: {tr(c.free)}</p>
                        <ul className="mt-2 space-y-1 text-[12px] text-white/60">{c.tiers.map((x) => <li key={x}>{tr(x)}</li>)}</ul>
                        {c.url && <a href={c.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-[11.5px] text-white/40 underline-offset-2 hover:underline">{tr("Pricing page ↗")}</a>}
                    </div>
                ))}
            </div>
            <div className="hidden md:block">
                <table className="w-full min-w-[760px] border-collapse text-left text-[13px]">
                    <thead>
                        <tr>
                            <th className="w-[150px] pb-4" />
                            {cols.map((c) => <th key={c.name} className={`px-4 pb-4 text-[11px] font-normal uppercase tracking-[0.2em] ${c.ours ? "text-[#4DD0E1]" : "text-white/50"}`}>{c.name}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {([["Plans, per month", "plans"], ["Free plan", "free"], ["Held for higher plans", "tiers"], ["Source", "url"]] as [string, "plans" | "free" | "tiers" | "url"][]).map(([label, k]) => (
                            <tr key={k} className="border-t border-white/[0.08] align-top">
                                <th className="py-4 pr-4 text-[11px] font-normal uppercase tracking-[0.14em] text-white/35">{tr(label)}</th>
                                {cols.map((c) => (
                                    <td key={c.name} className={`px-4 py-4 ${c.ours ? "bg-[#4DD0E1]/[0.05] text-white" : "text-white/65"}`}>
                                        {k === "tiers" ? <ul className="space-y-1.5">{c.tiers.map((x) => <li key={x}>{tr(x)}</li>)}</ul> : k === "url" ? (c.url ? <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-white/40 underline-offset-2 hover:text-white hover:underline">{tr("Pricing page ↗")}</a> : <span className="text-white/40">{tr("This site")}</span>) : tr(c[k])}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="mt-4 text-[11.5px] text-white/35">{tr("From each provider's pricing page, list prices billed monthly, checked on 14 November 2026. Promotions excluded. Prices can change.")}</p>
        </div>
    );
};
