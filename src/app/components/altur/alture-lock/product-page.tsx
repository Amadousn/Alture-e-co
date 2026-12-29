"use client";

import { useState } from "react";
import ProductFaq from "./product-faq";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import ProductScreen from "./product-screen";
import JournalDemo from "@/app/components/altur/journal/journal-demo";
import { useLanguage } from "@/app/i18n/language-context";
import { useSession } from "@/utils/use-session";
import { ENTER_KEY } from "@/utils/enter-flag";
import { DEMO_OPEN, LOGIN_OPEN } from "@/utils/launch";
import { useTr } from "@/app/i18n/page-copy";
import Pricing from "./pricing";

const STEPS = [
    { title: "You define the rules", text: "Risk per trade, stop distance, sessions, loss limits, entry confirmations." },
    { title: "AltureLock checks them", text: "Every trade goes through your pre-trade rules before you enter." },
    { title: "You execute. It monitors.", text: "Open trades are watched against your rules, and every result is recorded." },
];

const FEATURES = [
    { title: "Pre-trade checklist", text: "A sequential checklist before every entry. No step skipped, no shortcuts." },
    { title: "Live monitoring", text: "While the terminal is open, open trades are watched against the exit rules you set beforehand." },
    { title: "Rule alarms", text: "An alert when a candle closes against your plan. You decide what to do." },
    { title: "Automatic position sizing", text: "Size is calculated from your risk percent and your stop distance." },
    { title: "A journal that tells the truth", text: "See whether a loss came from the strategy, or from not following it." },
    { title: "Results in R", text: "Performance is measured in R multiples, not only in dollars won or lost." },
];

const TOOLS = [
    ["Trading rules", "Pre-trade rules for every setup: stop loss, take profit, risk/reward, position size and technical conditions checked on closed candles. The trade is ready only when every mandatory rule is confirmed."],
    ["Alarms", "Live rules watch your open trade. Check (V1) when a condition needs a look, exit signal (V1) on a clear break of your structure, critical (V2) when your risk is at stake: full screen and sound until you confirm."],
    ["Chart", "Candles, live order flow with the Volume Profile, your trade plan drawn on the chart, and TradingView's drawing tools when you need them."],
    ["Markets", "Crypto, WTI and Brent crude oil, gold, silver, the Nasdaq 100 and S&P 500, and crypto stocks, with live prices and your favourites."],
    ["News and briefing", "Crypto and macro headlines from their publishers, with an AI briefing of what matters."],
    ["Economic calendar", "High-importance events, and the Asia, London, Paris and New York sessions."],
];

const heading = "font-logo !text-[36px] md:!text-[52px] !font-extralight !leading-[1.05] !tracking-[-0.02em] text-white";
const body = "text-[15px] md:text-base leading-relaxed text-white/60";

// A real capture of the product on a desktop screen. On a phone it is scaled
// to the screen's width: the workspace is shown whole, as a desktop layout.
const Shot = ({ src, alt, width, height, caption, sizes = "(min-width: 1024px) 640px, 100vw" }: { src: string; alt: string; width: number; height: number; caption: string; sizes?: string }) => {
    const tr = useTr();
    return (
    <figure>
        <div className="glow-panel overflow-hidden">
            <Image src={src} alt={alt} width={width} height={height} sizes={sizes} className="block h-auto w-full" />
        </div>
        <figcaption className="mt-3 text-xs text-white/40">
            {tr(caption)}
            <span className="lg:hidden">{tr(" Shown as on a desktop screen.")}</span>
        </figcaption>
    </figure>
    );
};

const ProductPage = () => {
    const tr = useTr();
    const { t } = useLanguage();
    const session = useSession();
    const copy = t.entry;

    const router = useRouter();
    const [leaving, setLeaving] = useState(false);

    // Entering the product: this page gives way, and the terminal opens with its short arrival.
    const enter = (event: React.MouseEvent) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        try {
            window.sessionStorage.setItem(ENTER_KEY, "1");
        } catch {
            // Without storage the terminal simply opens directly.
        }
        event.preventDefault();
        setLeaving(true);
        window.setTimeout(() => router.push("/alturelock/demo"), 420);
    };

    const primary = "group inline-flex items-center gap-3 rounded-full bg-white px-7 py-3.5 text-sm font-medium text-black transition-colors hover:bg-[#e4e4e8] lit";
    // While the demo is closed nothing here leads into it: the first button reads on, the last one asks for access.
    const explore = (place: "top" | "bottom", extra = "") =>
        session.signedIn === true ? (
            <Link href="/alturelock/workspace" className={`group inline-flex items-center gap-3 rounded-full bg-white px-7 py-3.5 text-sm font-medium text-black transition-colors hover:bg-[#e4e4e8] lit ${extra}`}>
                {copy.enter}
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
        ) : DEMO_OPEN ? (
            <Link
                href="/alturelock/demo"
                onClick={enter}
                className={`group inline-flex items-center gap-3 rounded-full bg-white px-7 py-3.5 text-sm font-medium text-black transition-colors hover:bg-[#e4e4e8] lit ${extra}`}
            >
                {copy.explore}
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
        ) : place === "top" ? (
            <a
                href="#how-it-works"
                onClick={(event) => {
                    event.preventDefault();
                    document.getElementById("how-it-works")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
                }}
                className={`${primary} ${extra}`}
            >
                {copy.explore}
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-y-0.5">↓</span>
            </a>
        ) : (
            <Link href="/#contact" className={`${primary} ${extra}`}>
                {tr("Request access")}
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
        );

    return (
        <div className={`transition-opacity duration-[420ms] ease-out ${leaving ? "opacity-0" : ""}`}>
            {/* What it is */}
            <section className="bg-black !pt-28 md:!pt-32 !pb-16 md:!pb-24">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-8">
                        <div>
                            <h1 className="font-logo !font-extralight !tracking-[-0.02em] !text-6xl sm:!text-7xl lg:!text-[112px] !leading-[0.95] text-white">
                                Alture<span className="font-normal">Lock</span>
                            </h1>
                        </div>
                        <div className="max-w-md">
                            <p className="text-xl md:text-2xl font-medium tracking-tight text-white">{copy.headline}</p>
                            <p className="mt-2 font-logo text-[17px] font-light text-white/75">{copy.pillars}</p>
                            <p className={`mt-3 ${body}`}>{copy.text}</p>
                            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
                                {explore("top")}
                                {session.signedIn === false && (
                                    <Link href="/alturelock/login" className="text-sm text-white/70 transition-colors hover:text-white">
                                        {t.mobile.logIn}
                                    </Link>
                                )}
                            </div>
                            {DEMO_OPEN && session.signedIn === false && <p className="mt-5 text-xs text-white/40">{copy.note}</p>}
                        </div>
                    </div>
                    <div className="mt-8 md:mt-10">
                        <ProductScreen caption={copy.previewCaption} leaving={leaving} />
                    </div>
                </div>
            </section>

            {/* How it works */}
            <section id="how-it-works" className="scroll-mt-16 bg-black !py-16 md:!py-24">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <h2 className={`${heading} max-w-[16ch]`}>{tr("Your trading. Your rules.")}{" "}<span className="font-normal">{tr("One system.")}</span></h2>
                    <p className={`mt-6 max-w-xl ${body}`}>{tr("Experience does not stop a broken rule. AltureLock catches it: you set your rules once, it checks them before every trade and sounds the alarm when one breaks.")}</p>
                    <div className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-3">
                        {STEPS.map((step) => (
                            <div key={step.title}>
                                <p className="text-xl md:text-2xl font-medium tracking-tight text-white">{tr(step.title)}</p>
                                <p className={`mt-3 ${body}`}>{tr(step.text)}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* The trading system */}
            <section className="bg-black !py-16 md:!py-24">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <div className="grid grid-cols-1 items-center gap-x-14 gap-y-10 lg:grid-cols-12">
                        <div className="min-w-0 lg:col-span-5">
                            <h2 className={heading}>{tr("Plan the trade")}{" "}<span className="font-normal">{tr("before you take it.")}</span></h2>
                            <p className={`mt-6 ${body}`}>{tr("Choose the market and the direction, then place your entry, stop loss and take profit on the chart. Your position size is worked out from the amount you are prepared to lose, and the trade is ready only when your own checks are confirmed.")}</p>
                            <p className={`mt-4 ${body}`}>{tr("Once you are in, the cockpit keeps the plan in front of you until the trade is closed and reviewed.")}</p>
                        </div>
                        <div className="min-w-0 lg:col-span-7">
                            <Shot src="/images/alturelock/trade-screen.jpg" alt="The AltureLock guided trade in progress: Bitcoin long with entry, stop loss and take profit on the chart, and the plan beside it" width={1232} height={638} caption="The guided trade, from the demo. Simulated prices." />
                        </div>
                    </div>
                </div>
            </section>

            {/* The indicator */}
            <section className="bg-black !py-16 md:!py-24">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <div className="grid grid-cols-1 items-center gap-x-14 gap-y-10 lg:grid-cols-12">
                        <div className="min-w-0 lg:col-span-7 lg:order-1 order-2">
                            <Shot src="/images/alturelock/indicator-chart.jpg" alt="The Alture &amp; Co indicator on a Bitcoin chart in TradingView: volume profile with VAH, POC and VAL, bubbles, CVD divergence lines and VWAP" width={2721} height={1476} caption="Our indicator on TradingView. Bitcoin, 15 minutes, 12 November 2026." />
                        </div>
                        <div className="min-w-0 lg:col-span-5 lg:order-2 order-1">
                            <h2 className={heading}>{tr("One indicator")}{" "}<span className="font-normal">{tr("for the whole read.")}</span></h2>
                            <p className={`mt-6 ${body}`}>{tr("Volume Profile + Footprint · Alture & Co is our TradingView indicator, bringing market context, setup structure and entry timing together on one chart.")}</p>
                            <p className={`mt-4 ${body}`}>{tr("It draws the Volume Profile, the footprint bubbles, absorption and exhaustion, CVD divergence, VWAP, market structure and Fair Value Gaps.")}</p>
                            <p className="mt-6 text-sm leading-relaxed text-white/45">{tr("It runs inside TradingView, on a Premium or Ultimate plan.")}{" "}<Link href="/indicators" className="border-b border-white/30 text-white/70 hover:border-white hover:text-white">{tr("See all our indicators")}</Link>{tr(", including free ones.")}</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* The journal */}
            <section id="journal" className="scroll-mt-16 bg-black !py-16 md:!py-24">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <div className="mb-10 md:mb-14 grid gap-x-14 gap-y-6 lg:grid-cols-12 lg:items-end">
                        <div className="lg:col-span-6">
                            <h2 className={heading}>{tr("A journal that")}{" "}<span className="font-normal">{tr("tells the truth.")}</span></h2>
                        </div>
                        <p className={`lg:col-span-6 ${body}`}>{tr("Every closed trade is recorded with its result, its setup and whether you followed your rules. Open one and you see it on the candles of that day, with your entry and exit marked. Try it below: click a day, hover the curve, open a trade.")}</p>
                    </div>
                    <p className="mb-6 text-sm text-white/55">{tr("Sample trades, not a real account.")}</p>
                    <JournalDemo framed />
                    <Link href="/journal" className="mt-8 inline-block border-b border-white/25 pb-0.5 text-sm text-white/70 transition-colors hover:border-white hover:text-white">{tr("How the journal works, and what is included →")}</Link>
                </div>
            </section>

            {/* Security of exchange connections */}
            <section id="security" className="scroll-mt-16 bg-black !py-16 md:!py-24">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <div className="grid gap-x-14 gap-y-10 lg:grid-cols-12">
                        <div className="lg:col-span-5">
                            <h2 className={`${heading} max-w-[12ch]`}>{tr("Read-only.")}{" "}<span className="font-normal">{tr("Nothing else.")}</span></h2>
                            <p className={`mt-6 max-w-md ${body}`}>{tr("AltureLock reads your trades. It never places an order, never moves a dollar.")}</p>
                        </div>
                        <dl className="lg:col-span-7 grid gap-x-12 gap-y-8 sm:grid-cols-2">
                            {[
                                ["Read-only keys only", "AltureLock accepts exchange API keys that can only read. Any key that can trade, transfer or withdraw is rejected automatically, before anything is imported. TopstepX is the one exception: its keys cannot be limited to reading, and AltureLock only reads with them."],
                                ["Checked with the exchange", "We don't take the key's word for it. When you connect, AltureLock asks the exchange itself what the key is allowed to do."],
                                ["Sealed on our server", "Your key is encrypted the moment it arrives and is never shown again, not even to you."],
                                ["Yours to cut off", "Disconnect in one click, or delete the key at your exchange. Access ends at once."],
                            ].map(([title, text]) => (
                                <div key={title}>
                                    <dt className="text-lg font-medium tracking-tight text-white">{tr(title)}</dt>
                                    <dd className={`mt-2 ${body}`}>{tr(text)}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </div>
            </section>

            {/* Integrated tools */}
            <section className="bg-black !py-16 md:!py-24">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <h2 className={`${heading} max-w-[18ch]`}>{tr("Your rules, your alarms and the market,")}{" "}<span className="font-normal">{tr("in one terminal.")}</span></h2>
                    <div className="mt-10 grid gap-10">
                        <Shot src="/images/alturelock/alarm-exit.jpg" alt="An exit signal in the AltureLock terminal: a 15-minute Bitcoin candle closes below the structure of a long trade" width={2000} height={1250} sizes="(min-width: 1280px) 1230px, 100vw" caption="Exit signal: a 15-minute candle closes below the structure of the trade." />
                        <Shot src="/images/alturelock/alarm-critical.jpg" alt="A critical alert in the AltureLock terminal: price is close to the stop loss, shown full screen until the trader confirms" width={2000} height={1250} sizes="(min-width: 1280px) 1230px, 100vw" caption="Critical alert: price close to the stop, full screen until you confirm." />
                    </div>
                    <dl className="mt-12 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
                        {TOOLS.map(([title, text]) => (
                            <div key={title}>
                                <dt className="text-lg font-medium tracking-tight text-white">{tr(title)}</dt>
                                <dd className={`mt-2 ${body}`}>{tr(text)}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            {/* What it does */}
            <section className="bg-black !py-16 md:!py-24">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <div className="grid gap-x-14 gap-y-10 lg:grid-cols-12">
                        <div className="lg:col-span-5">
                            <h2 className={`${heading} max-w-[12ch]`}>{tr("Discipline,")}{" "}<span className="font-normal">{tr("built into the trade.")}</span></h2>
                        </div>
                        <dl className="lg:col-span-7 grid gap-x-12 gap-y-8 sm:grid-cols-2">
                            {FEATURES.map((feature) => (
                                <div key={feature.title}>
                                    <dt className="text-lg font-medium tracking-tight text-white">{tr(feature.title)}</dt>
                                    <dd className={`mt-2 ${body}`}>{tr(feature.text)}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </div>
            </section>

            {/* Pricing */}
            <Pricing />

            {/* Common questions */}
            <ProductFaq />

            {/* Who it is for */}
            <section className="bg-black !pt-16 md:!pt-24 !pb-24 md:!pb-32">
                <div className="container mx-auto max-w-7xl px-4 md:px-6">
                    <h2 className={`${heading} max-w-[18ch]`}>{tr("Built for traders who")}{" "}<span className="font-normal">{tr("already know how to trade.")}</span></h2>
                    <div className="mt-10 grid gap-x-14 gap-y-8 lg:grid-cols-12">
                        <div className={`lg:col-span-7 grid gap-x-10 gap-y-5 sm:grid-cols-2 ${body}`}>
                            <p>{tr("Experienced, profitable traders rarely lose to a bad strategy. They lose to a broken rule: a trade that should have been closed and wasn't.")}</p>
                            <p>{tr("On leverage, a short delay in cutting a trade becomes a large loss. Not because you don't know better, but because under pressure everyone is human.")}</p>
                        </div>
                        <p className="lg:col-span-5 font-logo text-2xl md:text-[28px] font-light leading-snug text-white">{tr("AltureLock closes that gap. Once a setup is invalidated, there is no negotiating with it.")}</p>
                    </div>

                    <div className="mt-16 md:mt-24 flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
                        <div>
                            <p className="text-2xl md:text-3xl font-medium tracking-tight text-white">{tr("Trade with your rules locked in.")}</p>
                            <p className="mt-2 text-sm text-white/55">
                                {tr("AltureLock is offered by request.")}
                                {DEMO_OPEN && (
                                    <>
                                        {" "}
                                        <Link href="/#contact" className="border-b border-white/30 text-white hover:border-white">
                                            {tr("Request access")}
                                        </Link>
                                    </>
                                )}
                            </p>
                        </div>
                        {explore("bottom")}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ProductPage;
