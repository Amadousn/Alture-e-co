"use client";

import { useTr } from "@/app/i18n/page-copy";
import { OPENING } from "@/utils/launch";

// The one company launch, worded once for the whole site.
export const LaunchBar = () => {
    const tr = useTr();
    return (
    <div className="mt-3 text-center text-[12.5px] leading-[26px] text-white/65">
        <span className="hidden md:inline">{tr("Indicators live on TradingView")}. </span>{tr("AltureLock, Journal and Education")}: <span className="text-white">{tr(OPENING)}</span>
    </div>
    );
};

export const LaunchAnnouncement = () => {
    const tr = useTr();
    return (
    <section className="bg-black !py-16 md:!py-24">
        <div className="container mx-auto max-w-7xl px-4 text-center md:px-6">
            <p className="font-logo text-[40px] font-extralight leading-none tracking-[-0.02em] text-white md:text-[64px]">{tr(OPENING)}</p>
            <p className="mx-auto mt-6 max-w-xl text-[16px] leading-relaxed text-white/60">{tr("AltureLock, the Journal and Education. The indicators are already live on TradingView.")}</p>
        </div>
    </section>
    );
};
