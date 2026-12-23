"use client";

import { useTr } from "@/app/i18n/page-copy";
import { LAUNCH_DATE } from "@/utils/launch";

// The one company launch, worded once for the whole site.
export const LaunchBar = () => {
    const tr = useTr();
    return (
    <div className="mt-3 text-center text-[10px] uppercase leading-[26px] tracking-[0.22em] text-white/70">
        <span className="hidden md:inline">{tr("Indicators live on TradingView")} <span className="mx-1.5 text-white/30">·</span> </span>{tr("AltureLock, Journal and Education")} <span className="mx-1.5 text-white/30">·</span> <span className="text-white">{LAUNCH_DATE}</span>
    </div>
    );
};

export const LaunchAnnouncement = () => {
    const tr = useTr();
    return (
    <section className="border-t border-white/10 bg-black !py-12 md:!py-16">
        <div className="container mx-auto max-w-7xl px-4 text-center md:px-6">
            <p className="text-[11px] uppercase tracking-[0.32em] text-white/45">{tr("Official launch")}</p>
            <h2 className="mx-auto mt-6 max-w-4xl font-logo !text-[32px] !font-extralight !leading-[1.08] !tracking-[-0.02em] text-white md:!text-[52px]">{tr("A new standard for modern trading.")}</h2>
            <p className="mt-8 font-logo text-[44px] font-extralight tabular-nums leading-none tracking-[0.04em] text-white md:text-[76px]">{LAUNCH_DATE}</p>
            <p className="mt-8 text-[12px] uppercase tracking-[0.28em] text-white/70">{tr("AltureLock. Trading Journal. Education.")}</p>
            <p className="mt-3 text-[12px] uppercase tracking-[0.28em] text-white/40">{tr("Alture Indicators are already live on TradingView")}</p>
            <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-white/55">{tr("One ecosystem. Everything you need to approach the markets with greater structure, discipline and clarity.")}</p>
        </div>
    </section>
    );
};
