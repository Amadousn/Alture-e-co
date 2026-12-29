"use client";

import FileImport from "./file-import";
import { insightsOf, Insight, MIN_SCORE_TRADES, Score, scoreOf } from "@/utils/journal-insights";
import { Fragment, useEffect, useId, useMemo, useRef, useState } from "react";
import { WeekBrace, WeekTotal } from "./week-brace";
import TradeDesk from "./trade-desk";
import { DayCurve, PlanTrack } from "./day-visuals";
import type { ClosedTrade, OpenPosition } from "@/utils/bybit";
import { computeJournalStats } from "@/utils/journal-stats";
import JournalFrench from "@/app/i18n/journal-french";
import { useTradeReviews, TradeReviews, usePrivacy } from "@/utils/workspace-store";
import { THEMES, Module } from "@/app/components/altur/workspace/os/design";
import PrivacyToggle from "@/app/components/altur/workspace/os/privacy-toggle";
import { useTheme } from "@/utils/use-theme";
import TradeRecap from "./trade-recap";
import TradeDetails, { TradeDetail } from "./trade-details";
import ShareMonth from "./share-month";
import Strategies from "./strategies";
import TradeForm from "./trade-form";
import { useRecordedTrades } from "@/utils/workspace-store";

// The trading journal. One period drives everything on the page: the overview,
// the curve, the months, the calendar, the history and the analysis. Days are
// counted in UTC, as the exchange counts them. Every figure is computed here
// from the trades given, so all of them agree.

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY = 86400000;
export const SESSIONS = [
    { name: "Asia", from: 0, to: 7 },
    { name: "London", from: 7, to: 13 },
    { name: "New York", from: 13, to: 21 },
    { name: "After hours", from: 21, to: 24 },
];


// When the trader hides amounts (on a shared screen, a stream, a screenshot), dollar
// figures become dots; percentages, counts and the shape of the charts stay.
let HIDDEN = false;
const MASK = "$ ••••";
const money = (value: number, digits = 2) => HIDDEN ? `${value < 0 ? "−" : "+"}${MASK}` : `${value < 0 ? "−" : "+"}$${Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
const plain = (value: number) => HIDDEN ? MASK : `$${Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const axisMoney = (value: number) => {
    if (HIDDEN) return value === 0 ? "$0" : "••";
    const a = Math.abs(value);
    return `${value < 0 ? "−" : ""}$${a >= 1000 ? `${(a / 1000).toFixed(a >= 10000 ? 0 : 1)}K` : a.toFixed(0)}`;
};
const tone = (value: number) => (value > 0 ? "text-[var(--j-up)]" : value < 0 ? "text-[var(--j-dn)]" : "text-[var(--j-mu)]");
// In the calendar a gain is plain ink and only a loss takes a colour, so the eye
// goes to the days that need a look. Figures are set in the typeface of the logo.
const calTone = (value: number) => (value < 0 ? "text-[var(--j-dn)]" : "text-[var(--j-ink)]");
const FIGURE = { fontFamily: "var(--font-logo), var(--font-sans), sans-serif", fontVariantNumeric: "normal", fontFeatureSettings: "normal" } as const;
const asset = (symbol: string) => symbol.replace(/USDT$/, "");
const price = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: value >= 100 ? 2 : 4 });
const dayKey = (at: number) => new Date(at).toISOString().slice(0, 10);
const startOfDay = (key: string) => Date.parse(`${key}T00:00:00Z`);
const longDay = (key: string) => new Date(startOfDay(key)).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const shortDay = (at: number) => new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const held = (trade: ClosedTrade) => {
    if (trade.openedAt === undefined) return null;
    const minutes = Math.round((trade.closedAt - trade.openedAt) / 60000);
    return minutes >= 1440 ? `${(minutes / 1440).toFixed(1)} days` : minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes} min`;
};
// What each figure means, shown when the pointer rests on its name.
const DEFINE: Record<string, string> = {
    "Win rate": "Share of closed trades with a positive net result.",
    "Profit factor": "Gross profit divided by gross loss.",
    "Average trade": "Net result divided by the number of trades.",
    "Day win rate": "Share of trading days that closed with a net gain.",
    "Average RR": "Reward to risk: the average winning trade against the average losing trade. 1 : 2 means winners earn twice what losers cost. Planned: the take profit against the stop loss, on trades where both were set.",
    Trades: "Closed trades in the period.",
    "Max drawdown": "The largest fall of the equity curve from a previous high.",
};
// Streaks and the shape of wins and losses, in trade order. R is used where the
// trade carries it (backtests); real exchange trades have no recorded stop.
const edgeOf = (list: ClosedTrade[]) => {
    const wins = list.filter((t) => t.profitLoss > 0);
    const losses = list.filter((t) => t.profitLoss < 0);
    const avgWin = wins.length ? wins.reduce((s, t) => s + t.profitLoss, 0) / wins.length : null;
    const avgLoss = losses.length ? -losses.reduce((s, t) => s + t.profitLoss, 0) / losses.length : null;
    let run = 0;
    let bestWin = 0;
    let bestLoss = 0;
    for (const t of list) {
        if (t.profitLoss === 0) continue;
        run = t.profitLoss > 0 ? (run > 0 ? run + 1 : 1) : run < 0 ? run - 1 : -1;
        bestWin = Math.max(bestWin, run);
        bestLoss = Math.max(bestLoss, -run);
    }
    const rs = list.map((t) => (t as ClosedTrade & { r?: number }).r).filter((r): r is number => typeof r === "number");
    return { avgWin, avgLoss, payoff: avgWin !== null && avgLoss ? avgWin / avgLoss : null, bestWin, bestLoss, current: run, expectancyR: rs.length === list.length && rs.length ? rs.reduce((s, r) => s + r, 0) / rs.length : null };
};
export type Group = { label: string; count: number; wins: number; total: number };
export const group = (label: string, list: ClosedTrade[]): Group => ({ label, count: list.length, wins: list.filter((t) => t.profitLoss > 0).length, total: list.reduce((s, t) => s + t.profitLoss, 0) });

function useWidth<T extends HTMLElement>() {
    const ref = useRef<T>(null);
    const [width, setWidth] = useState(0);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        observer.observe(el);
        return () => observer.disconnect();
    }, []);
    return { ref, width };
}


// ---------- the performance chart ----------

export type Mode = "equity" | "drawdown" | "daily" | "cumulative" | "outcomes";
// A smooth line through the points that never overshoots them (monotone cubic),
// so a curve never shows a value the data does not have.
const smoothPath = (pts: [number, number][]) => {
    const n = pts.length;
    if (n < 2) return n ? `M${pts[0][0]},${pts[0][1]}` : "";
    const dx = pts.slice(1).map((p, i) => p[0] - pts[i][0]);
    const sl = pts.slice(1).map((p, i) => (dx[i] ? (p[1] - pts[i][1]) / dx[i] : 0));
    const m = pts.map((_, i) => (i === 0 ? sl[0] : i === n - 1 ? sl[n - 2] : sl[i - 1] * sl[i] <= 0 ? 0 : (sl[i - 1] + sl[i]) / 2));
    for (let i = 0; i < n - 1; i++) {
        if (!sl[i]) {
            m[i] = 0;
            m[i + 1] = 0;
            continue;
        }
        const a = m[i] / sl[i];
        const b = m[i + 1] / sl[i];
        const h = a * a + b * b;
        if (h > 9) {
            const t = 3 / Math.sqrt(h);
            m[i] = t * a * sl[i];
            m[i + 1] = t * b * sl[i];
        }
    }
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) {
        const h = dx[i] / 3;
        d += ` C${(pts[i][0] + h).toFixed(1)},${(pts[i][1] + m[i] * h).toFixed(1)} ${(pts[i + 1][0] - h).toFixed(1)},${(pts[i + 1][1] - m[i + 1] * h).toFixed(1)} ${pts[i + 1][0].toFixed(1)},${pts[i + 1][1].toFixed(1)}`;
    }
    return d;
};

export const Chart = ({ trades, mode, fill = true, height = 240 }: { trades: ClosedTrade[]; mode: Mode; fill?: boolean; height?: number }) => {
    // The chart also stands alone on Home, so it reads the Hide amounts choice itself.
    const [hidden] = usePrivacy();
    HIDDEN = hidden;
    const { ref, width } = useWidth<HTMLDivElement>();
    const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
    const [hover, setHover] = useState<number | null>(null);
    const [drawn, setDrawn] = useState(false);
    useEffect(() => {
        setDrawn(false);
        const t = setTimeout(() => setDrawn(true), 40);
        return () => clearTimeout(t);
    }, [mode, trades.length]);
    const plotW = Math.max(0, width - 60);
    const plotH = height - 28;
    // Per trade for equity, drawdown and outcomes; per UTC day for daily and cumulative P&L.
    const byDayMode = mode === "daily" || mode === "cumulative";
    const points = useMemo(() => {
        const items: { id: string; at: number; pnl: number; count: number; trade: ClosedTrade | null }[] = [];
        if (byDayMode) {
            for (const t of trades) {
                const k = dayKey(t.closedAt);
                const last = items[items.length - 1];
                if (last && last.id === k) {
                    last.pnl += t.profitLoss;
                    last.count += 1;
                } else items.push({ id: k, at: startOfDay(k), pnl: t.profitLoss, count: 1, trade: null });
            }
        } else for (const t of trades) items.push({ id: t.id, at: t.closedAt, pnl: t.profitLoss, count: 1, trade: t });
        let total = 0;
        let peak = 0;
        return items.map((item) => {
            total += item.pnl;
            peak = Math.max(peak, total);
            return { ...item, equity: total, drawdown: total - peak };
        });
    }, [trades, byDayMode]);
    const n = points.length;
    const bars = mode === "outcomes";
    const series = points.map((p) => (mode === "equity" || mode === "cumulative" ? p.equity : mode === "drawdown" ? p.drawdown : p.pnl));
    let max = Math.max(0, ...series);
    let min = Math.min(0, ...series);
    if (max === min) max += 1;
    const pad = (max - min) * 0.08;
    max += mode === "drawdown" ? pad * 0.3 : pad;
    min -= mode === "equity" && min === 0 ? 0 : pad;
    const y = (v: number) => 8 + ((max - v) / (max - min)) * (plotH - 8);
    const x = (i: number) => (n <= 1 ? plotW / 2 : (i / (n - 1)) * plotW);
    const slot = n ? plotW / n : 0;
    const bx = (i: number) => i * slot + slot / 2;
    const raw = (max - min) / 4;
    const mag = Math.pow(10, Math.floor(Math.log10(raw || 1)));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
    const ticks: number[] = [];
    for (let v = Math.ceil(min / step) * step; v <= max; v += step) ticks.push(v);
    const labels: { i: number; text: string }[] = [];
    points.forEach((p, i) => {
        const d = new Date(p.at);
        const text = n > 20 ? MONTHS[d.getUTCMonth()].slice(0, 3) : shortDay(p.at);
        if (!labels.length || labels[labels.length - 1].text !== text) labels.push({ i, text });
    });
    // Two dates never touch: one closer than its own width to the one before is left out.
    let free = -Infinity;
    const shown = labels.filter((_, k) => k % Math.ceil(labels.length / 7) === 0).filter((l) => {
        const at = Math.min(plotW - 30, bars ? bx(l.i) : x(l.i));
        if (at < free) return false;
        free = at + 48;
        return true;
    });
    const line = smoothPath(series.map((v, i) => [x(i), y(v)]));
    const base = y(0);
    const zero = y(0);
    const active = hover !== null ? points[hover] : null;
    const hx = hover === null ? 0 : bars ? bx(hover) : x(hover);
    const pick = (clientX: number, el: HTMLElement) => {
        const px = clientX - el.getBoundingClientRect().left;
        if (!n || px < 0 || px > plotW) return setHover(null);
        setHover(bars ? Math.min(n - 1, Math.floor(px / slot)) : Math.round((px / plotW) * (n - 1)));
    };
    return (
        <div ref={ref} className="relative select-none" style={{ height }} onMouseMove={(e) => pick(e.clientX, e.currentTarget)} onMouseLeave={() => setHover(null)} role="img" aria-label={n ? `${mode} over ${n} trades` : "No trades in this period"}>
            {width > 0 && n > 0 && (
                <svg width={width} height={height} className="block overflow-visible">
                    <defs>
                        <linearGradient id={`jr-up-fill-${uid}`} x1="0" x2="0" y1="0" y2="1">
                            <stop offset="0" style={{ stopColor: "var(--j-up)" }} stopOpacity="0.18" />
                            <stop offset="1" style={{ stopColor: "var(--j-up)" }} stopOpacity="0" />
                        </linearGradient>
                        <linearGradient id={`jr-dn-fill-${uid}`} x1="0" x2="0" y1="1" y2="0">
                            <stop offset="0" style={{ stopColor: "var(--j-dn)" }} stopOpacity="0.16" />
                            <stop offset="1" style={{ stopColor: "var(--j-dn)" }} stopOpacity="0" />
                        </linearGradient>
                        <filter id={`jr-glow-${uid}`} x="-5%" y="-30%" width="110%" height="160%">
                            <feGaussianBlur stdDeviation="3.5" />
                        </filter>
                        <clipPath id={`jr-reveal-${uid}`}>
                            <rect x="-4" y="-10" height={height + 20} width={drawn ? width + 8 : 0} style={{ transition: "width 0.9s cubic-bezier(0.2,0.7,0.2,1)" }} />
                        </clipPath>
                    </defs>
                    {ticks.map((v) => (
                        <g key={v}>
                            <line x1="0" x2={plotW} y1={y(v)} y2={y(v)} style={{ stroke: v === 0 ? "var(--j-fa)" : "var(--j-line)" }} strokeOpacity={v === 0 ? 0.6 : 1} />
                            <text x={plotW + 10} y={y(v) + 4} style={{ fill: "var(--j-fa)" }} fontSize="11.5">
                                {axisMoney(v)}
                            </text>
                        </g>
                    ))}
                    {shown.map((l) => (
                        <text key={l.text + l.i} x={Math.min(plotW - 30, bars ? bx(l.i) : x(l.i))} y={height - 4} style={{ fill: "var(--j-fa)" }} fontSize="11.5">
                            {l.text}
                        </text>
                    ))}
                    <g clipPath={`url(#jr-reveal-${uid})`}>
                        {bars ? (
                            points.map((p, i) => {
                                const v = p.pnl;
                                return <rect key={p.id} x={bx(i) - Math.max(1, slot * 0.32)} width={Math.max(2, slot * 0.64)} y={Math.min(y(v), y(0))} height={Math.max(1, Math.abs(y(v) - y(0)))} style={{ fill: v >= 0 ? "var(--j-up)" : "var(--j-dn)" }} opacity={hover === null || hover === i ? 0.95 : 0.35} rx="2" />;
                            })
                        ) : (
                            <>
                                {/* Above zero in cyan, below zero in pink: the same line, clipped at the zero line. */}
                                <clipPath id={`jr-above-${uid}`}>
                                    <rect x="-10" y="-10" width={width + 20} height={Math.max(0, zero + 10)} />
                                </clipPath>
                                <clipPath id={`jr-below-${uid}`}>
                                    <rect x="-10" y={zero} width={width + 20} height={Math.max(0, height - zero + 10)} />
                                </clipPath>
                                {fill && (
                                    <>
                                        <path d={`${line} L${x(n - 1)},${base} L${x(0)},${base} Z`} fill={`url(#jr-up-fill-${uid})`} clipPath={`url(#jr-above-${uid})`} />
                                        <path d={`${line} L${x(n - 1)},${base} L${x(0)},${base} Z`} fill={`url(#jr-dn-fill-${uid})`} clipPath={`url(#jr-below-${uid})`} />
                                    </>
                                )}
                                <path d={line} fill="none" style={{ stroke: "var(--j-up)" }} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" clipPath={`url(#jr-above-${uid})`} />
                                <path d={line} fill="none" style={{ stroke: "var(--j-dn)" }} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" clipPath={`url(#jr-below-${uid})`} />
                                <circle cx={x(n - 1)} cy={y(series[n - 1])} r="3.5" style={{ fill: series[n - 1] >= 0 ? "var(--j-up)" : "var(--j-dn)" }} />
                            </>
                        )}
                    </g>
                    {active && hover !== null && (
                        <g>
                            <line x1={hx} x2={hx} y1="2" y2={plotH} style={{ stroke: "var(--j-fa)" }} strokeDasharray="3 3" />
                            {!bars && <circle cx={hx} cy={y(series[hover])} r="4.5" style={{ fill: "var(--j-s1)", stroke: series[hover] >= 0 ? "var(--j-up)" : "var(--j-dn)" }} strokeWidth="2" />}
                        </g>
                    )}
                </svg>
            )}
            {active && hover !== null && (
                <div className="pointer-events-none absolute z-10 w-56 rounded-lg border border-white/10 bg-[#141217] px-3.5 py-3 text-[12.5px] text-[#ededee] shadow-[0_12px_30px_-10px_rgba(0,0,0,0.8)]" style={{ left: Math.min(hx + 16, Math.max(0, plotW - 230)), top: 10 }}>
                    <p className="opacity-60">
                        {active.trade ? `Trade ${hover + 1} of ${n} · ${shortDay(active.at)}` : longDay(active.id)}
                    </p>
                    {active.trade ? (
                        <p className="mt-1">
                            {asset(active.trade.instrument)} {active.trade.direction.toLowerCase()}
                            {active.trade.setup ? <span className="opacity-60"> · {active.trade.setup}</span> : null}
                        </p>
                    ) : (
                        <p className="mt-1">
                            {active.count} {active.count === 1 ? "trade" : "trades"}
                        </p>
                    )}
                    <p className="mt-2 flex justify-between">
                        <span className="opacity-60">{active.trade ? "Net" : "Day P&L"}</span>
                        <span className="font-mono">{money(active.pnl)}</span>
                    </p>
                    <p className="mt-0.5 flex justify-between">
                        <span className="opacity-60">{mode === "drawdown" ? "Below the high" : "Running total"}</span>
                        <span className="font-mono">{money(mode === "drawdown" ? active.drawdown : active.equity)}</span>
                    </p>
                </div>
            )}
        </div>
    );
};

// What to work on when a factor is the weakest. Each line points to something the
// trader can check in their own journal; the figure comes from the factor itself.
export const IMPROVE: Record<string, (detail: string) => string> = {
    "Win rate": (d) => `${d}. Compare your strategies in Analysis and keep the setups that win most often.`,
    "Profit factor": (d) => `${d}. Your losing trades take back too much: check how far your stops sit on them.`,
    "Win / loss size": (d) => `${d}. Let winners reach their target, or cut losers sooner, to widen that gap.`,
    Consistency: (d) => `${d}. A daily loss limit in your rules stops one bad day from spreading.`,
    "Drawdown control": (d) => `${d}. Reduce size after two losses in a row to keep the next fall shallower.`,
    Discipline: (d) => `${d}. Confirm every rule before the entry, not after.`,
};

// The Alture Score: the total, each factor as a row, and what to work on first.
export const ScoreCard = ({ score, insights, count }: { score: Score; insights: Insight[]; count: number }) => {
    const color = (v: number) => (v >= 70 ? "var(--j-up)" : v >= 45 ? "var(--j-ink)" : "var(--j-dn)");
    const parts = score?.parts ?? [];
    const sorted = [...parts].sort((x, y) => y.value - x.value);
    const strong = sorted[0];
    const weak = sorted[sorted.length - 1];
    return (
        <div className="px-5 py-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h2 className="!text-[16px] !font-medium !text-[var(--j-ink)]">Alture Score</h2>
                <p className="text-[12.5px] text-[var(--j-fa)]">{score ? "From your own trades in this period" : `Shows from ${MIN_SCORE_TRADES} closed trades. ${count} so far.`}</p>
            </div>
            {score && (
                <div className="mt-4 grid grid-cols-1 gap-x-10 gap-y-5 md:grid-cols-[150px_minmax(0,1fr)]">
                    <div>
                        <p className="text-[44px] font-medium leading-none tabular-nums" style={{ color: color(score.total) }}>{score.total}</p>
                        <p className="mt-2 text-[12.5px] text-[var(--j-mu)]">out of 100</p>
                    </div>
                    <table className="w-full border-collapse text-left text-[13.5px]">
                        <tbody>
                            {parts.map((p) => (
                                <tr key={p.label} className="border-t border-[var(--j-line)] first:border-t-0">
                                    <th scope="row" className="w-[38%] py-2 pr-3 font-normal">{p.label}</th>
                                    <td className="py-2 pr-3 text-[var(--j-mu)]">{p.detail}</td>
                                    <td className="w-10 py-2 text-right tabular-nums" style={{ color: color(p.value) }}>{Math.round(p.value)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {score && strong && weak && (
                <p className="mt-4 text-[13.5px] leading-relaxed"><span className="text-[var(--j-mu)]">To improve first: {weak.label.toLowerCase()}.</span> {(IMPROVE[weak.label] ?? ((d: string) => d))(weak.detail)}</p>
            )}
            <div className="mt-5 border-t border-[var(--j-line)] pt-4">
                <p className="text-[12.5px] text-[var(--j-mu)]">What your trades say</p>
                {insights.length === 0 ? (
                    <p className="mt-2 text-[13px] leading-relaxed text-[var(--j-fa)]">{score ? "No clear pattern yet in this period. Findings appear when a difference is large enough to matter." : "Findings appear once there are enough trades to compare."}</p>
                ) : (
                    <ul className="mt-2 grid gap-x-10 gap-y-2 md:grid-cols-2">
                        {insights.map((i) => (
                            <li key={i.text} className="flex gap-3 text-[13.5px] leading-relaxed">
                                {i.text}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export const Bars = ({ rows, sub = false }: { rows: Group[]; sub?: boolean }) => {
    const largest = Math.max(1, ...rows.map((r) => Math.abs(r.total)));
    return (
        <ul className="mt-2.5 space-y-2.5">
            {rows.map((r) => (
                <li key={r.label} className="grid grid-cols-[minmax(0,7.5rem)_1fr_5.5rem] items-center gap-3 text-[13px]">
                    <span className="truncate">
                        {r.label} <span className="text-[var(--j-fa)]">{r.count}</span>
                    </span>
                    <span className="h-[6px] rounded-full bg-[var(--j-s2)]" title={sub ? undefined : `${Math.round((r.wins / Math.max(1, r.count)) * 100)}% won`}>
                        <span className="block h-full rounded-full" style={{ width: `${(Math.abs(r.total) / largest) * 100}%`, background: r.total >= 0 ? "var(--j-up)" : "var(--j-dn)" }} />
                    </span>
                    <span className={`text-right font-mono text-[12.5px] ${tone(r.total)}`}>{money(r.total, 0)}</span>
                </li>
            ))}
        </ul>
    );
};

// ---------- the page ----------

type Preset = "month" | "previous" | "quarter" | "year" | "all" | "custom";
type Props = {
    trades: ClosedTrade[];
    positions: OpenPosition[];
    notes?: Record<string, string>;
    onSaveNote?: (dateKey: string, text: string | null) => void;
    sample?: boolean;
    reviewable?: boolean;
    status?: React.ReactNode;
    // Overrides for the theme's colours and shapes (used to compare looks).
    look?: Record<string, string>;
    // Shown inside a page (the product page) rather than filling the workspace.
    framed?: boolean;
    // The account picker, first in the toolbar.
    lead?: React.ReactNode;
};
type Filter = "all" | "wins" | "losses" | "long" | "short";

function rangeOf(preset: Preset, custom: { from: string; to: string }, first: number): { from: number; to: number; label: string } {
    const now = new Date();
    const y = now.getUTCFullYear();
    const m = now.getUTCMonth();
    if (preset === "month") return { from: Date.UTC(y, m, 1), to: Date.UTC(y, m + 1, 1), label: `${MONTHS[m]} ${y}` };
    if (preset === "previous") return { from: Date.UTC(y, m - 1, 1), to: Date.UTC(y, m, 1), label: `${MONTHS[(m + 11) % 12]} ${m === 0 ? y - 1 : y}` };
    if (preset === "quarter") {
        const q = Math.floor(m / 3);
        return { from: Date.UTC(y, q * 3, 1), to: Date.UTC(y, q * 3 + 3, 1), label: `Q${q + 1} ${y}` };
    }
    if (preset === "year") return { from: Date.UTC(y, 0, 1), to: Date.UTC(y + 1, 0, 1), label: String(y) };
    if (preset === "custom" && custom.from && custom.to) {
        const from = startOfDay(custom.from);
        const to = startOfDay(custom.to) + DAY;
        return { from: Math.min(from, to - DAY), to: Math.max(to, from + DAY), label: `${shortDay(from)} – ${shortDay(to - DAY)}` };
    }
    return { from: first, to: Infinity, label: "All time" };
}

const Studio = ({ trades, positions, notes, onSaveNote, sample = false, reviewable = false, status, look, framed = false, lead: picker }: Props) => {
    // The demo on the public site always opens in black; the member's saved choice applies only to their own journal.
    const [savedTheme, saveTheme] = useTheme();
    const [demoTheme, setDemoTheme] = useState<"light" | "dark">("dark");
    const theme = sample ? demoTheme : savedTheme;
    const setTheme = sample ? setDemoTheme : saveTheme;
    const [hidden] = usePrivacy();
    HIDDEN = hidden;
    const [stored] = useTradeReviews();
    const reviews: TradeReviews = reviewable ? stored : {};
    const [preset, setPreset] = useState<Preset>("all");
    const [custom, setCustom] = useState({ from: "", to: "" });
    const [mode, setMode] = useState<Mode>("equity");
    const [filter, setFilter] = useState<Filter>("all");
    const [strategy, setStrategy] = useState<string | null>(null);
    const [day, setDay] = useState<string | null>(null);
    const [week, setWeek] = useState<string | null>(null);
    const [open, setOpen] = useState<string | null>(null);
    const [shown, setShown] = useState(8);
    const [lens, setLens] = useState<string>("Strategy");
    const [detail, setDetail] = useState<TradeDetail | null>(null);
    // Trades recorded in this browser (by hand or through Rules) can be added, corrected and deleted; imported ones come from the exchange.
    const [recorded, setRecorded] = useRecordedTrades();
    const [editing, setEditing] = useState<ClosedTrade | "new" | null>(null);
    const [removing, setRemoving] = useState<string | null>(null);
    const ownIds = new Set(recorded.map((t) => t.id));
    const saveTrade = (trade: ClosedTrade) => {
        setRecorded((list) => (list.some((t) => t.id === trade.id) ? list.map((t) => (t.id === trade.id ? trade : t)) : [trade, ...list]));
        setEditing(null);
    };
    const [sharing, setSharing] = useState(false);
    const [importing, setImporting] = useState(false);
    const [draft, setDraft] = useState("");

    const ordered = useMemo(() => [...trades].sort((a, b) => a.closedAt - b.closedAt), [trades]);
    const first = ordered.length ? Date.UTC(new Date(ordered[0].closedAt).getUTCFullYear(), new Date(ordered[0].closedAt).getUTCMonth(), 1) : Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1); // stable without trades, so the range effect does not rerun every render
    const range = rangeOf(preset, custom, first);
    const inRange = useMemo(() => ordered.filter((t) => t.closedAt >= range.from && t.closedAt < range.to), [ordered, range.from, range.to]);
    const stats = useMemo(() => computeJournalStats(inRange), [inRange]);
    // Planned reward to risk, only from trades that recorded both a stop loss and a take profit.
    const plannedRR = useMemo(() => {
        const rr = inRange.flatMap((t) => {
            const risk = t.stopLoss ? Math.abs(t.entryPrice - t.stopLoss) : 0;
            return risk && t.takeProfit ? [Math.abs(t.takeProfit - t.entryPrice) / risk] : [];
        });
        return rr.length ? rr.reduce((a, b) => a + b, 0) / rr.length : null;
    }, [inRange]);
    const score = useMemo(() => scoreOf(inRange, reviews), [inRange, reviews]);
    const fees = inRange.reduce((s, t) => s + t.fee, 0);
    const unrealised = positions.reduce((s, p) => s + p.unrealisedPnl, 0);
    const strategyOf = (t: ClosedTrade) => reviews[t.id]?.strategy ?? t.setup;

    // The calendar's month: the latest month of the period that has a trade.
    const anchor = inRange.length ? new Date(inRange[inRange.length - 1].closedAt) : new Date(Math.min(Date.now(), range.to === Infinity ? Date.now() : range.to - 1));
    const [cal, setCal] = useState({ y: anchor.getUTCFullYear(), m: anchor.getUTCMonth() });
    useEffect(() => {
        setCal({ y: anchor.getUTCFullYear(), m: anchor.getUTCMonth() });
        setDay(null);
    }, [range.from, range.to, ordered.length]); // eslint-disable-line react-hooks/exhaustive-deps
    const byDay = useMemo(() => {
        const out = new Map<string, ClosedTrade[]>();
        for (const t of ordered) out.set(dayKey(t.closedAt), [...(out.get(dayKey(t.closedAt)) ?? []), t]);
        return out;
    }, [ordered]);
    const calTrades = ordered.filter((t) => {
        const d = new Date(t.closedAt);
        return d.getUTCFullYear() === cal.y && d.getUTCMonth() === cal.m;
    });
    const [deskId, setDeskId] = useState<string | null>(null);
    const charted = (t: ClosedTrade) => t.instrument.endsWith("USDT");
    const monthDesc = [...calTrades].reverse();
    const deskPool = day && byDay.has(day) ? byDay.get(day)! : monthDesc;
    const desk = deskPool.find((t) => t.id === deskId) ?? deskPool.find(charted) ?? deskPool[0] ?? null;
    const calTotal = calTrades.reduce((s, t) => s + t.profitLoss, 0);
    const lead = (new Date(Date.UTC(cal.y, cal.m, 1)).getUTCDay() + 6) % 7;
    const daysIn = new Date(Date.UTC(cal.y, cal.m + 1, 0)).getUTCDate();
    const today = dayKey(Date.now());
    const shift = (by: number) => {
        const d = new Date(Date.UTC(cal.y, cal.m + by, 1));
        setCal({ y: d.getUTCFullYear(), m: d.getUTCMonth() });
        setDay(null);
    };
    const years = ordered.length ? Array.from({ length: new Date().getUTCFullYear() - new Date(ordered[0].closedAt).getUTCFullYear() + 1 }, (_, i) => new Date(ordered[0].closedAt).getUTCFullYear() + i) : [new Date().getUTCFullYear()];

    // Months of the whole journal, for the month chart; the ones inside the period are emphasised.
    const months = useMemo(() => {
        const out = new Map<string, { y: number; m: number; list: ClosedTrade[] }>();
        for (const t of ordered) {
            const d = new Date(t.closedAt);
            const k = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
            out.set(k, { y: d.getUTCFullYear(), m: d.getUTCMonth(), list: [...(out.get(k)?.list ?? []), t] });
        }
        return [...out.values()].slice(-12).map((v) => ({ ...v, total: v.list.reduce((s, t) => s + t.profitLoss, 0) }));
    }, [ordered]);
    const monthMax = Math.max(1, ...months.map((m) => Math.abs(m.total)));
    const pickMonth = (y: number, m: number) => {
        const pad = (n: number) => String(n).padStart(2, "0");
        setCustom({ from: `${y}-${pad(m + 1)}-01`, to: `${y}-${pad(m + 1)}-${pad(new Date(Date.UTC(y, m + 1, 0)).getUTCDate())}` });
        setPreset("custom");
    };

    const history = useMemo(
        () =>
            [...inRange].reverse().filter((t) => {
                if (day && dayKey(t.closedAt) !== day) return false;
                if (strategy && strategyOf(t) !== strategy) return false;
                if (filter === "wins") return t.profitLoss > 0;
                if (filter === "losses") return t.profitLoss < 0;
                if (filter === "long") return t.direction === "Long";
                if (filter === "short") return t.direction === "Short";
                return true;
            }),
        [inRange, day, strategy, filter, reviews] // eslint-disable-line react-hooks/exhaustive-deps
    );
    const strategies = [...new Set(ordered.map(strategyOf).filter(Boolean) as string[])];
    const scope = day ? inRange.filter((t) => dayKey(t.closedAt) === day) : inRange;
    const edge = edgeOf(scope);
    const byStrategy = strategies.map((s) => group(s, scope.filter((t) => strategyOf(t) === s))).filter((g) => g.count).sort((a, b) => b.total - a.total);
    const bySide = (["Long", "Short"] as const).map((d) => group(d, scope.filter((t) => t.direction === d))).filter((g) => g.count);
    const insights = insightsOf(inRange, reviews, strategyOf);
    const byAsset = [...new Set(scope.map((t) => t.instrument))].map((s) => group(asset(s), scope.filter((t) => t.instrument === s))).sort((a, b) => b.total - a.total);
    const byWeekday = [1, 2, 3, 4, 5, 6, 0].map((d, i) => group(WEEK[i], scope.filter((t) => new Date(t.closedAt).getUTCDay() === d))).filter((g) => g.count);
    const bySession = SESSIONS.map((s) => group(s.name, scope.filter((t) => { const h = new Date(t.openedAt ?? t.closedAt).getUTCHours(); return h >= s.from && h < s.to; }))).filter((g) => g.count);
    const rated = scope.filter((t) => reviews[t.id]?.rating);
    const byRating = [5, 4, 3, 2, 1].map((r) => group("★".repeat(r), rated.filter((t) => reviews[t.id]?.rating === r))).filter((g) => g.count);

    const dayRef = useRef<HTMLSpanElement>(null);
    const selectDay = (k: string) => {
        const next = day === k ? null : k;
        setDay(next);
        setDraft(next ? notes?.[next] ?? "" : "");
        setShown(8);
        // On a phone the day opens under the calendar, off screen: bring it up.
        if (next && window.innerWidth < 1024) setTimeout(() => dayRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    };
    // A trade chosen anywhere: its day opens on the right, its chart plays below.
    const pickTrade = (t: ClosedTrade) => {
        const k = dayKey(t.closedAt);
        if (k !== day) {
            setDay(k);
            setDraft(notes?.[k] ?? "");
            setShown(8);
        }
        setDeskId(t.id);
    };
    const dayTrades = day ? byDay.get(day) ?? [] : [];
    const dayTotal = dayTrades.reduce((s, t) => s + t.profitLoss, 0);
    const vars = { ...THEMES[look ? "dark" : theme], "--j-radius": framed ? "8px" : "3px", "--j-glow": "none", "--font-mono": "var(--font-logo)", ...FIGURE, fontFeatureSettings: '"tnum" 0', ...look } as unknown as React.CSSProperties;
    // The two dates always show the period on screen: an empty date field reads as "today" in Safari.
    const iso = (ms: number) => (Number.isFinite(ms) && ms > 0 ? new Date(ms).toISOString().slice(0, 10) : "");
    const dates = preset === "custom" ? custom : { from: iso(range.from), to: iso(Math.min(range.to, preset === "all" ? Date.now() + DAY : range.to) - DAY) };
    const pick = (next: { from: string; to: string }) => { setCustom(next); if (next.from && next.to && next.from <= next.to) setPreset("custom"); };
    const quiet = "text-[var(--j-mu)] transition-colors hover:text-[var(--j-ink)]";
    const presets: [Preset, string][] = [
        ["month", "This month"],
        ["previous", "Previous month"],
        ["quarter", "Quarter"],
        ["year", "Year"],
        ["all", "All time"],
    ];

    return (
        <div style={vars} className={`bg-[var(--j-bg)] text-[var(--j-ink)] ${framed ? "px-3 pb-8 pt-4 md:rounded-[var(--j-radius,12px)] md:px-6 md:pt-6" : "[background-image:var(--j-glow,none)] bg-fixed -mx-4 -mt-6 min-h-[calc(100dvh-49px)] px-4 pb-16 pt-6 md:-mx-8 md:px-8 xl:-mx-10 xl:px-10"}`}>
            {/* Period, theme and sharing */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px]">
                {picker}
                <select aria-label="Period" value={preset} onChange={(e) => (e.target.value === "custom" ? pick({ from: dates.from, to: dates.to }) : setPreset(e.target.value as Preset))} className="!w-auto [field-sizing:content] !border-0 !bg-transparent !p-0 !text-[17px] !text-[var(--j-mu)]">
                    {presets.map(([id, text]) => (
                        <option key={id} value={id}>
                            {text}
                        </option>
                    ))}
                    <option value="custom">Chosen dates</option>
                </select>
                {/* On a phone the period menu is enough; the two dates come with "Chosen dates". */}
                <span className={`items-center gap-2 text-[var(--j-mu)] ${preset === "custom" ? "flex" : "hidden sm:flex"}`}>
                    <input type="date" aria-label="From" value={dates.from} onChange={(e) => pick({ ...dates, from: e.target.value })} className="!w-[7.4rem] !border-0 !bg-transparent !p-0 !text-[13px] !text-inherit [color-scheme:inherit] [&::-webkit-date-and-time-value]:text-left" />
                    <span className="opacity-50">–</span>
                    <input type="date" aria-label="To" value={dates.to} onChange={(e) => pick({ ...dates, to: e.target.value })} className="!w-[7.4rem] !border-0 !bg-transparent !p-0 !text-[13px] !text-inherit [&::-webkit-date-and-time-value]:text-left" />
                </span>
                <span className="flex w-full flex-wrap items-center gap-x-4 gap-y-2.5 whitespace-nowrap sm:ml-auto sm:w-auto">
                    {status && <span className="hidden text-[12.5px] text-[var(--j-mu)] 2xl:inline">{status}</span>}
                    {reviewable && (
                        <>
                            <button type="button" onClick={() => setImporting(true)} className={quiet}>
                                Import a file
                            </button>
                            <button type="button" onClick={() => setEditing("new")} className="rounded-lg bg-[var(--j-active)] px-3 py-1.5 text-[var(--j-activeink)]">
                                + Add a trade
                            </button>
                        </>
                    )}
                    {ordered.length > 0 && (
                        <button type="button" onClick={() => setSharing(true)} className={quiet}>
                            Share ↗︎
                        </button>
                    )}
                    <PrivacyToggle className={quiet} />
                    <span className="flex gap-3" role="group" aria-label="Theme">
                        {(["light", "dark"] as const).map((t) => (
                            <button key={t} type="button" aria-pressed={theme === t} onClick={() => setTheme(t)} className={`capitalize ${theme === t ? "text-[var(--j-ink)]" : "text-[var(--j-fa)] hover:text-[var(--j-ink)]"}`}>
                                {t}
                            </button>
                        ))}
                    </span>
                </span>
            </div>

            {reviewable && ordered.length === 0 && (
                <Module label="Start" className="mt-4 flex flex-wrap items-center justify-between gap-5 p-6">
                    <div>
                        <p className="text-[17px] font-medium">Your journal is empty.</p>
                        <p className="mt-1 max-w-xl text-[13.5px] text-[var(--j-mu)]">Add a trade you have already closed, or plan your next one with your rules: it lands here when you review it. Notes can already be kept for any day in the calendar.</p>
                    </div>
                    <span className="flex gap-3 text-[13.5px]">
                        <button type="button" onClick={() => setEditing("new")} className="rounded-lg bg-[var(--j-active)] px-4 py-2.5 text-[var(--j-activeink)]">
                            Add a trade
                        </button>
                        <a href="/alturelock/rules" className="rounded-lg bg-[var(--j-s2)] px-4 py-2.5">
                            Plan a trade
                        </a>
                    </span>
                </Module>
            )}

            {/* 1. Overview: the figures, compact */}
            {(() => {
                const empty = <span className="text-[var(--j-fa)]">–</span>;
                const days = [...new Set(inRange.map((t) => dayKey(t.closedAt)))].map((k) => inRange.filter((t) => dayKey(t.closedAt) === k).reduce((s, t) => s + t.profitLoss, 0));
                const greenDays = days.filter((v) => v > 0).length;
                const redDays = days.filter((v) => v < 0).length;
                const avgW = stats.wins ? stats.averageWin : 0;
                const avgL = stats.losses ? Math.abs(stats.averageLoss) : 0;
                const share = (n: number, of: number) => `${Math.round((n / Math.max(1, of)) * 100)}%`;
                const rows: { k: string; v: React.ReactNode; more?: React.ReactNode; color?: string }[] = [
                    { k: "Win rate", v: inRange.length ? `${Math.round(stats.winRate)}%` : empty, more: inRange.length ? <><span>{stats.wins} won</span> · <span>{stats.losses} lost</span></> : null },
                    { k: "Profit factor", v: stats.profitFactor === null ? empty : stats.profitFactor.toFixed(2), more: stats.profitFactor === null ? (stats.losses === 0 && stats.wins ? "No losing trade" : null) : "Above 1 is profitable" },
                    { k: "Average RR", v: avgW && avgL ? `1 : ${(avgW / avgL).toFixed(2)}` : empty, more: plannedRR !== null ? <span title="Take profit against stop loss, on trades where both were set">plan 1 : {plannedRR.toFixed(1)}</span> : null },
                    { k: "Day win rate", v: days.length ? share(greenDays, greenDays + redDays) : empty, more: days.length ? `${greenDays} green · ${redDays} red days` : null },
                    { k: "Max drawdown", v: inRange.length ? (stats.maxDrawdown < 0.005 ? "–" : hidden ? `−${MASK}` : `−$${stats.maxDrawdown.toLocaleString("en-US", { maximumFractionDigits: 0 })}`) : empty, color: inRange.length && stats.maxDrawdown >= 0.005 ? "text-[var(--j-dn)]" : "" },
                    { k: "Trades", v: inRange.length ? stats.totalTrades : empty, more: inRange.length ? `${days.length} trading ${days.length === 1 ? "day" : "days"}` : null },
                ];
                return (
                    <section aria-label="Overview" className="!bg-transparent !p-0 mt-5 grid grid-cols-1 gap-x-10 gap-y-5 lg:grid-cols-[368px_minmax(0,1fr)]">
                        <div>
                            <p title="Realised result of closed trades, after fees. Open positions count once closed." className={`leading-none tracking-[-0.03em] ${inRange.length ? "text-[50px] font-light" : "text-[24px] text-[var(--j-fa)]"}`}>{inRange.length ? money(stats.totalPnl) : "No trades yet"}</p>
                            {inRange.length ? (
                                <p className="mt-2.5 flex flex-wrap gap-x-4 text-[12.5px] text-[var(--j-mu)]">
                                    <span title="Trading fees paid on these trades, already taken off">Fees {hidden ? plain(fees) : `−${plain(fees)}`}</span>
                                    {positions.length > 0 && (
                                        <span title="Open positions right now, not counted in the result">
                                            Open <span className={tone(unrealised)}>{money(unrealised, 0)}</span>
                                        </span>
                                    )}
                                </p>
                            ) : (
                                <p className="mt-2 text-[12px] text-[var(--j-fa)]">{ordered.length ? "Choose another period" : ""}</p>
                            )}
                            <dl className="mt-5 text-[13.5px]">
                                {rows.map((row) => (
                                    <div key={row.k} className="flex items-baseline py-[4.5px]">
                                        <dt className="w-[116px] shrink-0 text-[var(--j-mu)]" title={DEFINE[row.k]}>{row.k}</dt>
                                        <dd className={`w-[78px] shrink-0 ${row.color ?? ""}`}>{row.v}</dd>
                                        <dd className="min-w-0 text-[12px] text-[var(--j-fa)]">{row.more}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                        <div className="min-w-0">{inRange.length ? <Chart trades={inRange} mode={mode} height={272} /> : <p className="flex h-[200px] items-center justify-center text-sm text-[var(--j-mu)]">{ordered.length ? "No trade closed in this period." : "Your curve appears with your first recorded trade."}</p>}
                            <span className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px]" role="tablist" aria-label="Chart">
                                {(
                                    [
                                        ["equity", "Equity"],
                                        ["drawdown", "Drawdown"],
                                        ["daily", "Daily P&L"],
                                        ["outcomes", "Trade outcomes"],
                                    ] as const
                                ).map(([id, text]) => (
                                    <button key={id} type="button" role="tab" aria-selected={mode === id} onClick={() => setMode(id)} className={mode === id ? "text-[var(--j-ink)]" : quiet}>
                                        {text}
                                    </button>
                                ))}
                            </span>
                        </div>
                    </section>
                );
            })()}

            {/* 3. Calendar and the chosen day */}
            <div className="mt-6 grid grid-cols-1 gap-1 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]">
                <Module label="Calendar" className="p-5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <button type="button" aria-label="Previous month" onClick={() => shift(-1)} className={`h-8 w-8 rounded-lg text-lg ${quiet} hover:bg-[var(--j-s2)]`}>
                            ‹
                        </button>
                        <select aria-label="Month" value={cal.m} onChange={(e) => setCal({ ...cal, m: Number(e.target.value) })} className="!w-auto !border-0 !bg-transparent !p-0 !text-[17px] !font-medium !text-[var(--j-ink)]">
                            {MONTHS.map((name, i) => (
                                <option key={name} value={i}>
                                    {name}
                                </option>
                            ))}
                        </select>
                        <select aria-label="Year" value={cal.y} onChange={(e) => setCal({ ...cal, y: Number(e.target.value) })} className="!w-auto !border-0 !bg-transparent !p-0 !text-[17px] !text-[var(--j-mu)]">
                            {years.map((y) => (
                                <option key={y} value={y}>
                                    {y}
                                </option>
                            ))}
                        </select>
                        <button type="button" aria-label="Next month" onClick={() => shift(1)} className={`h-8 w-8 rounded-lg text-lg ${quiet} hover:bg-[var(--j-s2)]`}>
                            ›
                        </button>
                        <span className="ml-auto text-[12.5px] text-[var(--j-mu)]">
                            {calTrades.length} trades · <span className={`font-mono ${tone(calTotal)}`}>{calTrades.length ? money(calTotal, 0) : "–"}</span> · days in UTC
                        </span>
                    </div>
                    {(() => {
                        const rows = Math.ceil((lead + daysIn) / 7);
                        const keyAt = (offset: number) => dayKey(Date.UTC(cal.y, cal.m, 1 + offset - lead));
                        const winLine = (list: ClosedTrade[]) => {
                            const w = list.filter((t) => t.profitLoss > 0).length;
                            const l = list.filter((t) => t.profitLoss < 0).length;
                            return { w, l, rate: w + l ? Math.round((w / (w + l)) * 100) : null };
                        };
                        const weeks = Array.from({ length: rows }, (_, r) => {
                            const keys = Array.from({ length: 7 }, (_, c) => keyAt(r * 7 + c)).filter((k) => Number(k.slice(5, 7)) === cal.m + 1);
                            const list = keys.flatMap((k) => byDay.get(k) ?? []);
                            return { r, list, total: list.reduce((sum, t) => sum + t.profitLoss, 0), days: keys.filter((k) => byDay.has(k)).length, ...winLine(list), crosses: keys.length < 7 };
                        });
                        // A traded day takes our cyan or our pink; the bigger the result, the more of it shows. The pink is
                        // stronger to the eye than the cyan, so it is kept lower.
                        const heaviest = Math.max(1, ...[...new Set(calTrades.map((t) => dayKey(t.closedAt)))].map((k) => Math.abs((byDay.get(k) ?? []).reduce((sum, t) => sum + t.profitLoss, 0))));
                        const shade = (total: number) => {
                            const size = Math.sqrt(Math.abs(total) / heaviest);
                            const part = total < 0 ? 12 + 26 * size : 12 + 40 * size;
                            return `color-mix(in srgb, ${total < 0 ? "var(--j-dn)" : "var(--j-up)"} ${part.toFixed(1)}%, var(--j-s1))`;
                        };
                        const weekKey = (r: number) => `${cal.y}-${cal.m}-${r}`;
                        const chosen = weeks.some((wk) => weekKey(wk.r) === week && wk.list.length > 0);
                        const signed = (n: number) => HIDDEN && n ? `${n < 0 ? "−" : "+"}$••` : axisMoney(n).replace(/^(?![−•])/, "+");
                        const pickWeek = (r: number) => setWeek((w) => (w === weekKey(r) ? null : weekKey(r)));
                        const weekText = (wk: (typeof weeks)[number]) => `${wk.days} ${wk.days === 1 ? "day" : "days"} · ${wk.list.length} ${wk.list.length === 1 ? "trade" : "trades"}`;
                        return (
                            <>
                                <div className="mt-4 grid grid-cols-7 gap-0.5 sm:grid-cols-[repeat(7,minmax(0,1fr))_minmax(0,1.55fr)]">
                                    {WEEK.map((w) => (
                                        <span key={w} className="px-1 pb-1 text-[11px] sm:px-2 sm:text-[12px] text-[var(--j-mu)]">
                                            {w}
                                        </span>
                                    ))}
                                    <span className="hidden px-2 pb-1 text-[12px] text-[var(--j-mu)] sm:block">Week</span>
                                    {weeks.map((wk) => (
                                        <Fragment key={wk.r}>
                                            {Array.from({ length: 7 }, (_, c) => {
                                                const i = wk.r * 7 + c - lead;
                                                if (i < 0 || i >= daysIn) return <span key={`pad-${wk.r}-${c}`} />;
                                                const k = keyAt(wk.r * 7 + c);
                                                const list = byDay.get(k) ?? [];
                                                const total = list.reduce((sum, t) => sum + t.profitLoss, 0);
                                                const outside = list.length > 0 && !list.some((t) => t.closedAt >= range.from && t.closedAt < range.to);
                                                const wl = winLine(list);
                                                return (
                                                    <button
                                                        key={k}
                                                        type="button"
                                                        aria-pressed={day === k}
                                                        aria-label={`${longDay(k)}${list.length ? `, ${list.length} ${list.length === 1 ? "trade" : "trades"}, ${money(total)}${wl.rate !== null ? `, ${wl.rate}% won` : ""}` : ", no trade"}${notes?.[k] ? ", has a note" : ""}`}
                                                        onClick={() => selectDay(k)}
                                                        className={`flex h-[58px] min-w-0 flex-col justify-start gap-1 sm:justify-between sm:gap-0 relative overflow-hidden rounded-[2px] p-1 text-left transition-[transform,box-shadow,opacity] duration-300 hover:shadow-[inset_0_0_0_99px_rgba(127,130,145,0.12)] sm:h-[108px] sm:p-2 ${outside || (chosen && week !== weekKey(wk.r)) ? "opacity-45" : ""}`}
                                                        style={{ filter: day === k ? "brightness(1.35)" : undefined, background: list.length ? shade(total) : day === k ? "var(--j-s3)" : "color-mix(in srgb, var(--j-s2) 32%, transparent)" }}
                                                    >
                                                        <span className="flex items-baseline gap-1.5">
                                                            <span className={`text-[12px] ${k === today ? "font-semibold text-[var(--j-ink)]" : list.length ? "text-[var(--j-ink)] opacity-75" : "text-[var(--j-fa)]"}`}>{i + 1}</span>
                                                            {list.length > 0 && <span className="hidden truncate text-[10.5px] text-[var(--j-ink)] opacity-75 sm:block">{((names) => (names.length > 1 && names.join(" ").length > (framed ? 4 : i > 8 ? 6 : 7) ? `${names[0]} +${names.length - 1}` : names.join(" ")))([...new Set(list.map((t) => asset(t.instrument)))])}</span>}
                                                            {notes?.[k] && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--j-mu)]" aria-hidden="true" />}
                                                        </span>
                                                        {list.length > 0 && (
                                                            <span className="block leading-tight">
                                                                <span className={`hidden font-normal tracking-[-0.02em] sm:block ${framed ? "text-[15px]" : "text-[18px]"}`} style={FIGURE}>{signed(total)}</span>
                                                                <span className="block text-[11px] tracking-tight sm:hidden" style={FIGURE}>{signed(total).replace("$", "")}</span>
                                                                <span className="mt-0.5 hidden truncate text-[11px] text-[var(--j-ink)] opacity-75 sm:block" title={`${wl.w} won, ${wl.l} lost`}>
                                                                    {list.length} {list.length === 1 ? "trade" : "trades"}
                                                                </span>
                                                            </span>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                            {wk.list.length ? (
                                                <button
                                                    type="button"
                                                    aria-pressed={week === weekKey(wk.r)}
                                                    onClick={() => pickWeek(wk.r)}
                                                    title={wk.crosses ? "Only the days of this month are counted, so the weeks add up to the month." : undefined}
                                                    className={`hidden h-[108px] min-w-0 items-center gap-2 text-left transition-opacity duration-300 sm:flex ${calTone(wk.total)} ${chosen && week !== weekKey(wk.r) ? "opacity-45" : ""}`}
                                                >
                                                    <WeekBrace play={week === weekKey(wk.r)} className="h-[108px] w-[30px] shrink-0" />
                                                    <span className="block min-w-0 leading-tight">
                                                        <span className="sr-only">Week {wk.r + 1}</span>
                                                        <span className="block text-[23px] font-light tracking-[-0.02em]" style={FIGURE}>
                                                            <WeekTotal value={wk.total} play={week === weekKey(wk.r)} format={signed} />
                                                        </span>
                                                        <span className="mt-1 block truncate text-[11px] text-[var(--j-mu)]">{weekText(wk)}</span>
                                                        {wk.rate !== null && <span className="block truncate text-[11px] text-[var(--j-mu)]">{wk.rate}% won</span>}
                                                    </span>
                                                </button>
                                            ) : (
                                                <span className="hidden h-[108px] items-center pl-8 text-[11px] text-[var(--j-fa)] sm:flex">No trade</span>
                                            )}
                                        </Fragment>
                                    ))}
                                </div>
                                <ul className="mt-4 divide-y divide-[var(--j-line)] border-t border-[var(--j-line)] text-[12.5px] sm:hidden">
                                    {weeks.map((wk) => (
                                        <li key={wk.r}>
                                            <button type="button" disabled={!wk.list.length} aria-pressed={week === weekKey(wk.r)} onClick={() => pickWeek(wk.r)} className={`flex min-h-[52px] w-full items-center justify-between gap-3 py-2 text-left transition-opacity duration-300 ${chosen && week !== weekKey(wk.r) ? "opacity-45" : ""}`}>
                                                <span>
                                                    Week {wk.r + 1} <span className="text-[var(--j-mu)]">{wk.list.length ? `${weekText(wk)}${wk.rate !== null ? ` · ${wk.rate}% won` : ""}` : "No trade"}</span>
                                                </span>
                                                {wk.list.length > 0 && (
                                                    <span className={`flex shrink-0 items-center gap-2 ${calTone(wk.total)}`}>
                                                        <WeekBrace play={week === weekKey(wk.r)} className="h-9 w-2.5" />
                                                        <span className="min-w-[60px] text-[17px] font-light tracking-[-0.02em]" style={FIGURE}>
                                                            <WeekTotal value={wk.total} play={week === weekKey(wk.r)} format={signed} />
                                                        </span>
                                                    </span>
                                                )}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </>
                        );
                    })()}
                </Module>

                <Module label="Day" className="flex flex-col p-5">
                    <span ref={dayRef} aria-hidden="true" className="-mt-5 h-0 scroll-mt-20 pb-5" />
                    {day ? (
                        <>
                            <div className="flex items-baseline justify-between gap-3">
                                <h2 className="!text-[16px] !font-medium !text-[var(--j-ink)]">{longDay(day)}</h2>
                                <button type="button" onClick={() => setDay(null)} className={`text-[12.5px] ${quiet}`}>
                                    Clear ×
                                </button>
                            </div>
                            {dayTrades.length ? (
                                <>
                                    <p className={`mt-3 font-mono text-[28px] leading-none ${tone(dayTotal)}`}>{money(dayTotal)}</p>
                                    <p className="mt-2 text-[12.5px] text-[var(--j-mu)]">
                                        {dayTrades.length} {dayTrades.length === 1 ? "trade" : "trades"} · fees {plain(dayTrades.reduce((s, t) => s + t.fee, 0))}
                                    </p>
                                    <div className="mt-5" key={day}>
                                        <DayCurve trades={dayTrades} current={desk?.id ?? null} onPick={pickTrade} label={(n) => money(n)} />
                                    </div>
                                    <ul className="mt-5 text-[13.5px]">
                                        {dayTrades.map((t) => (
                                            <li key={t.id}>
                                                <button type="button" aria-pressed={desk?.id === t.id} onClick={() => pickTrade(t)} className={`block w-full py-2.5 text-left transition-opacity ${desk?.id === t.id ? "" : "opacity-55 hover:opacity-100"}`}>
                                                    <span className="flex justify-between gap-3">
                                                        <span>
                                                            {asset(t.instrument)} <span className="text-[var(--j-mu)]">{t.direction.toLowerCase()}{strategyOf(t) ? ` · ${strategyOf(t)}` : ""}</span>
                                                        </span>
                                                        <span className={tone(t.profitLoss)}>{money(t.profitLoss)}</span>
                                                    </span>
                                                    <PlanTrack trade={t} />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </>
                            ) : (
                                <p className="mt-3 text-sm text-[var(--j-mu)]">No trade closed on this day.</p>
                            )}
                            {onSaveNote ? (
                                <>
                                    <p className="mt-5 text-[13px] font-medium">Note for the day</p>
                                    <textarea value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={() => onSaveNote(day, draft.trim() ? draft : null)} rows={3} maxLength={2000} placeholder="The market, your state of mind, what you would repeat." className="!mt-2 !block !w-full !rounded-xl !border-0 !bg-[var(--j-s2)] !px-3 !py-2.5 !text-[13.5px] !text-[var(--j-ink)] placeholder:!text-[var(--j-fa)]" />
                                </>
                            ) : (
                                notes?.[day] && <p className="mt-5 text-[13.5px] leading-relaxed">“{notes[day]}”</p>
                            )}
                        </>
                    ) : (
                        <>
                            <h2 className="!text-[16px] !font-medium !text-[var(--j-ink)]">Cumulative P&amp;L</h2>
                            <div className="mt-3">{calTrades.length ? <Chart trades={calTrades} mode="cumulative" /> : <p className="py-10 text-[12.5px] text-[var(--j-mu)]">No trade closed this month.</p>}</div>
                            {positions.length > 0 && (
                                <div className="mt-3 pb-4">
                                    <p className="text-[13px] font-medium">Open now · not counted above</p>
                                    {positions.map((p) => (
                                        <p key={p.instrument + p.openedAt} className="mt-2 flex justify-between text-[13.5px]">
                                            <span>
                                                {asset(p.instrument)} <span className="text-[var(--j-mu)]">{p.direction.toLowerCase()} · {p.leverage}x</span>
                                            </span>
                                            <span className={`font-mono ${tone(p.unrealisedPnl)}`}>{money(p.unrealisedPnl)}</span>
                                        </p>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                    {!day && <div className="mt-auto pt-4">
                        {(() => {
                            const keys = [...new Set(calTrades.map((t) => dayKey(t.closedAt)))];
                            const totals = keys.map((k) => ({ k, total: (byDay.get(k) ?? []).reduce((sum, t) => sum + t.profitLoss, 0) })).sort((x, y) => y.total - x.total);
                            const won = calTrades.filter((t) => t.profitLoss > 0).length;
                            const lost = calTrades.filter((t) => t.profitLoss < 0).length;
                            return (
                                <>
                                    <p className="text-[12.5px] text-[var(--j-mu)]">
                                        {MONTHS[cal.m]} {cal.y}
                                    </p>
                                    {calTrades.length ? (
                                        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[12.5px]">
                                            <div><dt className="text-[var(--j-fa)]">Net</dt><dd className={`mt-0.5 font-mono ${tone(calTotal)}`}>{money(calTotal, 0)}</dd></div>
                                            <div><dt className="text-[var(--j-fa)]">Positive days</dt><dd className="mt-0.5 font-mono">{totals.filter((d) => d.total > 0).length} of {totals.length}</dd></div>
                                            <div><dt className="text-[var(--j-fa)]">Best day</dt><dd className={`mt-0.5 font-mono ${tone(totals[0].total)}`}>{money(totals[0].total, 0)} <span className="text-[var(--j-fa)]">{shortDay(startOfDay(totals[0].k))}</span></dd></div>
                                            <div><dt className="text-[var(--j-fa)]">Worst day</dt><dd className={`mt-0.5 font-mono ${tone(totals[totals.length - 1].total)}`}>{money(totals[totals.length - 1].total, 0)} <span className="text-[var(--j-fa)]">{shortDay(startOfDay(totals[totals.length - 1].k))}</span></dd></div>
                                            <div><dt className="text-[var(--j-fa)]">Won · lost</dt><dd className="mt-0.5 font-mono"><span className="text-[var(--j-up)]">{won}</span> · <span className="text-[var(--j-dn)]">{lost}</span></dd></div>
                                            <div><dt className="text-[var(--j-fa)]">Win rate</dt><dd className="mt-0.5 font-mono">{won + lost ? `${Math.round((won / (won + lost)) * 100)}%` : "–"}</dd></div>
                                        </dl>
                                    ) : (
                                        <p className="mt-2 text-[12.5px] text-[var(--j-fa)]">No trade closed this month.</p>
                                    )}
                                </>
                            );
                        })()}
                    </div>}
                </Module>
            </div>

            {/* 3b. The trade on its chart, beside the trades of the month */}
            {!framed && desk && (
                <TradeDesk trades={monthDesc} current={desk} sample={sample} money={(n) => money(n)} tone={tone} strategyOf={strategyOf} onOpen={(t) => setDetail({ kind: "closed", trade: t })} onPick={pickTrade} />
            )}

            {/* On a phone the public page stops at the calendar and the day; the whole journal is one tap away. */}
            <div className={framed ? "max-lg:hidden" : ""}>
            {/* 1b. Score and findings */}
            {inRange.length > 0 && (
                <Module label="Alture Score" className="!py-0 mt-1">
                    <ScoreCard score={score} insights={insights} count={inRange.length} />
                </Module>
            )}

            {/* 2. Months */}
            <div className="mt-1">
                <Module label="By month" className="flex flex-col p-5">
                    <div className="flex items-baseline justify-between">
                        <h2 className="!text-[16px] !font-medium !text-[var(--j-ink)]">By month</h2>
                        <span className="text-[12.5px] text-[var(--j-fa)]">Choose a month to filter</span>
                    </div>
                    {months.length ? (
                        <div className="mt-4 flex flex-1 items-stretch gap-2" style={{ minHeight: 200 }}>
                            {months.map((mo) => {
                                const inside = mo.list.some((t) => t.closedAt >= range.from && t.closedAt < range.to);
                                const h = (Math.abs(mo.total) / monthMax) * 100;
                                return (
                                    <button key={`${mo.y}-${mo.m}`} type="button" onClick={() => pickMonth(mo.y, mo.m)} title={`${MONTHS[mo.m]} ${mo.y}: ${money(mo.total)} over ${mo.list.length} trades`} className="group flex min-w-0 flex-1 flex-col items-center">
                                        <span className={`font-mono text-[11.5px] ${tone(mo.total)}`}>{axisMoney(mo.total)}</span>
                                        <span className="relative mt-1.5 flex w-full flex-1 items-end justify-center">
                                            <span className="w-full max-w-[64px] rounded-[2px] transition-all group-hover:opacity-80" style={{ height: `${Math.max(3, h)}%`, background: mo.total >= 0 ? (inside ? "var(--j-up)" : "var(--j-upsoft)") : inside ? "var(--j-dn)" : "var(--j-dnbg)" }} />
                                        </span>
                                        <span className={`mt-2 text-[12px] ${inside ? "text-[var(--j-ink)]" : "text-[var(--j-mu)]"}`}>{MONTHS[mo.m].slice(0, 3)}</span>
                                        <span className="text-[11px] text-[var(--j-fa)]">{mo.list.length} trades</span>
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="mt-6 text-sm text-[var(--j-mu)]">Months appear with your first trade.</p>
                    )}

                </Module>
            </div>

            {/* 4. History and 5. analysis */}
            <div className="mt-1 grid grid-cols-1 gap-1 xl:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]">
                <Module label="Trades" className="p-5">
                    <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2 text-[13px]">
                        <h2 className="mr-2 !text-[16px] !font-medium !text-[var(--j-ink)]">Trades</h2>
                        {(
                            [
                                ["all", "All"],
                                ["wins", "Wins"],
                                ["losses", "Losses"],
                                ["long", "Long"],
                                ["short", "Short"],
                            ] as const
                        ).map(([id, text]) => (
                            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} className={filter === id ? "pb-0.5 text-[var(--j-ink)]" : `pb-0.5 ${quiet}`}>
                                {text}
                            </button>
                        ))}
                        {strategies.length > 0 && (
                            <label className="flex items-baseline gap-1.5 text-[var(--j-mu)]">
                                Strategy
                                <select value={strategy ?? ""} onChange={(e) => setStrategy(e.target.value || null)} className="!w-auto !border-0 !bg-transparent !p-0 !text-[13px] !text-[var(--j-ink)]">
                                    <option value="">All</option>
                                    {strategies.map((s) => (
                                        <option key={s} value={s}>
                                            {s}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        )}
                        <span className="ml-auto text-[var(--j-fa)]">
                            {history.length} {history.length === 1 ? "trade" : "trades"}
                            {day ? ` on ${shortDay(startOfDay(day))}` : ""}
                        </span>
                    </div>
                    <div className="mt-3">
                        {history.length === 0 ? (
                            <p className="py-10 text-center text-sm text-[var(--j-mu)]">{day ? "No trade closed on this day." : inRange.length ? "No trade matches these filters." : "No trade in this period."}</p>
                        ) : (
                            history.slice(0, shown).map((t) => {
                                const r = reviews[t.id];
                                const isOpen = open === t.id;
                                const facts: [string, string, string?][] = [
                                    ["Entry → exit", `${price(t.entryPrice)} → ${price(t.exitPrice)}`, "mono"],
                                    ["Size", `${t.quantity} ${asset(t.instrument)}${t.leverage > 1 ? ` · ${t.leverage}x` : ""}`],
                                    ["Net · fees", `${money(t.profitLoss)} · ${plain(t.fee)}`, "mono"],
                                ];
                                if (held(t)) facts.push(["Held", held(t)!]);
                                if (t.rulesFollowed !== undefined) facts.push(["Plan followed", t.rulesFollowed ? "Yes" : "No"]);
                                const missing = [!r?.rating && "rating", !strategyOf(t) && "strategy", !(r?.notes || t.reflection) && "note"].filter(Boolean) as string[];
                                return (
                                    <div key={t.id} className={`border-t border-[var(--j-line)] first:border-t-0 ${isOpen ? "pb-4" : ""}`}>
                                        <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : t.id)} className="grid w-full grid-cols-[3.4rem_minmax(0,1fr)_auto] items-center gap-2 py-3 text-left text-[14px] sm:grid-cols-[4.5rem_minmax(0,1fr)_5rem_7rem] sm:gap-3">
                                            <span className="font-mono text-[12.5px] text-[var(--j-mu)]">{shortDay(t.closedAt)}</span>
                                            <span className="truncate">
                                                {asset(t.instrument)} <span className="text-[var(--j-mu)]">{t.direction.toLowerCase()}{strategyOf(t) ? ` · ${strategyOf(t)}` : ""}</span>
                                            </span>
                                            <span className="hidden text-[12px] tracking-[0.12em] text-[var(--j-fa)] sm:block">{r?.rating ? "★".repeat(r.rating) : ""}</span>
                                            <span className={`text-right font-mono ${tone(t.profitLoss)}`}>{money(t.profitLoss)}</span>
                                        </button>
                                        {isOpen && (
                                            <div className="cockpit-rise rounded-xl bg-[var(--j-s2)] p-4">
                                                <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
                                                    <div className="self-start overflow-hidden rounded-[4px] bg-[#0f1113]">
                                                        <TradeRecap trade={t} sample={sample} bare />
                                                    </div>
                                                    <dl className="text-[13px]">
                                                        {facts.map(([k, v, f]) => (
                                                            <div key={k} className="flex justify-between gap-4 py-1.5">
                                                                <dt className="text-[var(--j-mu)]">{k}</dt>
                                                                <dd className={`text-right ${f ? "font-mono" : ""} ${v === "Yes" ? "text-[var(--j-up)]" : v === "No" ? "text-[var(--j-dn)]" : ""}`}>{v}</dd>
                                                            </div>
                                                        ))}
                                                        {strategyOf(t) && (
                                                            <div className="flex justify-between gap-4 py-1.5">
                                                                <dt className="text-[var(--j-mu)]">Strategy</dt>
                                                                <dd>{strategyOf(t)}</dd>
                                                            </div>
                                                        )}
                                                        {r?.rating && (
                                                            <div className="flex justify-between gap-4 py-1.5">
                                                                <dt className="text-[var(--j-mu)]">Execution</dt>
                                                                <dd className="tracking-[0.1em]">{"★".repeat(r.rating) + "☆".repeat(5 - r.rating)}</dd>
                                                            </div>
                                                        )}
                                                    </dl>
                                                </div>
                                                {(r?.confluences?.length || r?.tags?.length) && (
                                                    <p className="mt-3 flex flex-wrap gap-1.5">
                                                        {[...(r?.confluences ?? []), ...(r?.tags ?? [])].map((c) => (
                                                            <span key={c} className="rounded-md bg-[var(--j-s1)] px-2 py-0.5 text-[12px]">
                                                                {c}
                                                            </span>
                                                        ))}
                                                    </p>
                                                )}
                                                {(r?.notes || t.reflection) && <p className="mt-3 text-[14px] leading-relaxed">“{r?.notes || t.reflection}”</p>}
                                                <p className="mt-3 flex flex-wrap items-baseline justify-between gap-3 text-[12.5px]">
                                                    <span className="text-[var(--j-fa)]">{missing.length ? `Not recorded yet: ${missing.join(", ")}.` : ""}</span>
                                                    <span className="flex flex-wrap items-baseline gap-4">
                                                        {reviewable && ownIds.has(t.id) && (
                                                            removing === t.id ? (
                                                                <span className="flex items-baseline gap-3">
                                                                    <span className="text-[var(--j-mu)]">Delete this trade?</span>
                                                                    <button type="button" onClick={() => { setRecorded((list) => list.filter((x) => x.id !== t.id)); setRemoving(null); setOpen(null); }} className="text-[var(--j-dn)]">
                                                                        Delete
                                                                    </button>
                                                                    <button type="button" onClick={() => setRemoving(null)} className={quiet}>
                                                                        Keep
                                                                    </button>
                                                                </span>
                                                            ) : (
                                                                <>
                                                                    <button type="button" onClick={() => setEditing(t)} className={quiet}>
                                                                        Edit
                                                                    </button>
                                                                    <button type="button" onClick={() => setRemoving(t.id)} className={quiet}>
                                                                        Delete
                                                                    </button>
                                                                </>
                                                            )
                                                        )}
                                                        <button type="button" onClick={() => setDetail({ kind: "closed", trade: t })} className={quiet}>
                                                            {reviewable ? "Review this trade →" : "Open the full trade →"}
                                                        </button>
                                                    </span>
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                        {history.length > shown && (
                            <button type="button" onClick={() => setShown(shown + 20)} className={`mt-3 text-[13px] ${quiet}`}>
                                Show {Math.min(20, history.length - shown)} more
                            </button>
                        )}
                    </div>
                </Module>

                <Module label="Analysis" className="p-5 xl:sticky xl:top-[66px] xl:self-start">
                    <h2 className="!text-[16px] !font-medium !text-[var(--j-ink)]">Analysis</h2>
                    <p className="mt-1 text-[12.5px] text-[var(--j-mu)]">{day ? longDay(day) : range.label}</p>
                    {scope.length === 0 ? (
                        <p className="mt-4 text-sm text-[var(--j-mu)]">Nothing to analyse in this selection.</p>
                    ) : (
                        <div className="mt-2 divide-y divide-[var(--j-line)]">
                            <dl className="grid grid-cols-3 gap-x-4 gap-y-3 py-3.5 text-[13px]">
                                {(
                                    [
                                        ...(edge.expectancyR !== null ? [["Expectancy", `${edge.expectancyR >= 0 ? "+" : ""}${edge.expectancyR.toFixed(2)} R`, tone(edge.expectancyR), "What each trade earned on average, in units of the risk taken."]] : []),
                                        ["Best win streak", `${edge.bestWin}`, "", "Most winning trades in a row."],
                                        ["Worst loss streak", `${edge.bestLoss}`, "", "Most losing trades in a row."],
                                        ["Current streak", edge.current === 0 ? "—" : `${Math.abs(edge.current)} ${edge.current > 0 ? "won" : "lost"}`, edge.current > 0 ? "text-[var(--j-up)]" : edge.current < 0 ? "text-[var(--j-dn)]" : "", "Where the latest trades of this selection stand."],
                                    ] as [string, string, string, string][]
                                ).map(([term, value, color, hint]) => (
                                    <div key={term} className="min-w-0">
                                        <dt className="text-[12px] text-[var(--j-mu)]" title={hint}>{term}</dt>
                                        <dd className={`mt-0.5 font-mono tabular-nums ${color}`}>{value}</dd>
                                    </div>
                                ))}
                            </dl>
                            {(() => {
                                const views = (
                                    [
                                        ["Strategy", byStrategy],
                                        ["Side", bySide],
                                        ["Asset", byAsset],
                                        ["Weekday", byWeekday],
                                        ["Session", bySession],
                                        ["Rating", byRating],
                                    ] as const
                                ).filter(([, rows]) => rows.length);
                                const current = views.find(([title]) => title === lens) ?? views[0];
                                if (!current) return null;
                                return (
                                    <div className="py-3.5">
                                        <div className="flex flex-wrap gap-1 rounded-lg bg-[var(--j-s2)] p-0.5 text-[12px]" role="tablist" aria-label="Analyse by">
                                            {views.map(([title]) => (
                                                <button key={title} type="button" role="tab" aria-selected={current[0] === title} onClick={() => setLens(title)} className={`flex-1 rounded-md px-2 py-1 transition-colors ${current[0] === title ? "bg-[var(--j-active)] text-[var(--j-activeink)]" : "text-[var(--j-mu)] hover:text-[var(--j-ink)]"}`}>
                                                    {title}
                                                </button>
                                            ))}
                                        </div>
                                        {current[0] === "Session" && <p className="mt-2 text-[11.5px] text-[var(--j-fa)]">Session of entry, UTC</p>}
                                        <Bars rows={current[1] as Group[]} />
                                    </div>
                                );
                            })()}
                        </div>
                    )}
                </Module>
            </div>

            {reviewable && (
                <Module className="mt-4 p-1">
                    <Strategies />
                </Module>
            )}
            </div>

            {sharing && <ShareMonth monthLabel={`${MONTHS[cal.m]} ${cal.y}`} monthShort={MONTHS[cal.m].slice(0, 3)} year={cal.y} month={cal.m} trades={calTrades} initialDay={day ? Number(day.slice(8)) : null} sample={sample} onClose={() => setSharing(false)} />}
            {editing && <TradeForm colours={vars} trade={editing === "new" ? undefined : editing} onSave={saveTrade} onClose={() => setEditing(null)} />}
            {importing && <FileImport onClose={() => setImporting(false)} />}
            {detail && <TradeDetails detail={detail} onClose={() => setDetail(null)} reviewable={reviewable} colours={vars} masked={hidden} />}
        </div>
    );
};

const JournalStudio = (props: Props) => <JournalFrench><Studio {...props} /></JournalFrench>;

export default JournalStudio;
