"use client";

// The public Journal page's two product scenes:
// - AccountWorkspace: the real Journal (JournalStudio) inside a workspace window, with
//   the sample accounts on the left. Switching account reloads the Journal with that
//   account's trades; "All accounts" is the consolidated view the Journal really builds.
// - ImportDemo: how trades get in, by method, with the sample trades arriving in order.

import { useEffect, useMemo, useState } from "react";
import type { ClosedTrade } from "@/utils/bybit";
import JournalDemo, { SAMPLE_ACCOUNTS, SampleAccount, accountOf, useSample } from "./journal-demo";
import { BrandMark } from "@/app/components/altur/brand/brand-marks";

const UP = "#4DD0E1";
const DN = "#E955A8";
const usd = (v: number, d = 0) => `${v < 0 ? "−" : "+"}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })}`;
const ownerOf = (t: ClosedTrade): SampleAccount => (t.id.startsWith("prop-") ? "prop" : accountOf(Number(t.id.slice(7))));
const SOURCE: Record<SampleAccount, string> = { main: "API · read-only", sub: "API · read-only", prop: "File import · Tradovate CSV" };

export const AccountWorkspace = () => {
    const all = useSample();
    const [account, setAccount] = useState<"all" | SampleAccount>("all");
    const totals = useMemo(() => {
        const out = { all: { pnl: 0, n: 0 }, main: { pnl: 0, n: 0 }, sub: { pnl: 0, n: 0 }, prop: { pnl: 0, n: 0 } };
        for (const t of all?.trades ?? []) {
            const k = ownerOf(t);
            out[k].pnl += t.profitLoss; out[k].n++;
            out.all.pnl += t.profitLoss; out.all.n++;
        }
        return out;
    }, [all]);
    const rows: ["all" | SampleAccount, string, string][] = [["all", "All accounts", "Consolidated"], ...SAMPLE_ACCOUNTS.map((a) => [a.id, a.name, SOURCE[a.id]] as ["all" | SampleAccount, string, string])];
    return (
        <div className="overflow-hidden rounded-[14px] border border-white/10 bg-[#07070a] shadow-[0_40px_120px_rgba(0,0,0,0.6)]">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2.5">
                <div className="flex gap-1.5" aria-hidden="true">{[0, 1, 2].map((i) => <span key={i} className="h-2.5 w-2.5 rounded-full bg-white/10" />)}</div>
                <span className="text-[11.5px] text-white/40">AltureLock · Journal</span>
                <span className="text-[10.5px] uppercase tracking-[0.18em] text-white/30">Sample data</span>
            </div>
            <div className="grid lg:grid-cols-[240px_minmax(0,1fr)]">
                {/* Accounts */}
                <nav aria-label="Accounts" className="border-b border-white/[0.07] lg:border-b-0 lg:border-r">
                    <p className="hidden px-4 pt-4 text-[10.5px] uppercase tracking-[0.18em] text-white/35 lg:block">Accounts</p>
                    <ul className="flex gap-1 overflow-x-auto p-2 [scrollbar-width:none] lg:block lg:space-y-1 lg:p-3">
                        {rows.map(([id, name, src]) => {
                            const on = account === id;
                            const v = totals[id];
                            return (
                                <li key={id} className="flex-shrink-0">
                                    <button type="button" aria-pressed={on} onClick={() => setAccount(id)} className={`relative w-[12.5rem] rounded-md px-3 py-2.5 text-left transition-colors lg:w-full ${on ? "bg-white/[0.08]" : "hover:bg-white/[0.04]"}`}>
                                        {on && <span className="absolute inset-y-2 left-0 w-[2px] rounded-full bg-[#4DD0E1]" />}
                                        <span className="flex items-center gap-2 text-[13px] text-white">
                                            {id === "main" || id === "sub" ? <BrandMark name="bybit" className="h-4 w-4" /> : <span className="grid h-4 w-4 place-items-center rounded-[3px] bg-white/10 text-[8px] text-white/70">{id === "all" ? "Σ" : "P"}</span>}
                                            <span className="truncate">{name}</span>
                                        </span>
                                        <span className="mt-1 flex items-center justify-between text-[11px]">
                                            <span className="text-white/35">{src}</span>
                                            {all && <span className="font-mono tabular-nums" style={{ color: v.pnl >= 0 ? UP : DN }}>{usd(v.pnl)}</span>}
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                        <li className="flex-shrink-0">
                            <div className="w-[12.5rem] rounded-md border border-dashed border-white/12 px-3 py-2.5 text-[12px] text-white/40 lg:mt-2 lg:w-full">
                                + Add an account
                                <span className="mt-0.5 block text-[10.5px] text-white/30">Unlimited on AltureLock</span>
                            </div>
                        </li>
                    </ul>
                </nav>
                {/* The real Journal, for the chosen account */}
                <div className="min-w-0">
                    <div key={account} className="lg:max-h-[860px] lg:overflow-y-auto [scrollbar-width:thin]" style={{ animation: "jp-in .45s both" }}>
                        <JournalDemo framed account={account === "all" ? undefined : account} />
                    </div>
                </div>
            </div>
        </div>
    );
};

// ---------- How trades get in ----------

type Method = "api" | "file" | "hand";
const METHODS: { id: Method; label: string; line: string; sources: { name: string; detail: string }[]; steps: [string, string][] }[] = [
    {
        id: "api",
        label: "API connection",
        line: "Press Sync now and your new trades come in.",
        sources: [
            { name: "Bybit", detail: "Read-only API key" },
            { name: "Binance", detail: "Key with only Enable Reading" },
            { name: "OKX", detail: "Read-only key and passphrase" },
            { name: "Hyperliquid", detail: "Wallet address, no key" },
        ],
        steps: [["Connect", "Paste a read-only key. It cannot place an order, move funds or withdraw."], ["Synchronise", "Closed trades arrive with fees, sizes and times."], ["Read", "Calendar, figures and Alture Score update."]],
    },
    {
        id: "file",
        label: "File import",
        line: "Your history, from the platform's own export. Not a live connection.",
        sources: [
            { name: "Tradovate", detail: "Performance CSV · futures" },
            { name: "Topstep, Apex, Lucid, Take Profit Trader", detail: "Accounts traded on Tradovate: export from Tradovate" },
            { name: "MetaTrader 5", detail: "HTML report · forex, indices, CFDs" },
            { name: "FTMO, FundedNext, The5ers", detail: "Accounts traded on MetaTrader 5: export from MT5" },
            { name: "Interactive Brokers", detail: "Activity CSV · stocks, ETFs, forex" },
        ],
        steps: [["Export", "Download the history from the trading platform."], ["Import", "Drop the file in. Trades are read with their fees and times."], ["Read", "Import again later to add new trades."]],
    },
    {
        id: "hand",
        label: "Manual entry",
        line: "Any other platform or broker.",
        sources: [{ name: "Any platform", detail: "Entry, exit, size, fees, time" }],
        steps: [["Enter", "Type the trade: entry, exit, size and fees."], ["Save", "It joins the same calendar and figures."], ["Read", "Same Journal, same analysis."]],
    },
];

export const ImportDemo = () => {
    const data = useSample("main");
    const [method, setMethod] = useState<Method>("api");
    const [run, setRun] = useState(0);
    const [shown, setShown] = useState(0);
    const m = METHODS.find((x) => x.id === method)!;
    const rows = useMemo(() => (data ? [...data.trades].sort((a, b) => a.closedAt - b.closedAt).slice(-6) : []), [data]);
    const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Trades arrive one by one each time a method is chosen.
    useEffect(() => {
        if (!rows.length) return;
        if (reduced) return setShown(rows.length);
        setShown(0);
        let i = 0;
        const id = setInterval(() => { i++; setShown(i); if (i >= rows.length) clearInterval(id); }, 380);
        return () => clearInterval(id);
    }, [rows, run, method, reduced]);
    const step = shown === 0 ? 0 : shown < rows.length ? 1 : 2;
    return (
        <div className="grid gap-px overflow-hidden rounded-[14px] border border-white/10 bg-white/[0.07] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
            <div className="bg-black p-5 md:p-7">
                <div role="tablist" aria-label="How trades get in" className="flex flex-wrap gap-1 rounded-md border border-white/10 p-1">
                    {METHODS.map((x) => (
                        <button key={x.id} type="button" role="tab" aria-selected={method === x.id} onClick={() => { setMethod(x.id); setRun((r) => r + 1); }} className={`flex-1 whitespace-nowrap rounded-sm px-3 py-2 text-[12.5px] transition-colors ${method === x.id ? "bg-white text-black" : "text-white/55 hover:text-white"}`}>{x.label}</button>
                    ))}
                </div>
                <p className="mt-5 text-[14px] text-white/70">{m.line}</p>
                <ul key={method} className="mt-4 divide-y divide-white/[0.07] border-y border-white/[0.07]" style={{ animation: "jp-in .35s both" }}>
                    {m.sources.map((s) => (
                        <li key={s.name} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2.5">
                            <span className="text-[13.5px] text-white">{s.name}</span>
                            <span className="text-[12px] text-white/45">{s.detail}</span>
                        </li>
                    ))}
                </ul>
                {method === "api" && <p className="mt-4 text-[12px] leading-relaxed text-white/40">TopstepX API and Bitget are written and not yet open. Tradovate API access is requested; until then, Tradovate is a file import.</p>}
            </div>
            <div className="bg-[#050507] p-5 md:p-7">
                <ol className="grid grid-cols-3 gap-2">
                    {m.steps.map(([t, d], i) => (
                        <li key={t} className="border-t-2 pt-3 transition-colors duration-500" style={{ borderColor: i <= step ? UP : "rgba(255,255,255,0.1)" }}>
                            <p className={`text-[12.5px] ${i <= step ? "text-white" : "text-white/40"}`}>{i + 1} · {t}</p>
                            <p className="mt-1 hidden text-[11.5px] leading-snug text-white/40 sm:block">{d}</p>
                        </li>
                    ))}
                </ol>
                <div className="mt-6 overflow-hidden rounded-md border border-white/[0.08]">
                    <div className="grid grid-cols-[1fr_auto_auto] gap-3 border-b border-white/[0.08] bg-white/[0.02] px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-white/35 sm:grid-cols-[1fr_auto_auto_auto]">
                        <span>Trade</span><span className="hidden sm:block">Closed</span><span>Fees</span><span className="text-right">P&amp;L</span>
                    </div>
                    <ul className="min-h-[246px]">
                        {rows.slice(0, shown).map((t) => (
                            <li key={`${method}${run}${t.id}`} className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-b border-white/[0.05] px-3 py-2.5 text-[12.5px] last:border-0 sm:grid-cols-[1fr_auto_auto_auto]" style={{ animation: "jp-in .35s both" }}>
                                <span className="truncate text-white">{t.instrument.replace(/USDT$/, "")} <span style={{ color: t.direction === "Long" ? UP : DN }}>{t.direction}</span> <span className="text-white/35">· {t.quantity} @ {t.entryPrice}</span></span>
                                <span className="hidden font-mono text-[11.5px] text-white/45 sm:block">{new Date(t.closedAt).toISOString().slice(5, 16).replace("T", " ")}</span>
                                <span className="font-mono text-[11.5px] text-white/45">${t.fee.toFixed(2)}</span>
                                <span className="text-right font-mono tabular-nums" style={{ color: t.profitLoss >= 0 ? UP : DN }}>{usd(t.profitLoss, 2)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <p className="mt-3 text-[11.5px] text-white/35">{shown >= rows.length && rows.length ? `${rows.length} sample trades in the Journal. The calendar and figures above are built from them.` : "Reading trades…"}</p>
            </div>
        </div>
    );
};
