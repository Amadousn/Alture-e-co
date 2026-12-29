"use client";

import Link from "next/link";
import IndicatorsExplorer from "./indicators-explorer";
import IndicatorPrices from "@/app/components/home/indicator-prices";
import { useTr } from "@/app/i18n/page-copy";

const heading = "font-logo !text-[36px] md:!text-[52px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white";
const body = "text-[16px] leading-relaxed text-white/65";

const IndicatorsPage = () => {
    const tr = useTr();
    return (
        <div className="bg-black">
            <section className="bg-black !pt-32 md:!pt-40 !pb-12 md:!pb-20">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <div className="mx-auto max-w-3xl text-center">
                        <h1 className="font-logo !font-extralight !tracking-[-0.02em] !text-5xl sm:!text-6xl lg:!text-[80px] !leading-[0.95] text-white">
                            Alture <span className="font-normal">{tr("Indicators")}</span>
                        </h1>
                        <p className={`mx-auto mt-7 max-w-xl ${body}`}>{tr("Built on volume, order flow and the structure of price. They run on your own TradingView charts.")}</p>
                    </div>
                    <div className="mt-16"><IndicatorPrices /></div>
                </div>
            </section>

            <IndicatorsExplorer />

            <section className="bg-black !py-12 md:!py-20">
                <div className="container mx-auto grid max-w-7xl gap-x-16 gap-y-14 px-4 md:px-6 lg:grid-cols-2">
                    <div>
                        <h2 className={heading}>{tr("Which one")}{" "}<span className="font-normal">{tr("to choose")}</span></h2>
                        <p className={`mt-6 max-w-lg ${body}`}>{tr("One Volume Profile is enough: each version contains the one before it. Order Flow CVD, Trend Lines and Range sit beside any of them.")}</p>
                        <p className="mt-4 max-w-lg text-[14px] leading-relaxed text-white/45">{tr("TradingView limits how many indicators fit on one chart depending on your TradingView plan.")}</p>
                    </div>
                    <div>
                        <h2 className={heading}>{tr("How to")}{" "}<span className="font-normal">{tr("get access")}</span></h2>
                        <p className={`mt-6 max-w-lg ${body}`}>{tr("Send us your TradingView username. We add you, and the indicator appears in your TradingView account, under Invite-only scripts. Open any chart and add it.")}</p>
                    </div>
                </div>
            </section>

            <section className="bg-black !pt-12 md:!pt-20 !pb-24 md:!pb-32">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <h2 className={`${heading} max-w-[20ch]`}>{tr("All of them come")}{" "}<span className="font-normal">{tr("with AltureLock.")}</span></h2>
                    <Link href="/alturelock#pricing" className="mt-8 inline-flex items-center gap-3 rounded-full bg-white px-7 py-3.5 text-sm font-medium text-black transition-colors hover:bg-[#e4e4e8]">{tr("See AltureLock")} <span aria-hidden="true">→</span></Link>
                    <p className="mt-12 max-w-3xl text-xs leading-relaxed text-white/40">{tr("Prices in US dollars. The indicators run on TradingView and are delivered by invitation to your TradingView username. They are analysis tools, not trading advice. Charts shown are historical.")}</p>
                </div>
            </section>
        </div>
    );
};

export default IndicatorsPage;
