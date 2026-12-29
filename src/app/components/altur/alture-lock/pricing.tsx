"use client";

import { Fragment, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LOGIN_OPEN, OPENING } from "@/utils/launch";
import { useTr } from "@/app/i18n/page-copy";
import PlanButton from "./plan-button";

// Prices. Only what exists today is listed as included.
export const PLANS = [
    {
        name: "Free",
        monthly: 0,
        yearly: 0,
        text: "Start a journal and see your trading clearly.",
        items: ["Trades entered by hand", "P&L calendar and equity curve", "1 strategy"],
    },
    {
        name: "Journal",
        monthly: 39,
        yearly: 33,
        text: "See what works in your trading, and what costs you.",
        items: ["Your exchange connected, read-only", "Trade review on the real candles", "Unlimited strategies", "Backtesting on real market history"],
    },
    {
        name: "AltureLock",
        monthly: 149,
        yearly: 127,
        text: "The Journal, the Terminal and all our indicators, with your rules watched while you trade.",
        items: ["Your rules checked before the trade", "Daily limits, and alarms while the trade is open", "Unlimited exchange connections", "Volume Profile + VWAP, for every TradingView plan"],
    },
];
export const plan = (name: string) => PLANS.find((p) => p.name === name)!;

// The plan comparison, in plan order: Free, Journal, AltureLock.
type Cell = boolean | string;
const COMPARE: [string, [string, Cell, Cell, Cell][]][] = [
    ["Journal", [
        ["Trades entered by hand, P&L calendar and equity curve", true, true, true],
        ["Read-only exchange connections", "None", "1", "Unlimited"],
        ["Strategies", "1", "Unlimited", "Unlimited"],
        ["Trade review on the real candles", false, true, true],
        ["Backtesting on real market history", false, true, true],
    ]],
    ["Terminal", [
        ["Live charts and order flow", false, false, true],
        ["Position size calculator", false, false, true],
        ["News, economic calendar and live TV", false, false, true],
    ]],
    ["Only in AltureLock", [
        ["Your rules checked before the trade", false, false, true],
        ["Daily limits, and alarms while the trade is open", false, false, true],
        ["All our TradingView indicators", false, false, true],
    ]],
];

const Choose = ({ name, yearly, main = false }: { name: string; yearly: boolean; main?: boolean }) => {
    const tr = useTr();
    const look = `inline-flex items-center justify-center rounded-full px-7 py-3.5 text-sm font-medium transition-colors ${main ? "bg-white text-black hover:bg-[#e4e4e8]" : "bg-white/[0.06] text-white hover:bg-white/[0.12]"}`;
    if (name === "Free" || !LOGIN_OPEN)
        return (
            <Link href={LOGIN_OPEN ? "/alturelock/login?mode=signup" : "/#contact"} className={look}>
                {LOGIN_OPEN ? tr("Start free") : tr(OPENING)}
            </Link>
        );
    return (
        <PlanButton plan={name.toLowerCase()} yearly={yearly} className={look}>
            {tr("Choose")} {tr(name)}
        </PlanButton>
    );
};

const Items = ({ list }: { list: string[] }) => {
    const tr = useTr();
    return (
        <ul className="space-y-2 text-[15px] leading-snug text-white/65">
            {list.map((item) => <li key={item}>{tr(item)}</li>)}
        </ul>
    );
};

// A product as it really looks, its name in our type, and what it costs.
export const Product = ({ src, alt, name, price, per = "", note, href, big = false, position = "left top" }: { src: string; alt: string; name: React.ReactNode; price: string; per?: string; note?: string; href?: string; big?: boolean; position?: string }) => {
    const body = (
        <>
            <span className={`relative block overflow-hidden rounded-lg bg-[#0b0d10] ${big ? "aspect-[16/10]" : "aspect-[16/10]"}`}>
                <Image src={src} alt={alt} fill quality={90} sizes={big ? "(min-width: 1024px) 760px, 100vw" : "(min-width: 1024px) 420px, 100vw"} style={{ objectPosition: position }} className="object-cover" />
            </span>
            <span className={`flex flex-wrap items-baseline justify-between gap-x-5 font-logo text-white ${big ? "mt-5 text-[32px] md:text-[40px]" : "mt-4 text-[23px]"}`}>
                <span className="font-extralight">{name}</span>
                <span className="font-light tabular-nums">{price}{per && <span className="ml-1.5 font-sans text-[13px] text-white/50">{per}</span>}</span>
            </span>
            {note && <span className={`mt-1 block leading-relaxed text-white/55 ${big ? "text-[16px]" : "text-[14px]"}`}>{note}</span>}
        </>
    );
    return href ? <Link href={href} className="group block transition-opacity hover:opacity-85">{body}</Link> : <div>{body}</div>;
};
export const Wordmark = () => <>Alture<span className="font-normal">Lock</span></>;

const SCREENS = {
    AltureLock: { src: "/images/prices/alturelock.jpg", alt: "A Bitcoin trade in AltureLock, with its entry, stop loss and take profit on the chart" },
    Journal: { src: "/images/prices/journal.jpg", alt: "The Journal calendar, with sample trades" },
} as const;
export const screen = (name: keyof typeof SCREENS) => SCREENS[name];

// One plan in words: for the Journal page and for Free, which has no picture of its own.
export const PlanText = ({ name, yearly = false }: { name: string; yearly?: boolean }) => {
    const tr = useTr();
    const p = plan(name);
    return (
        <div className="flex flex-col items-start">
            <p className="font-logo text-[26px] font-extralight text-white">{tr(p.name)}</p>
            <p className="mt-1 font-logo text-[44px] font-light leading-tight tabular-nums text-white">${yearly ? p.yearly : p.monthly}<span className="ml-2 font-sans text-[14px] text-white/50">{p.monthly ? tr("/month") : tr("forever")}</span></p>
            <div className="mb-7 mt-5"><Items list={p.items} /></div>
            <div className="mt-auto"><Choose name={name} yearly={yearly} /></div>
        </div>
    );
};

const Pricing = () => {
    const tr = useTr();
    const [yearly, setYearly] = useState(false);
    const price = (name: string) => (yearly ? plan(name).yearly : plan(name).monthly);
    const full = plan("AltureLock");
    const billed = (name: string) => (yearly ? `${tr("Billed")} $${(plan(name).yearly * 12).toLocaleString("en-US")} ${tr("yearly")}` : undefined);
    return (
        <section id="pricing" className="scroll-mt-16 bg-black !py-16 md:!py-24">
            <div className="container mx-auto max-w-7xl px-4 md:px-6">
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <h2 className="font-logo !text-[40px] md:!text-[60px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">Alture <span className="font-normal">{tr("Prices")}</span></h2>
                    <div className="flex gap-6 text-[15px]" role="group" aria-label="Billing">
                        {([false, true] as const).map((option) => (
                            <button key={String(option)} type="button" onClick={() => setYearly(option)} aria-pressed={yearly === option} className={yearly === option ? "text-white" : "text-white/45 hover:text-white"}>
                                {option ? tr("Yearly · save 15%") : tr("Monthly")}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mt-10 grid gap-x-14 gap-y-10 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                        <Product {...screen("AltureLock")} big name={<Wordmark />} price={`$${price("AltureLock")}`} per={tr("/month")} note={billed("AltureLock")} />
                    </div>
                    <div className="flex flex-col lg:col-span-4">
                        <p className="text-[17px] leading-relaxed text-white/80">{tr(full.text)}</p>
                        <div className="mt-5"><Items list={full.items} /></div>
                        <div className="mt-7"><Choose name="AltureLock" yearly={yearly} main /></div>
                    </div>
                </div>

                <div className="mt-16 grid gap-x-14 gap-y-10 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                        <Product {...screen("Journal")} big name={tr("Journal")} price={`$${price("Journal")}`} per={tr("/month")} note={billed("Journal")} />
                    </div>
                    <div className="lg:col-span-4">
                        <p className="text-[17px] leading-relaxed text-white/80">{tr(plan("Journal").text)}</p>
                        <div className="mt-5"><Items list={plan("Journal").items} /></div>
                        <div className="mt-7"><Choose name="Journal" yearly={yearly} /></div>
                        <p className="mt-9 text-[15px] leading-relaxed text-white/65">{tr("The Journal is also free when you enter your trades by hand, with one strategy.")} <Link href={LOGIN_OPEN ? "/alturelock/login?mode=signup" : "/#contact"} className="border-b border-white/30 text-white hover:border-white">{tr("Start free")}</Link></p>
                    </div>
                </div>

                <details className="group mt-10">
                    <summary className="cursor-pointer list-none text-[15px] text-white/80 hover:text-white [&::-webkit-details-marker]:hidden">{tr("Compare every plan")} <span aria-hidden="true" className="ml-1 inline-block transition-transform group-open:rotate-180">↓</span></summary>
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[620px] text-left text-[14px]">
                            <thead>
                                <tr>
                                    <th className="py-4 pr-4 font-normal"><span className="sr-only">{tr("Feature")}</span></th>
                                    {PLANS.map((p) => (
                                        <th key={p.name} className="px-4 py-4 font-medium text-white">{tr(p.name)}<span className="block font-normal text-white/45">${yearly ? p.yearly : p.monthly}</span></th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {COMPARE.map(([group, rows]) => (
                                    <Fragment key={group}>
                                        <tr><td colSpan={4} className="pb-1 pt-6 text-[13px] text-white/45">{tr(group)}</td></tr>
                                        {rows.map(([name, ...cells]) => (
                                            <tr key={name}>
                                                <td className="py-2.5 pr-4 text-white/80">{tr(name)}</td>
                                                {cells.map((c, i) => (
                                                    <td key={i} className="px-4 py-2.5">{typeof c === "string" ? <span className="text-white/75">{tr(c)}</span> : c ? <span className="text-[#4DD0E1]">✓</span> : <span className="text-white/25">—</span>}</td>
                                                ))}
                                            </tr>
                                        ))}
                                    </Fragment>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </details>
                <p className="mt-8 max-w-3xl text-xs leading-relaxed text-white/40">{tr("Prices in US dollars. Volume Profile + Footprint and Order Flow CVD need a TradingView Premium or Ultimate plan, paid to TradingView. AltureLock places no orders and gives no trading advice.")}</p>
            </div>
        </section>
    );
};

export default Pricing;
