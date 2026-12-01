"use client";

// The homepage's interactive indicator showcase. It reuses the /indicators
// explorer as is: the real TradingView captures of each Alture indicator, with
// the chosen feature lit on the chart. Nothing is simulated beyond what that
// page already shows.

import Link from "next/link";
import { useState } from "react";
import { INDICATORS, Spotlight } from "@/app/(site)/indicators/indicators-explorer";

const IndicatorShowcase = () => {
    const [id, setId] = useState(INDICATORS[0].id);
    const [open, setOpen] = useState(0);
    const item = INDICATORS.find((x) => x.id === id)!;
    const feature = item.features[Math.min(open, item.features.length - 1)];
    const pick = (next: string) => {
        setId(next);
        setOpen(0);
    };
    const groups = [
        { name: "Paid indicators · billed monthly", list: INDICATORS.filter((x) => x.price > 0) },
        { name: "Free indicators · free on TradingView", list: INDICATORS.filter((x) => x.price === 0) },
    ];

    return (
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-12">
            {/* The six indicators, paid and free apart */}
            <div className="min-w-0 lg:col-span-3">
                {groups.map((g) => (
                    <div key={g.name} className="mb-6">
                        <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-white/40">{g.name}</p>
                        <div role="tablist" aria-label={`${g.name} indicators`} className="flex gap-1 overflow-x-auto lg:flex-col">
                            {g.list.map((x) => {
                                const active = x.id === id;
                                return (
                                    <button key={x.id} type="button" role="tab" aria-selected={active} onClick={() => pick(x.id)} className={`flex shrink-0 items-baseline justify-between gap-4 rounded-sm px-3 py-2.5 text-left text-[14px] transition-colors ${active ? "bg-white text-black" : "text-white/65 hover:bg-white/[0.05] hover:text-white"}`}>
                                        <span>{x.name}</span>
                                        <span className={`text-[12px] tabular-nums ${active ? "text-black/60" : "text-white/40"}`}>{x.price ? `$${x.price} / month` : "Free"}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {/* The real chart, the chosen feature lit */}
            <div className="min-w-0 lg:col-span-5">
                <Spotlight item={item} feature={feature} index={open} />
                <p className="mt-3 text-center text-xs text-white/40">{item.name} on a real TradingView chart.</p>
                {/* Phone: the features right under the chart, so what lights up stays in view */}
                <div className="mt-5 lg:hidden">
                    <div role="tablist" aria-label={`${item.name} features`} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
                        {item.features.map((f, i) => {
                            const active = feature === f;
                            return (
                                <button key={f.name} type="button" role="tab" aria-selected={active} onClick={(e) => { setOpen(i); e.currentTarget.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); }} className={`shrink-0 rounded-full border px-3.5 py-2 text-[13px] ${active ? "border-white bg-white text-black" : "border-white/15 text-white/70"}`}>
                                    {f.name}
                                </button>
                            );
                        })}
                    </div>
                    <p key={feature.name} className="spot-in mt-4 text-[14px] leading-relaxed text-white/65">{feature.what}</p>
                </div>
            </div>

            {/* What each part of the indicator shows */}
            <div className="min-w-0 lg:col-span-4">
                <div className="hidden lg:block">
                <p className="text-[11px] uppercase tracking-[0.14em] text-white/40">{item.plan}</p>
                <p className="mt-3 text-[26px] font-medium leading-tight tracking-tight text-white">{item.name}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-white/60">{item.text}</p>
                </div>
                <ol className="mt-6 hidden border-t border-white/10 lg:block" aria-label={`${item.name} features`}>
                    {item.features.map((f, i) => {
                        const active = feature === f;
                        return (
                            <li key={f.name} className="border-b border-white/10">
                                <button type="button" aria-expanded={active} onClick={() => setOpen(i)} className="group grid w-full grid-cols-[1.75rem_1fr] items-baseline gap-2 py-3 text-left">
                                    <span className={`text-[12px] tabular-nums ${active ? "text-[#4DD0E1]" : "text-white/30"}`}>{i + 1}</span>
                                    <span className={`text-[14px] ${active ? "text-white" : "text-white/60 group-hover:text-white/90"}`}>{f.name}</span>
                                </button>
                                {active && <p className="pb-4 pl-[2.25rem] text-[13.5px] leading-relaxed text-white/55">{f.what}</p>}
                            </li>
                        );
                    })}
                </ol>
                <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
                    <Link href="/#contact" className="inline-flex items-center gap-3 rounded-sm bg-white px-6 py-3.5 text-sm font-semibold text-black hover:bg-[#e4e4e8]">
                        {item.price ? `Request access · $${item.price}/month` : "Get it free on TradingView"} →
                    </Link>
                    <Link href={`/indicators#${item.id}`} className="border-b border-white/30 pb-1 text-sm text-white hover:border-white">Full details →</Link>
                </div>
            </div>
        </div>
    );
};

export default IndicatorShowcase;
