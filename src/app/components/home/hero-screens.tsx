"use client";

import Image from "next/image";

// The hero shows one large, straight, readable AltureLock terminal, then two
// genuinely different screens below it: the Trading Journal and an Alture
// indicator on TradingView. Real product captures only, never duplicated.
const MAIN = { src: "/images/alturelock/cockpit.jpg", alt: "The AltureLock terminal: chart, rules, alarms and the market in one screen", w: 2400, h: 1500 };
const SUPPORT = [
    { src: "/images/alturelock/journal-calendar.jpg", alt: "The Alture Trading Journal: P&L calendar and statistics, demo data", w: 2000, h: 1250, label: "Trading Journal" },
    { src: "/images/alturelock/indicator-footprint.jpg", alt: "Volume Profile + Footprint by Alture & Co on a TradingView chart", w: 1600, h: 900, label: "Indicator on TradingView" },
];

const frame = "overflow-hidden rounded-[8px] border border-white/15 bg-black shadow-[0_40px_120px_rgba(0,0,0,.85)]";

const HeroScreens = () => (
    <div>
        <div className={frame}>
            <Image src={MAIN.src} alt={MAIN.alt} width={MAIN.w} height={MAIN.h} priority sizes="(min-width: 1024px) 760px, 100vw" className="block h-auto w-full" />
        </div>
        <div className="mt-3 hidden grid-cols-2 gap-3 sm:grid">
            {SUPPORT.map((s) => (
                <figure key={s.src}>
                    <div className={`${frame} aspect-[16/10]`}>
                        <Image src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="(min-width: 1024px) 380px, 50vw" className="block h-full w-full object-cover object-left-top" />
                    </div>
                    <figcaption className="mt-2 text-[11px] uppercase tracking-[0.14em] text-white/40">{s.label}</figcaption>
                </figure>
            ))}
        </div>
    </div>
);

export default HeroScreens;
