"use client";

import Image from "next/image";
import { useTr } from "@/app/i18n/page-copy";
import { INDICATORS } from "@/app/(site)/indicators/indicators-explorer";

// One real TradingView capture, and the six indicators with their price. Used on the home page
// and at the top of /indicators, so the prices are written once, in INDICATORS.
const IndicatorPrices = ({ base = "" }: { base?: string }) => {
    const tr = useTr();
    return (
    <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12 lg:items-center">
        <figure className="lg:col-span-8">
            <Image src="/images/alturelock/indicator-chart.jpg" alt="Volume Profile + Footprint on a real Bitcoin chart in TradingView" width={2721} height={1476} sizes="(min-width: 1024px) 860px, 100vw" className="block h-auto w-full rounded-lg" />
            <figcaption className="mt-3 text-xs text-white/40">{tr("Volume Profile + Footprint on Bitcoin, in TradingView.")}</figcaption>
        </figure>
        <ul className="space-y-5 text-left lg:col-span-4">
            {INDICATORS.map((x) => (
                <li key={x.id}>
                    <a href={`${base}#${x.id}`} className="group flex items-baseline justify-between gap-4 font-logo text-[20px] font-light text-white">
                        <span className="text-white/80 transition-colors group-hover:text-white">{x.name}</span>
                        <span className="shrink-0 tabular-nums">{x.price ? <>${x.price}<span className="ml-1 font-sans text-[13px] text-white/50">{tr("/ month")}</span></> : tr("Free")}</span>
                    </a>
                </li>
            ))}
        </ul>
    </div>
    );
};

export default IndicatorPrices;
