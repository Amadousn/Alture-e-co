"use client";
import Image from "next/image";
import Link from "next/link";
import { useTr } from "@/app/i18n/page-copy";
import Ticker from "./ticker";

// The original opening, restored: identity, headline and two calls to action on
// the left; one AltureLock screen and three smaller real product screens on the
// right; one free first step.
const MAIN = { src: "/images/prices/academy.jpg", alt: "The Alture Academy: progress, the next lesson and the modules" };
const SMALL = [
    { label: "Trading Journal", src: "/images/prices/journal.jpg", alt: "The Trading Journal with sample trades: monthly calendar, weekly totals and results", href: "/journal" },
    { label: "Indicators", src: "/images/alturelock/indicator-chart.jpg", alt: "The Alture & Co indicator on a Bitcoin chart in TradingView", href: "/indicators" },
    { label: "AltureLock", src: "/images/prices/alturelock.jpg", alt: "The AltureLock terminal: chart, rules, alarms and the market in one screen", href: "/alturelock" },
];
const frame = "overflow-hidden rounded-lg bg-[#08080a]";

export default function ConceptHome() {
    const tr = useTr();
    return (
        <div className="bg-black">
            <section className="relative overflow-hidden !py-0">
                <div className="relative z-20 mt-[112px] w-full md:mt-[124px]">
                    <Ticker />
                </div>
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_40%,rgba(77,208,225,0.08),transparent_70%)]" />
                <div className="container relative mx-auto grid max-w-7xl gap-12 px-4 pb-20 pt-14 md:px-6 md:pt-20 lg:grid-cols-12 lg:items-center lg:gap-10">
                    <div className="lg:col-span-5">
                        <h1 className="font-logo !text-[44px] !font-extralight !leading-[1.04] !tracking-[-0.03em] text-white sm:!text-[56px] lg:!text-[62px]">
                            {tr("Learn to trade.")} <span className="font-normal">{tr("Then keep your rules.")}</span>
                        </h1>
                        <p className="mt-6 max-w-md text-[15px] leading-relaxed text-white/60">
                            {tr("A structured trading programme, AltureLock, the Trading Journal and TradingView indicators. Read-only on your exchange. Every decision stays yours.")}
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-6">
                            <Link href="/education/dashboard" className="rounded-full bg-white px-7 py-3.5 text-sm font-medium text-black transition hover:bg-white/85">{tr("Start the Introduction, free")} →</Link>
                        </div>
                    </div>

                    <figure className="min-w-0 lg:col-span-7">
                        <Link href="/education" className="glow-panel block overflow-hidden">
                            <Image src={MAIN.src} alt={MAIN.alt} width={2400} height={1500} priority sizes="(min-width: 1024px) 720px, (min-width: 640px) 100vw, 200vw" className="block aspect-[4/5] w-full object-cover object-[40%_top] sm:aspect-auto sm:h-auto" />
                        </Link>
                        <div className="mt-3 grid grid-cols-3 gap-3">
                            {SMALL.map((s) => (
                                <Link key={s.src} href={s.href} className="group block">
                                    <div className={`${frame} aspect-[16/10] transition group-hover:opacity-80`}>
                                        <Image src={s.src} alt={s.alt} width={1600} height={1000} sizes="(min-width: 1024px) 240px, 33vw" className="block h-full w-full object-cover object-left-top" />
                                    </div>
                                    <span className="mt-2.5 block font-logo text-[15px] font-light text-white/60 transition group-hover:text-white">{tr(s.label)}</span>
                                </Link>
                            ))}
                        </div>
                        <figcaption className="mt-3 text-xs text-white/35">{tr("Real product screens. The Academy and the Journal are shown with sample data.")}</figcaption>
                    </figure>
                </div>
            </section>
        </div>
    );
}
