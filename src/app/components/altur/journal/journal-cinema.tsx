"use client";

// The cinematic parts of the public Journal page: the Alture Score,
// the Share Studio stage and the comparison. Everything is drawn from the labelled
// sample trades.

import { useEffect, useMemo, useRef, useState } from "react";
import { useTr } from "@/app/i18n/page-copy";
import { useLanguage } from "@/app/i18n/language-context";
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

// The score's own lines, in French.
const detailFr = (d: string) =>
    d
        .replace(/^(\d+%) of trades won$/, "$1 de trades gagnants")
        .replace(/^([\d.]+) earned per 1 lost$/, "$1 gagné pour 1 perdu")
        .replace("No losing trade", "Aucun trade perdant")
        .replace(/^A win is ([\d.]+)× a loss$/, "Un gain vaut $1 fois une perte")
        .replace(/^(\d+) of (\d+) days green$/, "$1 jours gagnants sur $2")
        .replace("Net result below zero", "Résultat sous zéro")
        .replace(/^Deepest fall /, "Plus forte baisse : ");
const ADVICE_FR: Record<string, string> = {
    "Win rate": "Comparez vos stratégies et gardez celles qui gagnent le plus souvent.",
    "Profit factor": "Vos pertes reprennent trop : regardez où vous placez vos stops.",
    "Win / loss size": "Laissez vos gains aller jusqu'à l'objectif, ou coupez vos pertes plus tôt.",
    Consistency: "Une perte maximale par jour évite qu'une mauvaise journée s'étende.",
    "Drawdown control": "Réduisez votre taille après deux pertes de suite.",
};

export const ScoreReveal = () => {
    const tr = useTr();
    const { language } = useLanguage();
    const say = (d: string) => (language === "fr" ? detailFr(d) : d);
    const data = useSample();
    const score = useMemo(() => (data ? scoreOf(data.trades, {}) : null), [data]);
    const [ref, seen] = useInView<HTMLDivElement>(0.35);
    // The five measured factors; Discipline needs the trader's own ratings.
    const parts = score ? score.parts.filter((p) => p.label !== "Discipline") : [];
    const total = parts.length ? Math.round(parts.reduce((s, p) => s + p.value, 0) / parts.length) : 0;
    const shown = useCount(total, seen && !!score, 1800);
    const best = [...parts].sort((a, b) => b.value - a.value)[0];
    const worst = [...parts].sort((a, b) => a.value - b.value)[0];
    return (
        <div ref={ref} className="grid gap-x-16 gap-y-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
                <p className="font-logo text-[128px] font-extralight leading-[0.9] tracking-[-0.03em] tabular-nums text-white md:text-[190px]">{Math.round(shown)}</p>
                {worst && <p className="mt-6 max-w-sm text-[16px] leading-relaxed text-white/65">{language === "fr" ? `${say(worst.detail)}. ${ADVICE_FR[worst.label] ?? ""}` : IMPROVE[worst.label]?.(worst.detail) ?? worst.detail}</p>}
            </div>
            <div className="lg:col-span-7">
                <ul className="space-y-6">
                    {parts.map((p) => (
                        <li key={p.label} className="flex items-baseline justify-between gap-6">
                            <span>
                                <span className="block font-logo text-[22px] font-light text-white md:text-[26px]">{tr(p.label)}</span>
                                <span className="mt-0.5 block text-[14px] text-white/50">{say(p.detail)}</span>
                            </span>
                            <span className="font-logo text-[28px] font-light tabular-nums md:text-[34px]" style={{ color: p === best ? UP : p === worst ? DN : "#fff" }}>{Math.round(p.value)}</span>
                        </li>
                    ))}
                </ul>
                <p className="mt-8 text-[12px] text-white/40">{tr("Computed by the Journal from the sample trades above.")}</p>
            </div>
        </div>
    );
};

// ---------- Share Studio stage ----------

export const ShareStage = () => {
    const tr = useTr();
    const m = useMonth("all");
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
        <div ref={wrap} className="glow-panel glow-soft grid overflow-hidden md:grid-cols-[minmax(0,1fr)_300px]">
            <div className="flex items-center justify-center bg-[radial-gradient(70%_60%_at_50%_40%,#10141a,#050506)] p-5 md:p-8">
                <canvas ref={ref} onContextMenu={(e) => e.preventDefault()} className="max-w-full rounded-[10px] shadow-[0_30px_80px_rgba(0,0,0,0.7)]" style={{ aspectRatio: `${width} / ${height}`, height: H, maxHeight: "68vh", width: "auto" }} />
            </div>
            <div className="space-y-5 border-t border-white/[0.07] p-5 md:border-l md:border-t-0">
                <div>
                    <p className="mb-2 text-[13px] text-white/50">Period</p>
                    <div className="flex gap-1 rounded-md border border-white/10 p-1">{(["day", "week", "month"] as SharePeriod[]).map((p) => <button key={p} type="button" aria-pressed={period === p} onClick={() => setPeriod(p)} className={`flex-1 capitalize ${opt(period === p)}`}>{p}</button>)}</div>
                </div>
                {SHARE_TEMPLATES.length > 1 && (
                <div>
                    <p className="mb-2 text-[13px] text-white/50">Template</p>
                    <div className="grid grid-cols-2 gap-1 rounded-md border border-white/10 p-1">{SHARE_TEMPLATES.map((x) => <button key={x.id} type="button" aria-pressed={template === x.id} onClick={() => setTemplate(x.id)} className={`text-left ${opt(template === x.id)}`}>{x.label}</button>)}</div>
                </div>
                )}
                <div>
                    <p className="mb-2 text-[13px] text-white/50">Format</p>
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
    const rows = [{ name: "Alture Journal", plans: `Free $0 · Journal $${journal} · AltureLock $${full}`, url: "" }, ...RIVALS];
    return (
        <div>
            <ul className="space-y-6">
                {rows.map((r) => (
                    <li key={r.name} className="flex flex-col gap-x-8 gap-y-1 md:flex-row md:items-baseline md:justify-between">
                        <span className={`font-logo text-[24px] md:text-[28px] ${r.url ? "font-extralight text-white/60" : "font-normal text-white"}`}>{r.name}</span>
                        <span className={`text-[16px] tabular-nums ${r.url ? "text-white/60" : "text-white"}`}>{r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer" className="hover:text-white">{tr(r.plans)}</a> : tr(r.plans)}</span>
                    </li>
                ))}
            </ul>
            <p className="mt-8 text-[12px] text-white/35">{tr("From each provider's pricing page, list prices billed monthly, checked on 14 November 2026. Promotions excluded. Prices can change.")}</p>
        </div>
    );
};
