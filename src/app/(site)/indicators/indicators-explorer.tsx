"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useTr } from "@/app/i18n/page-copy";

// The six TradingView indicators. Prices match the pricing on the AltureLock page.
// A picture is shown only where a real TradingView capture exists. Each feature opens to say what it shows.

type Data = "real" | "estimated" | "none";
// spots: boxes on the indicator's image, in % of its width and height [x, y, w, h].
export type Feature = { name: string; what: string; spots?: number[][]; draw?: "ema" | "vwap" | "fvg" };
export type Indicator = { id: string; name: string; edition?: string; plan: string; price: number; image: string; line: string; problem: string; text: string; data: Data; features: Feature[] };

const at = (feature: Feature, ...spots: number[][]): Feature => ({ ...feature, spots });
const LVN_BANDS = [[2.3, 44.6, 84, 3.2], [2.3, 50.7, 84, 2], [2.3, 70.4, 84, 3.9], [2.3, 79, 84, 1.6]];

const VP: Feature = { name: "Volume Profile · POC, VAH, VAL", what: "How much volume traded at each price. The POC is the price with the most volume, where the market agreed the most. VAH and VAL frame the value area, where 70% of the volume traded. Price tends to return to value, or to move fast once it accepts outside it." };
const LVN: Feature = { name: "Low-volume nodes", what: "Prices where almost nothing traded. The market moved through them quickly, so it often does again: they act as gaps price crosses fast, and as targets on the other side." };
const VWAP: Feature = { draw: "vwap", name: "VWAP and its bands", what: "The average price paid today, weighted by volume. Above it, buyers are in control on average; below, sellers. The bands mark how far price has stretched from that average." };
const MS: Feature = { name: "Market structure · BOS and CHoCH", what: "A Break of Structure (BOS) confirms the trend continues: a new high in an uptrend, a new low in a downtrend. A Change of Character (CHoCH) is the first break against the trend, the first sign it may be turning." };
const EMA: Feature = { draw: "ema", name: "EMA cloud · 9 and 21", what: "Two exponential moving averages, 9 and 21 by default, with the space between them filled. Purple when the fast one is above, a bullish short-term trend; white when below. The lines can be shown alone, without the cloud. Off by default, one click in the settings." };
// The Break of Structure lines on the VP charts (standard and free).
const BOS_LINES = [[11, 55.3, 12.5, 2], [26, 52, 10, 2], [39.6, 61.4, 10.2, 2], [42, 50.6, 6, 2], [56, 63.6, 6, 2]];
const FVG: Feature = { draw: "fvg", name: "Fair Value Gaps", what: "Three candles where the middle one moved so fast that the first and third do not overlap. That empty zone is an imbalance: price often comes back to fill it before moving on." };

export const INDICATORS: Indicator[] = [
    {
        id: "all-in-one",
        name: "Volume Profile + Footprint",
        edition: "All-in-One",
        plan: "TradingView Premium or Ultimate",
        price: 39,
        image: "/images/indicators/allinone.jpg",
        line: "The whole read on one chart, from real order flow.",
        problem: "One chart instead of five. Context, structure, value and the real order flow behind each move, so you stop switching tools to decide where to enter.",
        text: "Market context, structure and entry timing together. The order flow comes from TradingView's footprint data: the real volume bought and sold at each price.",
        data: "real",
        features: [
            at(VP, [51.8, 33, 28.5, 57.5]),
            VWAP,
            EMA,
            at(LVN, [0, 36.5, 84, 4.6], [0, 75.4, 84, 5.7]),
            at(MS, [0, 30.5, 5.5, 3.5], [33.1, 66, 4.6, 3]),
            at(FVG, [40.5, 57.5, 8.6, 12.4]),
            { spots: [[39.8, 46.8, 5.2, 5.4], [8.3, 60.3, 4.2, 4.2], [40.8, 72.3, 4.6, 4.6], [44.5, 77.6, 4, 4]], name: "Delta bubbles", what: "Each bubble is the difference between what was bought at the ask and sold at the bid in a candle, taken from the real footprint. A large bubble at a level shows where one side pushed hard." },
            { spots: [[8.8, 60.5, 27, 7.2]], name: "CVD divergence", what: "Cumulative volume delta adds every candle's delta. When price makes a new high but CVD does not, buyers are no longer behind the move: a warning before the reversal." },
            { spots: [[37.1, 53, 6.4, 7.2]], name: "Absorption (A) and exhaustion (E)", what: "Absorption: heavy selling or buying hits a level and price does not move, someone large is absorbing it. Exhaustion: the push runs out of volume at the end of a move. Both are read from the real footprint." },
        ],
    },
    {
        id: "standard",
        name: "Volume Profile + VWAP",
        edition: "All-in-One",
        plan: "Every TradingView plan",
        price: 19,
        image: "/images/indicators/standard.jpg",
        line: "The same read, on any TradingView plan.",
        problem: "The full read without paying for TradingView Premium. For traders on any plan who want profile, structure, VWAP and an estimate of the order flow.",
        text: "Everything in Volume Profile + Footprint, with the order flow built from 1-minute data, the closest read to the footprint on any TradingView plan.",
        data: "estimated",
        features: [at(VP, [68, 42, 19, 41.5]), at(LVN, ...LVN_BANDS), at(VWAP, [21.5, 46.5, 44.5, 14.5]), at(MS, ...BOS_LINES), at(FVG, [60.3, 58.3, 5.6, 8.8]), at(EMA, [24.5, 44.5, 41.5, 17.5]), { spots: [[2.5, 42, 63, 42]], name: "1-minute order flow", what: "Buying and selling pressure rebuilt from the 1-minute data inside each candle: the closest read to the footprint without a Premium plan. It tracks the footprint closely, without the trade-by-trade split at the bid and the ask." }],
    },
    {
        id: "order-flow",
        name: "Order Flow CVD",
        plan: "TradingView Premium or Ultimate",
        price: 39,
        image: "/images/indicators/orderflow.jpg",
        line: "Inside every candle.",
        problem: "Candles hide who pushed. This shows who was aggressive at each price, so you can tell a real move from one nobody is backing.",
        text: "What was sold at the bid and bought at the ask, at every price, from TradingView's real footprint data. Made for traders who read the tape, not the structure.",
        data: "real",
        features: [
            { spots: [[46.3, 25.2, 51.9, 58.5]], name: "Bid × ask on the candles", what: "At each price inside the candle, the volume sold at the bid on the left and bought at the ask on the right. You see who was aggressive, and where." },
            { spots: [[47, 34.6, 33.5, 2.9], [47, 79.1, 33.5, 2.9]], name: "Imbalances", what: "A price where one side traded several times more than the other diagonally. Stacked imbalances show a strong, one-sided push, and often become support or resistance." },
            { spots: [[24.8, 36, 5.6, 9.2], [26.8, 72, 5.6, 5.6]], name: "CVD divergence", what: "When price and cumulative delta disagree, the move is not backed by aggressive volume. One of the clearest early signs of a turn." },
            { spots: [[25.4, 36.4, 4.6, 4.6], [26.8, 71.6, 4.6, 4.6], [32, 79, 4.6, 4.6]], name: "Volume bubbles", what: "Bubbles sized by volume mark the prices where the largest amounts traded, so big participants stand out at a glance." },
            { spots: [[64, 30.5, 17.5, 52]], name: "Numbers that adapt to the zoom", what: "Zoom out and the numbers simplify; zoom in and every price level shows. The chart stays readable at any scale." },
        ],
    },
    {
        id: "volume-profile",
        name: "Volume Profile + FVG + MS",
        plan: "Every TradingView plan",
        price: 0,
        image: "/images/indicators/vpms.jpg",
        line: "Where volume traded, and where it did not.",
        problem: "Where is the market fair, and where will it move fast? A free start to reading price through volume and structure.",
        text: "The base of the Alture read: the volume profile, the low-volume nodes price moves through quickly, the structure of the market and its Fair Value Gaps.",
        data: "none",
        features: [at(VP, [68, 42, 19, 41.5]), at(LVN, ...LVN_BANDS), at(MS, ...BOS_LINES), FVG],
    },
    {
        id: "trend-lines",
        name: "Trend Lines",
        plan: "Every TradingView plan",
        price: 0,
        image: "/images/indicators/trend.jpg",
        line: "The trend lines, drawn for you.",
        problem: "Hand-drawn lines are late, subjective and moved to fit the story. These are drawn the same way every time, on several timeframes.",
        text: "Lines drawn automatically from the swings of the market, on 5 minutes, 15 minutes, 1 hour, 4 hours and daily, each with its own colour and tag.",
        data: "none",
        features: [
            { spots: [[47.4, 44, 19.5, 10]], name: "Lines drawn from the swings", what: "Each line joins two swing highs that fall, or two swing lows that rise. No hand drawing, and no line moved to fit the story afterwards." },
            { spots: [[33, 41.8, 36, 5.4]], name: "Higher timeframes on the same chart", what: "5 minutes, 15 minutes, 1 hour, 4 hours and daily, each switched on or off. Only the chart's timeframe and the ones above it are drawn, so a 15-minute chart shows 15 minutes, 1 hour, 4 hours and daily." },
            { spots: [[65, 45.5, 5, 2.6], [65, 52.5, 5, 2.6]], name: "A tag on every line", what: "The timeframe is written at the end of each line, so you know at a glance whether you are looking at a 15-minute line or a 4-hour one." },
            { name: "Fewer, stronger lines", what: "One setting decides how big a swing must be. Raise it and only the major lines stay; lower it and the smaller ones appear." },
        ],
    },
    {
        id: "range",
        name: "Range",
        plan: "Every TradingView plan",
        price: 0,
        image: "/images/indicators/range.jpg",
        line: "Where the market is ranging, and when it breaks.",
        problem: "Most breakouts from a range fail. This frames the range and tells you whether a break held, was retested or failed.",
        text: "Finds the range from the swings, frames its high, middle and low, and follows what happens at the edges: the approach, the break, the retest or the failed break.",
        data: "none",
        features: [
            { spots: [[11.5, 41.8, 54.5, 20.8]], name: "The range, found from the swings", what: "A range is confirmed only when price has touched its top and its bottom enough times and held them for a few candles. While it is still forming, it is shown apart." },
            { spots: [[11.5, 41.8, 72, 3.4], [11.5, 50.8, 68, 2], [11.5, 61.2, 72, 3.4]], name: "High, middle and low", what: "The three levels of the range, each with its price. The top and bottom zones mark where the range has turned before." },
            { spots: [[34, 64.5, 13, 3.2]], name: "Breakout, retest, failed break", what: "A break counts only when candles close past a margin, not on a wick. After it, the indicator watches for the retest of the edge, or for price coming back inside: a failed break." },
            { name: "Several timeframes, or your own range", what: "Ranges of the chart's timeframe, and of 5 minutes, 15 minutes, 1 hour or 4 hours, read on closed candles. You can also enter a range by hand." },
            { name: "Alarms", what: "One TradingView alert covers it all: price approaching the high or the low, a break, a retest, a failed break. Each one can be switched off." },
        ],
    },
];

const REAL: Record<string, { src: string; w: number; h: number; alt: string; caption: string }> = {
    "volume-profile": { src: "/images/indicators/vp-bitcoin.jpg", w: 1610, h: 1190, alt: "Volume Profile + FVG + MS on a real Bitcoin chart in TradingView", caption: "On Bitcoin, in TradingView." },
};

const Section = ({ item }: { item: Indicator }) => {
    const tr = useTr();
    const [open, setOpen] = useState<number | null>(null);
    const shot = REAL[item.id];
    return (
        <section id={item.id} className="scroll-mt-20 bg-black !py-12 md:!py-20">
            <div className="container mx-auto max-w-7xl px-4 md:px-6">
                <div className="grid gap-x-16 gap-y-8 lg:grid-cols-12">
                    <div className="lg:col-span-5">
                        <h2 className="font-logo !text-[34px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white md:!text-[46px]">{item.name}</h2>
                        <p className="mt-5 max-w-md text-[17px] leading-relaxed text-white/75">{tr(item.line)}</p>
                        <p className="mt-7 font-logo text-[34px] font-light tabular-nums text-white">{item.price ? `$${item.price}` : tr("Free")}{item.price > 0 && <span className="ml-2 font-sans text-[14px] text-white/50">{tr("/ month")}</span>}</p>
                        <p className="mt-1 text-[14px] text-white/50">{tr(item.plan)}</p>
                        <Link href="/#contact" className="mt-7 inline-flex items-center gap-3 rounded-full bg-white px-7 py-3.5 text-sm font-medium text-black transition-colors hover:bg-[#e4e4e8]">
                            {item.price ? tr("Request access") : tr("Get it free")} <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                    <div className="lg:col-span-7">
                        {shot && (
                            <figure className="mb-10">
                                <Image src={shot.src} alt={shot.alt} width={shot.w} height={shot.h} sizes="(min-width: 1024px) 740px, 100vw" className="block h-auto w-full rounded-lg" />
                                <figcaption className="mt-3 text-xs text-white/40">{tr(shot.caption)}</figcaption>
                            </figure>
                        )}
                        <p className="text-[16px] leading-relaxed text-white/70">{tr(item.text)}</p>
                        <ul className="mt-8 space-y-4" aria-label={item.name}>
                            {item.features.map((f, i) => (
                                <li key={f.name}>
                                    <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className={`text-left font-logo text-[19px] font-light leading-snug transition-colors md:text-[21px] ${open === null || open === i ? "text-white" : "text-white/45"} hover:text-white`}>{tr(f.name)}</button>
                                    {open === i && <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-white/60">{tr(f.what)}</p>}
                                </li>
                            ))}
                        </ul>
                        <p className="mt-6 text-[13px] text-white/40">{tr("Choose a name to read what it shows.")}</p>
                    </div>
                </div>
            </div>
        </section>
    );
};

const IndicatorsExplorer = () => (
    <>
        {INDICATORS.map((item) => (
            <Section key={item.id} item={item} />
        ))}
    </>
);

export default IndicatorsExplorer;
