import { Metadata } from "next";
import Link from "next/link";
import { SmoothCandles } from "@/app/components/altur/education/academy/hero-art";
import IndicatorsExplorer from "./indicators-explorer";

export const metadata: Metadata = {
    title: "Indicators | Alture & Co.",
    description: "The Alture & Co. TradingView indicators: Volume Profile + Footprint, Volume Profile + VWAP, Order Flow CVD, Volume Profile + FVG + MS, Trend Lines and Range.",
};

// Anchors for the six indicators, in page order (the sections live in IndicatorsExplorer).
const LINKS = [
    { id: "all-in-one", name: "Volume Profile + Footprint", price: "$39", plan: "Premium or Ultimate", c: "#4DD0E1" },
    { id: "standard", name: "Volume Profile + VWAP", price: "$19", plan: "Every plan", c: "#7FB8C0" },
    { id: "order-flow", name: "Order Flow CVD", price: "$39", plan: "Premium or Ultimate", c: "#E955A8" },
    { id: "volume-profile", name: "Volume Profile + FVG + MS", price: "Free", plan: "Every plan", c: "#CDBFA8" },
    { id: "trend-lines", name: "Trend Lines", price: "Free", plan: "Every plan", c: "#CDBFA8" },
    { id: "range", name: "Range", price: "Free", plan: "Every plan", c: "#CDBFA8" },
];

const label = "mb-5 text-[11px] uppercase tracking-[0.14em] text-accent";
const body = "text-[15px] md:text-base leading-relaxed text-white/60";

const IndicatorsPage = () => (
    <div className="bg-black">
        <section className="relative overflow-hidden bg-black !pt-32 md:!pt-40 !pb-12 md:!pb-20">
            {/* Decorative: real historical BTCUSDT candles from the lessons, drifting slowly. Still with reduced motion. */}
            <SmoothCandles className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] w-full opacity-40" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black via-black/60 to-black" />
            <div className="container relative mx-auto max-w-7xl px-4 md:px-6">
                <div className="mx-auto max-w-3xl text-center">
                    <p className={label}>Indicators on TradingView</p>
                    <h1 className="font-logo !font-extralight !tracking-[-0.02em] !text-5xl sm:!text-6xl lg:!text-[80px] !leading-[0.95] text-white">
                        Alture <span className="font-normal">Indicators</span>
                    </h1>
                    <p className={`mx-auto mt-7 max-w-xl ${body}`}>Six indicators on TradingView, built on volume, order flow and the structure of price. They run directly on your own charts.</p>
                </div>
                <nav className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" aria-label="Indicators">
                    {LINKS.map((item) => (
                        <a key={item.id} href={`#${item.id}`} className="rounded-xl border border-white/10 bg-white/[0.025] p-4 transition-colors hover:border-white/25">
                            <span className="flex items-center justify-between"><span className="h-1.5 w-1.5 rounded-full" style={{ background: item.c }} /><span className="font-logo text-[15px] font-light text-white/85">{item.price}{item.price !== "Free" && <span className="text-[11px] text-white/45">/month</span>}</span></span>
                            <span className="mt-3 block text-[14px] text-white">{item.name}</span>
                            <span className="mt-1 block text-[12px] text-white/40">{item.plan}</span>
                        </a>
                    ))}
                </nav>
            </div>
        </section>

        <IndicatorsExplorer />

        {/* How the six fit together: one base, then what to add */}
        <section className="bg-black !py-14 md:!py-20">
            <div className="container mx-auto max-w-7xl px-4 md:px-6">
                <p className={label}>How they fit together</p>
                <h2 className="font-logo !text-[36px] md:!text-[52px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white">One base. Then what you need.</h2>
                <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-end">
                    <div className="space-y-2">
                        {[
                            { k: "Lines", v: "Trend Lines · Range", p: "Free", href: "#trend-lines" },
                            { k: "Tape", v: "Order Flow CVD", p: "$39/month", href: "#order-flow" },
                            { k: "Base", v: "VP + FVG + MS · VP + VWAP · VP + Footprint", p: "Free · $19 · $39", href: "#volume-profile" },
                        ].map((row, i) => (
                            <a key={row.k} href={row.href} className="flex items-center justify-between gap-4 rounded-lg border border-white/10 px-5 py-4 transition-colors hover:border-white/25" style={{ background: `rgba(255,255,255,${0.015 + i * 0.02})`, marginLeft: `${(2 - i) * 18}px` }}>
                                <span><span className="block text-[11px] uppercase tracking-[0.14em] text-white/40">{row.k}</span><span className="mt-1 block text-[14.5px] text-white">{row.v}</span></span>
                                <span className="shrink-0 font-logo text-[14px] font-light text-white/70">{row.p}</span>
                            </a>
                        ))}
                    </div>
                    <div className="space-y-5 text-[14.5px] leading-relaxed text-white/55">
                        <p><span className="text-white">Start with one base.</span> Each base contains the one before it, so you only need one.</p>
                        <p><span className="text-white">Add the tape</span> if you want bid × ask inside each candle. It has no profile or structure, so it sits beside any base.</p>
                        <p><span className="text-white">Add the lines</span> on any plan, with or without a base.</p>
                        <p className="text-[12.5px] text-white/35">Volume Profile + Footprint and Order Flow CVD are the pair included in AltureLock.</p>
                    </div>
                </div>
                <p className="mt-5 text-xs text-white/40">TradingView limits how many indicators fit on one chart depending on your TradingView plan.</p>
            </div>
        </section>

        {/* How access works */}
        <section className="bg-black !py-14 md:!py-20">
            <div className="container mx-auto max-w-7xl px-4 md:px-6">
                <p className={label}>How access works</p>
                <ol className="grid gap-px overflow-hidden rounded-[10px] border border-white/10 bg-white/10 md:grid-cols-3">
                    {[
                        ["Request access", "Choose an indicator and send us your TradingView username."],
                        ["Accept the invitation", "We add your username to the indicator. It appears in your TradingView account, under Invite-only scripts."],
                        ["Add it to your chart", "Open any chart, add the indicator and set it once. It stays on your own TradingView."],
                    ].map(([h, t], i) => (
                        <li key={h} className="bg-black p-6 md:p-7">
                            <span className="font-sans font-medium text-[13px] tabular-nums text-white/35">{i + 1}</span>
                            <p className="mt-3 text-[16px] text-white">{h}</p>
                            <p className="mt-2 text-[14px] leading-relaxed text-white/50">{t}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>

        <section className="bg-black !pt-14 md:!pt-20 !pb-24 md:!pb-32">
            <div className="container mx-auto max-w-7xl px-4 md:px-6">
                <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6 border-t border-white/10 pt-12">
                    <div>
                        <p className="text-2xl md:text-3xl font-medium tracking-tight text-white">Both premium indicators are included in AltureLock.</p>
                        <p className="mt-2 text-sm text-white/55">With the Terminal and the Journal.</p>
                    </div>
                    <Link href="/alturelock#pricing" className="group inline-flex items-center gap-3 rounded-sm border border-white/25 px-7 py-4 text-sm font-semibold text-white transition-colors hover:border-white">
                        See AltureLock
                        <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                    </Link>
                </div>
                <p className="mt-10 text-xs leading-relaxed text-white/40">Prices in US dollars. The indicators run on TradingView and are delivered by invitation to your TradingView username. They are analysis tools, not trading advice. Charts shown are historical.</p>
            </div>
        </section>
    </div>
);

export default IndicatorsPage;
