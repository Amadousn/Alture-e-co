"use client";

// The cinematic parts of the public Journal page: the opening reveal, the Alture Score,
// the Share Studio stage and the comparison. Everything is drawn from the labelled
// sample trades and, for the opening, the real candles of the sample trade's market.

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ClosedTrade } from "@/utils/bybit";
import { scoreOf } from "@/utils/journal-insights";
import { useSample } from "./journal-demo";
import { useMonth, DemoLabel } from "./journal-preview";
import { IMPROVE } from "./journal-studio";
import { drawShareCard, SHARE_FORMATS, ShareCardData, ShareFormat, SharePeriod, SHARE_TEMPLATES, ShareTemplate } from "./share-card";
import { shareCardFor } from "./share-month";

const UP = "#4DD0E1";
const DN = "#E955A8";
const SIGNUP = "/alturelock/login?mode=signup";
type Candle = { t: number; o: number; h: number; l: number; c: number };

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const usd = (v: number, d = 2) => `${v < 0 ? "−" : "+"}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })}`;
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

// ---------- The opening ----------

const END = 7.4;

function useCandles(trade: ClosedTrade | null) {
    const [candles, setCandles] = useState<Candle[] | null>(null);
    useEffect(() => {
        if (!trade || !/^[A-Z0-9]{2,20}USDT$/.test(trade.instrument)) return;
        const from = trade.openedAt ?? trade.closedAt - 3 * 3600e3;
        const held = Math.max(trade.closedAt - from, 60e3);
        const size = [1, 3, 5, 15, 30, 60].find((m) => (held * 1.8) / (m * 60e3) <= 90) ?? 60;
        const start = from - held * 0.5;
        const end = Math.min(trade.closedAt + held * 0.3, Date.now());
        let cancelled = false;
        fetch(`/api/market/klines?symbol=${trade.instrument}&interval=${size}&start=${Math.floor(start)}&end=${Math.floor(end)}`)
            .then((r) => (r.ok ? r.json() : Promise.reject()))
            .then((j) => !cancelled && setCandles(j.candles))
            .catch(() => !cancelled && setCandles([]));
        return () => {
            cancelled = true;
        };
    }, [trade]);
    return candles;
}

const THUMBS = [
    { label: "Calendar", href: "#accounts", src: "/images/journal/thumb-calendar.jpg", alt: "The P&L calendar with weekly totals, on demo data" },
    { label: "Alture Score", href: "#accounts", src: "/images/journal/thumb-score.jpg", alt: "The Alture Score and the factors behind it, on sample data" },
    { label: "Analytics", href: "#accounts", src: "/images/journal/thumb-analytics.jpg", alt: "Equity curve and results by strategy, on sample data" },
]

export const JournalReveal = () => {
    const m = useMonth();
    const reduced = useReducedMotion();
    const [phone, setPhone] = useState(false);
    useEffect(() => setPhone(window.innerWidth < 768), []);
    const trade = useMemo(() => (m ? m.trades.find((t) => t.id === m.openTrades[m.openTrades.length - 1]) ?? null : null), [m]);
    const candles = useCandles(trade);
    const canvas = useRef<HTMLCanvasElement>(null);
    const [t, setT] = useState(0);
    const [stage, inView] = useInView<HTMLDivElement>(0.2);
    const ready = !!m && candles !== null && inView;

    // The clock of the sequence. Reduced motion, or Skip, jumps to the last frame.
    useEffect(() => {
        if (!ready) return;
        if (reduced) return setT(END);
        let raf = 0;
        const start = performance.now();
        const tick = (now: number) => {
            const s = (now - start) / 1000;
            setT((prev) => (prev >= END ? END : Math.min(END, s)));
            if (s < END) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [ready, reduced]);

    // The chart, drawn for the current moment of the sequence.
    useEffect(() => {
        const el = canvas.current;
        if (!el || !trade) return;
        const box = el.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (el.width !== Math.round(box.width * dpr)) { el.width = Math.round(box.width * dpr); el.height = Math.round(box.height * dpr); }
        const ctx = el.getContext("2d");
        if (!ctx) return;
        const W = box.width;
        const H = box.height;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        const list = candles ?? [];
        // Market data stream: the real closes, drifting up and fading out.
        const tape = clamp(1 - (t - 1.6) / 0.8) * clamp(t / 0.4);
        if (tape > 0 && list.length) {
            ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
            for (let col = 0; col < 14; col++) {
                for (let row = 0; row < 12; row++) {
                    const c = list[(col * 7 + row * 3) % list.length];
                    const y = ((row * 34 - t * 40 + col * 13) % (H + 40) + H + 40) % (H + 40) - 20;
                    ctx.fillStyle = `rgba(${c.c >= c.o ? "77,208,225" : "233,85,168"},${0.22 * tape})`;
                    ctx.fillText(c.c.toFixed(c.c >= 100 ? 1 : 4), 10 + col * (W / 14), y);
                }
            }
        }
        if (!list.length) return;
        const PAD_R = 64;
        const levels = [trade.entryPrice, trade.exitPrice, trade.stopLoss, trade.takeProfit].filter((x): x is number => typeof x === "number");
        const lo = Math.min(...list.map((c) => c.l), ...levels);
        const hi = Math.max(...list.map((c) => c.h), ...levels);
        const top = W < 500 ? 76 : 104;
        const y = (p: number) => top + (1 - (p - lo) / (hi - lo || 1)) * (H - top - 22);
        const step = (W - PAD_R) / list.length;
        const x = (i: number) => i * step + step / 2;
        const at = (time: number) => Math.max(0, list.findIndex((c) => c.t >= time));
        // Grid.
        ctx.strokeStyle = "rgba(255,255,255,0.05)";
        ctx.lineWidth = 1;
        for (let g = 1; g < 5; g++) { ctx.beginPath(); ctx.moveTo(0, (H / 5) * g); ctx.lineTo(W - PAD_R, (H / 5) * g); ctx.stroke(); }
        // The trade's levels, once the candles have formed.
        const lv = clamp((t - 3.1) / 0.6);
        const i0 = at(trade.openedAt ?? trade.closedAt);
        const i1 = at(trade.closedAt) || list.length - 1;
        if (lv > 0) {
            const zone = (a: number, b: number, rgb: string) => {
                ctx.fillStyle = `rgba(${rgb},${0.14 * lv})`;
                ctx.fillRect(x(i0), Math.min(y(a), y(b)), (x(i1) - x(i0)) * lv, Math.abs(y(a) - y(b)));
            };
            if (trade.stopLoss) zone(trade.entryPrice, trade.stopLoss, "233,85,168");
            if (trade.takeProfit) zone(trade.entryPrice, trade.takeProfit, "77,208,225");
            if (!trade.stopLoss && !trade.takeProfit) zone(trade.entryPrice, trade.exitPrice, trade.profitLoss >= 0 ? "77,208,225" : "233,85,168");
            const line = (p: number, label: string, color: string, dash: number[]) => {
                ctx.globalAlpha = lv;
                ctx.setLineDash(dash);
                ctx.strokeStyle = color;
                ctx.beginPath(); ctx.moveTo(x(i0), y(p)); ctx.lineTo(W - PAD_R, y(p)); ctx.stroke();
                ctx.setLineDash([]);
                ctx.fillStyle = color;
                ctx.font = "600 9.5px ui-sans-serif, system-ui";
                ctx.fillText(label, W - PAD_R + 6, y(p) + 3);
                ctx.globalAlpha = 1;
            };
            if (trade.stopLoss) line(trade.stopLoss, "STOP", DN, [3, 3]);
            if (trade.takeProfit) line(trade.takeProfit, "TARGET", UP, [3, 3]);
            line(trade.entryPrice, "ENTRY", "#ffffff", [5, 4]);
        }
        // Candles forming, left to right.
        const shown = Math.floor(list.length * ease((t - 0.7) / 2.4));
        for (let i = 0; i < shown; i++) {
            const c = list[i];
            const color = c.c >= c.o ? UP : DN;
            const fade = clamp((shown - i) / 4);
            ctx.globalAlpha = fade;
            ctx.strokeStyle = color;
            ctx.fillStyle = color;
            ctx.beginPath(); ctx.moveTo(x(i), y(c.h)); ctx.lineTo(x(i), y(c.l)); ctx.stroke();
            const top = y(Math.max(c.o, c.c));
            ctx.fillRect(x(i) - step * 0.32, top, step * 0.64, Math.max(1, y(Math.min(c.o, c.c)) - top));
        }
        ctx.globalAlpha = 1;
        // Entry and exit marks.
        const mk = clamp((t - 3.5) / 0.4);
        if (mk > 0) {
            for (const [i, p, label] of [[i0, trade.entryPrice, "IN"], [i1, trade.exitPrice, "OUT"]] as [number, number, string][]) {
                ctx.globalAlpha = mk;
                ctx.fillStyle = "#fff";
                ctx.beginPath(); ctx.arc(x(i), y(p), 4, 0, Math.PI * 2); ctx.fill();
                ctx.font = "600 9.5px ui-sans-serif, system-ui";
                ctx.fillText(label, x(i) + 7, y(p) - 7);
            }
            ctx.globalAlpha = 1;
        }
    }, [t, candles, trade]);

    const pnl = trade ? trade.profitLoss * ease((t - 3.7) / 1.4) : 0;
    const pull = ease((t - 5.7) / 1.3);
    const chrome = clamp((t - 6.1) / 0.8);
    const first = m ? new Date(Date.UTC(m.year, m.month, 1)).getUTCDay() : 0;
    const days = m ? new Date(Date.UTC(m.year, m.month + 1, 0)).getUTCDate() : 30;

    return (
        <section className="relative overflow-hidden bg-black !pt-24 md:!pt-28 !pb-16">
            {/* Atmosphere: one cold light from above, nothing floating */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[70%] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(77,208,225,0.10),transparent_70%)]" />
            <div className="container relative mx-auto max-w-7xl px-4 md:px-6">
                <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
                <div className="lg:col-span-5">
                    <p className="text-[11px] uppercase tracking-[0.32em] text-white/45" style={{ opacity: clamp(t / 0.6) || (reduced ? 1 : 0) }}>AltureLock · Trading Journal</p>
                    <h1 className="mt-6 font-logo !text-[44px] !font-extralight !leading-[1.04] !tracking-[-0.02em] text-white sm:!text-[56px] lg:!text-[62px]">
                        Your trades. <span className="text-[#4DD0E1]">Decoded.</span>
                    </h1>
                    <p className="mt-6 max-w-md text-[15px] leading-relaxed text-white/60">Every decision leaves a trace. Turn your trading history into a clearer understanding of your performance.</p>
                    <div className="mt-8 flex flex-wrap items-center gap-6">
                        <Link href={SIGNUP} className="rounded-sm bg-white px-6 py-3.5 text-sm font-medium text-black transition hover:bg-white/85">Create your free account →</Link>
                        <a href="#accounts" className="border-b border-white/40 pb-0.5 text-sm font-medium text-white transition hover:border-white">Explore the Journal ↓</a>
                    </div>
                </div>
                <div className="min-w-0 lg:col-span-7">
                {/* The reveal: one trade, then its month, then the journal around them */}
                <div ref={stage} className="relative overflow-hidden rounded-[14px]" aria-label="A sample trade in the AltureLock Journal, shown as it forms" role="img">
                    <div
                        className="relative overflow-hidden rounded-[14px]"
                        style={{
                            transform: phone ? undefined : `scale(${1 + 0.32 * (1 - pull)})`,
                            transformOrigin: "78% 40%",
                            border: `1px solid rgba(255,255,255,${0.1 * chrome})`,
                            background: `rgba(7,7,10,${0.4 + 0.6 * chrome})`,
                            boxShadow: chrome ? `0 60px 140px rgba(0,0,0,${0.7 * chrome})` : undefined,
                        }}
                    >
                        <div className="flex items-center justify-between border-b px-5 py-3" style={{ borderColor: `rgba(255,255,255,${0.07 * chrome})`, opacity: chrome }}>
                            <div className="flex items-center gap-3"><span className="whitespace-nowrap text-[12.5px] text-white/50">Bybit · Main<span className="hidden sm:inline"> · {m?.label}</span></span><DemoLabel /></div>
                            <span className="hidden text-[12.5px] text-white/40 sm:inline">Journal</span>
                        </div>
                        <div className="grid md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.6fr)]">
                            <div className="order-2 p-4 md:order-1 md:p-6" style={{ opacity: clamp((t - 4.4) / 0.4) }}>
                                <div className="grid grid-cols-7 gap-1">
                                    {Array.from({ length: first }, (_, i) => <span key={`e${i}`} />)}
                                    {Array.from({ length: days }, (_, i) => {
                                        const d = i + 1;
                                        const list = m?.byDay.get(d);
                                        const v = list?.reduce((s, x) => s + x.profitLoss, 0) ?? 0;
                                        const on = clamp((t - 4.5 - i * 0.035) / 0.35);
                                        return (
                                            <span key={d} className="flex aspect-square items-end rounded-[4px] p-1 text-[9px] text-white/40" style={{ opacity: 0.25 + 0.75 * on, transform: `translateY(${(1 - on) * 6}px)`, background: list ? `rgba(${v >= 0 ? "77,208,225" : "233,85,168"},${0.08 + 0.32 * on})` : "rgba(255,255,255,0.03)" }}>{d}</span>
                                        );
                                    })}
                                </div>
                                <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-white/35">{m?.label} · {m?.trades.length} trades</p>
                            </div>
                            <div className="relative order-1 md:order-2">
                                <canvas ref={canvas} className="block h-[300px] w-full md:h-[360px]" />
                                {trade && (
                                    <div className="absolute left-4 top-4 md:left-6 md:top-5" style={{ opacity: clamp((t - 3.6) / 0.4) }}>
                                        <p className="text-[11px] uppercase tracking-[0.2em] text-white/45">{asset(trade.instrument)} · {trade.direction} · {trade.setup}</p>
                                        <p className="font-logo text-[34px] font-extralight leading-tight tabular-nums md:text-[52px]" style={{ color: trade.profitLoss >= 0 ? UP : DN }}>{usd(pnl)}</p>
                                    </div>
                                )}
                                {candles && !candles.length && <p className="absolute inset-0 grid place-items-center text-[12px] text-white/35">Market candles unavailable right now.</p>}
                            </div>
                        </div>
                    </div>
                    {t < END && ready && (
                        <button type="button" onClick={() => setT(END)} className="absolute bottom-3 right-4 text-[11px] uppercase tracking-[0.2em] text-white/40 hover:text-white">Skip ›</button>
                    )}
                </div>
                <div className="mt-3 grid grid-cols-3 gap-3">
                    {THUMBS.map((x) => (
                        <a key={x.label} href={x.href} className="group block">
                            <div className="aspect-[16/10] overflow-hidden rounded-[8px] border border-white/12 bg-[#08080a] shadow-[0_30px_90px_rgba(0,0,0,.8)] transition group-hover:border-white/25">
                                <img src={x.src} alt={x.alt} className="block h-full w-full object-cover object-left-top" />
                            </div>
                            <span className="mt-2 block text-[10.5px] uppercase tracking-[0.14em] text-white/45 transition group-hover:text-white">{x.label}</span>
                        </a>
                    ))}
                </div>
                <p className="mt-3 text-xs text-white/35">Demonstration data on real market candles. Not a real account.</p>
                </div>
                </div>
            </div>
        </section>
    );
};

// ---------- Alture Score ----------

export const ScoreReveal = () => {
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
                    <p className="mt-3 text-[11.5px] text-white/35">Computed by the Journal from the sample trades of Bybit · Main.</p>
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
        <div ref={wrap} className="grid overflow-hidden rounded-[14px] border border-white/10 bg-[#050507] md:grid-cols-[minmax(0,1fr)_300px]">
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
                <p className="border-t border-white/[0.07] pt-4 text-[12px] leading-relaxed text-white/45">In your Journal, each card exports as an image or a video, from your own trades. Sample cards here cannot be downloaded.</p>
            </div>
        </div>
    );
};

// ---------- Comparison ----------

// Checked on the providers' own pricing pages on 14 November 2026. List prices, billed monthly.
const CHECKED = "14 November 2026";
const RIVALS: { name: string; url: string; free: string; plans: string; restricted: string[] }[] = [
    { name: "TradeZella", url: "https://www.tradezella.com/pricing", free: "No free plan listed", plans: "Essential $35 · Pro $59 · Ultra $99", restricted: ["1 trading account on Essential", "Trade replay not on Essential", "10 strategies on Essential"] },
    { name: "Tradervue", url: "https://www.tradervue.com/site/pricing/", free: "Mentioned, not described", plans: "Silver $29.95 · Gold $49.95", restricted: ["Exit analysis on Gold only", "Max potential P&L on Gold only", "Commissions and fees on Gold only"] },
    { name: "TradesViz", url: "https://www.tradesviz.com/pricing/", free: "Basic: stocks only, 1 account", plans: "Pro $19.99 · Platinum $29.99", restricted: ["All asset types from Pro", "Full simulator on Platinum only", "Exit analysis on Platinum only"] },
    { name: "Edgewonk", url: "https://edgewonk.com/pricing", free: "No free plan · 14-day refund", plans: "One plan, $35 a month", restricted: ["None: one plan with every feature"] },
];

export const Compare = ({ journal, full }: { journal: number; full: number }) => {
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
                        <p className="mt-2 text-[14px] text-white">{c.plans}</p>
                        <p className="mt-1 text-[12px] text-white/45">Free plan: {c.free}</p>
                        <ul className="mt-2 space-y-1 text-[12px] text-white/60">{c.tiers.map((x) => <li key={x}>{x}</li>)}</ul>
                        {c.url && <a href={c.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-[11.5px] text-white/40 underline-offset-2 hover:underline">Pricing page ↗</a>}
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
                                <th className="py-4 pr-4 text-[11px] font-normal uppercase tracking-[0.14em] text-white/35">{label}</th>
                                {cols.map((c) => (
                                    <td key={c.name} className={`px-4 py-4 ${c.ours ? "bg-[#4DD0E1]/[0.05] text-white" : "text-white/65"}`}>
                                        {k === "tiers" ? <ul className="space-y-1.5">{c.tiers.map((x) => <li key={x}>{x}</li>)}</ul> : k === "url" ? (c.url ? <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-white/40 underline-offset-2 hover:text-white hover:underline">Pricing page ↗</a> : <span className="text-white/40">This site</span>) : c[k]}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="mt-4 text-[11.5px] text-white/35">From each provider&apos;s pricing page, list prices billed monthly, checked on {CHECKED}. Promotions excluded. Prices can change.</p>
        </div>
    );
};
