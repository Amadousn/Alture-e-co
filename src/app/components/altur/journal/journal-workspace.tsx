"use client";

// The public Journal page's two product scenes:
// - AccountWorkspace: the real Journal (JournalStudio) inside a workspace window, with
//   the sample accounts on the left. Switching account reloads the Journal with that
//   account's trades; "All accounts" is the consolidated view the Journal really builds.
// - ImportDemo: how trades get in, by method, with the sample trades arriving in order.

import { DEMO_OPEN } from "@/utils/launch";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useTr } from "@/app/i18n/page-copy";
import JournalFrench from "@/app/i18n/journal-french";
import type { ClosedTrade } from "@/utils/bybit";
import JournalDemo, { SAMPLE_ACCOUNTS, SampleAccount, accountOf, useSample } from "./journal-demo";

const UP = "#4DD0E1";
const DN = "#E955A8";
const usd = (v: number, d = 0) => `${v < 0 ? "−" : "+"}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })}`;
const ownerOf = (t: ClosedTrade): SampleAccount => (t.id.startsWith("prop-") ? "prop" : accountOf(Number(t.id.slice(7))));
const SOURCE: Record<SampleAccount, string> = { main: "API · read-only", sub: "API · read-only", prop: "File import" };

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
        <JournalFrench><div className="glow-panel glow-soft overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)]">
                {/* Accounts */}
                <nav aria-label="Accounts" className="min-w-0">
                    <p className="flex items-baseline justify-between px-5 pt-4 text-[13px] text-white/45 lg:px-6 lg:pt-6"><span className="text-white/80">Accounts</span><span>Sample data</span></p>
                    <ul className="flex gap-1 overflow-x-auto p-2 [scrollbar-width:none] lg:block lg:space-y-1 lg:p-3">
                        {rows.map(([id, name, src]) => {
                            const on = account === id;
                            const v = totals[id];
                            return (
                                <li key={id} className="flex-shrink-0">
                                    <button type="button" aria-pressed={on} onClick={() => setAccount(id)} className={`relative w-[12.5rem] px-3 py-2.5 text-left transition-opacity lg:w-full ${on ? "" : "opacity-45 hover:opacity-90"}`}>
                                        <span className="flex items-center gap-2 font-logo text-[17px] font-light text-white">
                                            <span className="truncate">{name}</span>
                                        </span>
                                        <span className="mt-1 flex items-center justify-between text-[11px]">
                                            <span className="text-white/35">{src}</span>
                                            {all && <span className="tabular-nums" style={{ color: v.pnl >= 0 ? UP : DN }}>{usd(v.pnl)}</span>}
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                        <li className="flex-shrink-0">
                            <div className="w-[12.5rem] px-3 py-2.5 text-[13px] text-white/50 lg:mt-2 lg:w-full">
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
                    {DEMO_OPEN && <Link href="/alturelock/demo/journal" className="mx-4 mb-6 block rounded-full bg-white py-3.5 text-center text-[15px] font-medium text-black lg:hidden">Open the whole journal</Link>}
                </div>
            </div>
        </div></JournalFrench>
    );
};

// ---------- How trades get in ----------

type Method = "api" | "file" | "hand";
const METHODS: { id: Method; label: string; line: string; sources: { name: string }[] }[] = [
    { id: "api", label: "API connection", line: "Paste a read-only key and press Sync now. Your closed trades arrive with their fees, sizes and times.", sources: [{ name: "Bybit" }, { name: "Binance" }, { name: "OKX" }, { name: "Hyperliquid" }] },
    { id: "file", label: "File import", line: "Download your history from the platform and drop the file in. Prop firm accounts on Tradovate or MetaTrader 5 work too.", sources: [{ name: "Tradovate" }, { name: "MetaTrader 5" }, { name: "Interactive Brokers" }] },
    { id: "hand", label: "Manual entry", line: "Type the trade: entry, exit, size and fees. It joins the same calendar.", sources: [{ name: "Any other platform or broker" }] },
];

export const ImportDemo = () => {
    const [method, setMethod] = useState<Method>("api");
    // A Tradovate file brings futures; an exchange key brings crypto.
    const crypto = useSample();
    const futures = useSample("prop");
    const data = method === "file" ? futures : crypto;
    const [run, setRun] = useState(0);
    const [shown, setShown] = useState(0);
    const m = METHODS.find((x) => x.id === method)!;
    const rows = useMemo(() => (data ? data.trades.filter((t) => (ownerOf(t) === "prop") === (method === "file")).sort((a, b) => a.closedAt - b.closedAt).slice(-7) : []), [data, method]);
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
    const tr = useTr();
    return (
        <div className="grid grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
                <div role="tablist" aria-label={tr("How trades get in")} className="flex flex-col items-start gap-3">
                    {METHODS.map((x) => (
                        <button key={x.id} type="button" role="tab" aria-selected={method === x.id} onClick={() => { setMethod(x.id); setRun((r) => r + 1); }} className={`text-left font-logo text-[26px] font-light leading-tight transition-colors md:text-[32px] ${method === x.id ? "text-white" : "text-white/35 hover:text-white/75"}`}>{tr(x.label)}</button>
                    ))}
                </div>
                <div key={method} style={{ animation: "jp-in .35s both" }}>
                    <p className="mt-8 max-w-md text-[16px] leading-relaxed text-white/65">{tr(m.line)}</p>
                    <p className="mt-5 max-w-md text-[16px] leading-relaxed text-white">{m.sources.map((s) => tr(s.name)).join(", ")}.</p>
                </div>
            </div>
            <div className="lg:col-span-7">
                <ul className="min-h-[300px] space-y-4">
                    {rows.slice(0, shown).map((t) => (
                        <li key={`${method}${run}${t.id}`} className="flex items-baseline justify-between gap-4" style={{ animation: "jp-in .35s both" }}>
                            <span className="min-w-0">
                                <span className="font-logo text-[19px] font-light text-white md:text-[21px]">{t.instrument.replace(/USDT$/, "")}</span>
                                <span className="ml-3 text-[13.5px] text-white/45">{tr(t.direction)}, {new Date(t.closedAt).toLocaleString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}</span>
                            </span>
                            <span className="shrink-0 font-logo text-[19px] font-light tabular-nums md:text-[21px]" style={{ color: t.profitLoss >= 0 ? UP : DN }}>{usd(t.profitLoss, 2)}</span>
                        </li>
                    ))}
                </ul>
                <p className="mt-6 text-[12px] text-white/40">{tr("Sample trades arriving in the Journal.")}</p>
            </div>
        </div>
    );
};
