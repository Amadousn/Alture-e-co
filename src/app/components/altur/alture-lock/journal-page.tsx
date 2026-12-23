"use client";

import Link from "next/link";
import { ScoreReveal, ShareStage, Compare } from "@/app/components/altur/journal/journal-cinema";
import { AccountWorkspace, ImportDemo } from "@/app/components/altur/journal/journal-workspace";
import { useState } from "react";
import { PLANS } from "./product-page";
import { useTr } from "@/app/i18n/page-copy";
import PlanButton from "./plan-button";
import { LOGIN_OPEN } from "@/utils/launch";
import { BrandMark } from "@/app/components/altur/brand/brand-marks";

const label = "mb-5 text-[11px] uppercase tracking-[0.14em] text-accent";
const heading = "!text-3xl md:!text-[40px] md:!leading-[1.1] text-white";
const body = "text-[15px] md:text-base leading-relaxed text-white/60";

// What comes in the Journal plan, against the Free plan.
const ROWS: [string, boolean][] = [
    ["P&L calendar with weekly totals", true],
    ["Equity, drawdown and daily P&L charts", true],
    ["Read-only exchange sync, one click", false],
    ["Unlimited strategies", false],
    ["Trade review on the real candles", false],
    ["Analysis by setup, day and session", false],
    ["Backtesting on real market history", false],
    ["A score that explains itself in words", false],
];

// Exchanges with a live, read-only connection today. Files and hand entry cover the rest.
const EXCHANGES: { id: string; name: string; logo: "mark" | "png"; how: string }[] = [
    { id: "bybit", name: "Bybit", logo: "mark", how: "Create a read-only API key in Bybit and paste it here." },
    { id: "binance", name: "Binance", logo: "mark", how: "Create a key with only Enable Reading ticked, then paste it here." },
    { id: "okx", name: "OKX", logo: "mark", how: "Create a Read only key, then paste the key, secret and passphrase." },
    { id: "hyperliquid", name: "Hyperliquid", logo: "png", how: "Paste the wallet address you trade with. No key, nothing to sign." },
];

const Logo = ({ x, size = "h-7 w-7" }: { x: (typeof EXCHANGES)[number]; size?: string }) =>
    x.logo === "mark" ? <BrandMark name={x.id} className={size} /> : <img src={`/images/brokers/${x.id}.png`} alt="" className={`${size} rounded-sm object-contain`} />;

// Pick an exchange, see the three steps. Nothing is connected from this page.
// Every way trades get in, grouped by how. Only sources the journal actually reads are listed as imports.
const SOURCE_GROUPS: { title: string; note: string; items: [string, string][] }[] = [
    { title: "API connection", note: "A key the journal only reads with. Press Sync now to bring in new trades.", items: [["Bybit", "Crypto"], ["Binance", "Crypto"], ["OKX", "Crypto"], ["Hyperliquid", "Crypto"], ["TopstepX", "Futures"]] },
    {
        title: "File import",
        note: "Download the history from the platform, drop the file in.",
        items: [
            ["MetaTrader 5", "Forex, indices, CFDs · HTML report"],
            ["Prop firms on MetaTrader 5", "Such as FTMO, FundedNext, The5ers"],
            ["Tradovate", "Futures · Performance CSV"],
            ["Prop firms on Tradovate", "Such as Lucid, Apex, Topstep, Take Profit Trader"],
            ["Interactive Brokers", "Stocks, ETFs, forex · Activity CSV"],
        ],
    },
    { title: "By hand", note: "Any other platform or broker.", items: [["Any platform", "Enter the trade: entry, exit, size, fees"]] },
];

const Sources = () => {
    const [open, setOpen] = useState(false);
    return (
        <div className="mt-6 overflow-hidden rounded-[10px] border border-white/10">
            <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between px-5 py-4 text-left text-[14px] text-white transition-colors hover:bg-white/[0.03] md:px-6">
                <span>Every accepted source <span className="text-white/40">· automatic, file import, by hand</span></span>
                <span aria-hidden="true" className={`text-xl leading-none text-[#4DD0E1] transition-transform duration-300 ${open ? "rotate-45" : ""}`}>+</span>
            </button>
            {open && (
                <div className="max-h-[360px] overflow-y-auto border-t border-white/10">
                    {SOURCE_GROUPS.map((g) => (
                        <div key={g.title} className="border-b border-white/[0.06] px-5 py-4 last:border-0 md:px-6">
                            <p className="text-[11px] uppercase tracking-[0.14em] text-white/40">{g.title} <span className="normal-case tracking-normal text-white/30">· {g.note}</span></p>
                            <ul className="mt-3 space-y-2.5">
                                {g.items.map(([name, what]) => (
                                    <li key={name} className="flex flex-wrap items-baseline justify-between gap-x-4 text-[14px]">
                                        <span className="text-white/85">{name}</span>
                                        <span className="text-[12.5px] text-white/45">{what}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const Connect = () => {
    const [pick, setPick] = useState(0);
    const x = EXCHANGES[pick];
    const steps = [
        ["Connect", x.how],
        ["Sync", "Press Sync now. Your closed trades come in with fees, sizes and times. Nothing to type."],
        ["Read", "The calendar, the charts and the Alture Score fill in. Sync again for your new trades."],
    ];
    return (
        <section className="bg-black !py-16 md:!py-24">
            <div className="container mx-auto max-w-7xl px-4 md:px-6">
                <div className="grid gap-x-14 gap-y-10 lg:grid-cols-12">
                    <div className="lg:col-span-5">
                        <p className={label}>Connect your exchange</p>
                        <h2 className={heading}>Automatic. In two minutes.</h2>
                        <p className={`mt-6 ${body}`}>Connect once with a read-only key and every trade is journaled for you. A read-only key cannot place an order, move funds or withdraw.</p>
                        <p className="mt-4 text-sm text-white/40">MetaTrader 5, Tradovate and Interactive Brokers: import the history file, prop firm accounts included. Anything else: enter trades by hand.</p>
                    </div>
                    <div className="lg:col-span-7">
                        <div role="tablist" aria-label="Exchanges" className="grid grid-cols-5 gap-px overflow-hidden rounded-[10px] border border-white/10 bg-white/10">
                            {EXCHANGES.map((e, i) => (
                                <button key={e.id} role="tab" aria-selected={i === pick} type="button" onClick={() => setPick(i)} className={`flex flex-col items-center gap-2 px-2 py-5 text-[12px] transition-colors ${i === pick ? "bg-white/[0.07] text-white" : "bg-black text-white/45 hover:text-white"}`}>
                                    <Logo x={e} />
                                    <span className="truncate">{e.name}</span>
                                </button>
                            ))}
                        </div>
                        <ol key={x.id} className="mt-6 space-y-px overflow-hidden rounded-[10px] border border-white/10 bg-white/10">
                            {steps.map(([t, d], i) => (
                                <li key={t} className="flex gap-5 bg-black p-5 md:p-6" style={{ animation: `jp-in .5s ${i * 0.12}s both` }}>
                                    <span className="font-sans font-medium text-sm tabular-nums text-[#4DD0E1]">{i + 1}</span>
                                    <span>
                                        <span className="block text-[15px] text-white">{t}</span>
                                        <span className="mt-1 block text-[13.5px] leading-relaxed text-white/50">{d}</span>
                                    </span>
                                </li>
                            ))}
                        </ol>
                        <Sources />
                        <style>{`@keyframes jp-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion: reduce){[style*=jp-in]{animation:none!important}}`}</style>
                    </div>
                </div>
            </div>
        </section>
    );
};

// Named journals, from their own pricing pages only.
// Checked 12 November 2026. Only what their pages state is written here.
const RIVALS: { name: string; price: string; more: string }[] = [
    { name: "TradeZella", price: "$35 · $59 · $99", more: "Trade replay from Pro ($59). Unlimited accounts only on Ultra ($99)." },
    { name: "Tradervue", price: "$29.95 · $49.95", more: "Exit analysis and fees support only on Gold ($49.95)." },
    { name: "Tradespad", price: "$0 · $19 · $29", more: "Auto-sync only on paid plans. Unlimited accounts and strategies only on Pro ($29)." },
    { name: "Edgewonk", price: "$35", more: "One plan, every feature included." },
];

const Mark = ({ on }: { on: boolean }) => (on ? <span className="text-[#4DD0E1]">✓</span> : <span className="text-white/25">—</span>);

const JournalPage = () => {
    const tr = useTr();
    const free = PLANS.find((p) => p.name === "Free")!;
    const journal = PLANS.find((p) => p.name === "Journal")!;
    const full = PLANS.find((p) => p.name === "AltureLock")!;
    return (
        <div className="bg-black">
            <style>{`@keyframes jp-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion: reduce){[style*=jp-in]{animation:none!important}}`}</style>

            {/* 1. The name, one way in, and the real Journal straight under it */}
            <section className="bg-black !pb-2 !pt-28 md:!pb-4 md:!pt-32">
                <div className="container mx-auto max-w-3xl px-4 text-center md:px-6">
                    <h1 className="font-logo !text-5xl !font-extralight !leading-[0.95] !tracking-[-0.02em] text-white sm:!text-6xl lg:!text-[80px]">Alture <span className="font-normal">Journal</span></h1>
                    <p className="mx-auto mt-7 max-w-xl text-[15px] leading-relaxed text-white/60 md:text-base">{tr("Every decision leaves a trace. Turn your trading history into a clearer understanding of your performance.")}</p>
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
                        <Link href="/alturelock/login?mode=signup" className="rounded-full bg-white px-6 py-3.5 text-sm font-medium text-black transition hover:bg-white/85">{tr("Create your free account")} →</Link>
                        <a href="#accounts" className="text-sm font-medium text-white/75 transition hover:text-white">{tr("Explore the Journal")} ↓</a>
                    </div>
                </div>
            </section>

            {/* 2. The real Journal, with its accounts */}
            <section id="accounts" className="scroll-mt-24 border-t border-white/[0.06] bg-black !pb-14 !pt-10 md:!pb-20 md:!pt-12">
                <div className="mx-auto max-w-[1440px] px-4 md:px-6">
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h2 className="font-logo !text-[36px] md:!text-[52px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">{tr("One Journal. Multiple accounts.")}<br /><span className="font-normal">{tr("Complete visibility.")}</span></h2>
                        </div>
                        <ul className="grid grid-cols-3 gap-px overflow-hidden rounded-md border border-white/10 bg-white/10 text-[12px]">
                            <li className="bg-black px-3 py-2.5"><span className="block text-white/40">{tr("Free")}</span><span className="text-white">{tr("Trades by hand")}</span></li>
                            <li className="bg-black px-3 py-2.5"><span className="block text-white/40">Journal · ${journal.monthly}</span><span className="text-white">{tr("1 connection")}</span></li>
                            <li className="bg-[#06191c] px-3 py-2.5"><span className="block text-[#4DD0E1]">AltureLock · ${full.monthly}</span><span className="text-white">{tr("Unlimited connections")}</span></li>
                        </ul>
                    </div>
                    <AccountWorkspace />
                    <p className="mt-3 text-[12px] text-white/35">{tr("The real Journal, on sample trades. Switch account on the left, or keep All accounts for the consolidated view. Click a day, open a trade.")}</p>
                </div>
            </section>

            {/* 1. Connect or import */}
            <section id="showcase" className="scroll-mt-24 bg-black !pt-16 md:!pt-24 !pb-14 md:!pb-20">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h2 className="font-logo !text-[36px] md:!text-[52px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">{tr("Your accounts,")}{" "}<span className="font-normal">{tr("in one place.")}</span></h2>
                        </div>
                        <p className="max-w-md text-[14px] text-white/50">{tr("A read-only API key where the exchange offers one. The platform's own history file where it does not. By hand for anything else.")}</p>
                    </div>
                    <ImportDemo />
                </div>
            </section>

            {/* 3. Alture Score */}
            <section className="border-t border-white/[0.06] bg-[#030405] !py-14 md:!py-20">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <h2 className="mb-10 font-logo !text-[36px] md:!text-[52px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">{tr("One number.")}{" "}<span className="font-normal">{tr("Five reasons.")}</span></h2>
                    <ScoreReveal />
                </div>
            </section>

            {/* 4. Share Studio */}
            <section id="share" className="scroll-mt-24 border-t border-white/[0.06] bg-black !py-14 md:!py-20">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <h2 className="mb-10 font-logo !text-[36px] md:!text-[52px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">{tr("Your performance. Your story.")}{" "}<span className="font-normal">{tr("Your brand.")}</span></h2>
                    <ShareStage />
                </div>
            </section>

            {/* 5. Comparison */}
            <section className="border-t border-white/[0.06] bg-black !py-14 md:!py-20">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <h2 className="mb-10 font-logo !text-[36px] md:!text-[52px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">{tr("Compare")}{" "}<span className="font-normal">{tr("before you choose.")}</span></h2>
                    <Compare journal={journal.monthly} full={full.monthly} />
                </div>
            </section>

            {/* 7. Final conversion */}
            <section className="relative overflow-hidden border-t border-white/10 bg-black !py-20 md:!py-28">
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-[radial-gradient(50%_60%_at_50%_100%,rgba(77,208,225,0.10),transparent_70%)]" />
                <div className="container relative mx-auto max-w-7xl px-4 text-center md:px-6">
                    <h2 className="font-logo !text-[36px] md:!text-[52px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">{tr("Read your")}{" "}<span className="font-normal">{tr("own story.")}</span></h2>
                    <p className="mx-auto mt-6 max-w-lg text-[15px] text-white/55">{tr("The Journal is free with an account. Connect your exchange or add your trades, and see your own performance.")}</p>
                    <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                        <Link href="/alturelock/login?mode=signup" className="inline-flex items-center gap-3 rounded-full bg-white px-7 py-3.5 text-sm font-medium text-black transition-colors hover:bg-[#e4e4e8]">{tr("Create your free account")}</Link>
                        <Link href="/alturelock/login" className="border-b border-white/25 pb-0.5 text-sm text-white/70 transition-colors hover:border-white hover:text-white">{tr("Log in")}</Link>
                    </div>
                    <p className="mt-8 text-[12.5px] text-white/40">{tr("Read-only exchange sync and trade review: Journal plan,")} ${journal.monthly}{tr("/month")}. {tr("Journal, Terminal and two premium indicators: AltureLock,")} ${full.monthly}{tr("/month")}.</p>
                </div>
            </section>
        </div>
    );
};

export default JournalPage;
