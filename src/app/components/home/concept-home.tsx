"use client";
import Image from "next/image";
import Link from "next/link";
import Ticker from "./ticker";

// The original opening, restored: identity, headline and two calls to action on
// the left; one AltureLock screen and three smaller real product screens on the
// right; the four products as a compact grid under the calls to action.
const MAIN = { src: "/images/education/inside-academy.jpg", alt: "The Alture Academy dashboard: the next lesson and the seven modules" };
const SMALL = [
    { label: "Trading Journal", src: "/images/home/journal-empty.jpg", alt: "The Trading Journal before a first import", href: "/journal" },
    { label: "Indicators", src: "/images/alturelock/indicator-chart.jpg", alt: "The Alture & Co indicator on a Bitcoin chart in TradingView", href: "/indicators" },
    { label: "AltureLock", src: "/images/alturelock/cockpit.jpg", alt: "The AltureLock terminal: chart, rules, alarms and the market in one screen", href: "/alturelock" },
];
const NAV = [
    { name: "Education", note: "Seven-module programme", href: "/education" },
    { name: "AltureLock", note: "Trading workspace", href: "/alturelock" },
    { name: "Trading Journal", note: "Import and review", href: "/journal" },
    { name: "Indicators", note: "Live on TradingView", href: "/indicators" },
];
const frame = "overflow-hidden rounded-xl border border-white/[0.07] bg-[#08080a] shadow-[0_30px_90px_rgba(0,0,0,.8)]";

export default function ConceptHome() {
    return (
        <div className="bg-black">
            <section className="relative overflow-hidden !py-0">
                <div className="relative z-20 mt-[112px] w-full md:mt-[124px]">
                    <Ticker />
                </div>
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_40%,rgba(77,208,225,0.08),transparent_70%)]" />
                <div className="container relative mx-auto grid max-w-7xl gap-12 px-4 pb-20 pt-14 md:px-6 md:pt-20 lg:grid-cols-12 lg:items-center lg:gap-10">
                    <div className="lg:col-span-5">
                        <p className="text-[11px] uppercase tracking-[0.32em] text-white/45">Alture &amp; Co.</p>
                        <h1 className="mt-6 font-sans !text-[44px] !font-light !leading-[1.04] !tracking-[-0.03em] text-white sm:!text-[56px] lg:!text-[62px]">
                            Learn to trade. <span className="text-[#4DD0E1]">Then keep your rules.</span>
                        </h1>
                        <p className="mt-6 max-w-md text-[15px] leading-relaxed text-white/60">
                            A structured trading programme, AltureLock, the Trading Journal and TradingView indicators. Read-only on your exchange. Every decision stays yours.
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-6">
                            <Link href="/education/dashboard" className="rounded-sm bg-white px-6 py-3.5 text-sm font-medium text-black transition hover:bg-white/85">Start the Introduction, free →</Link>
                            <Link href="/alturelock" className="border-b border-white/40 pb-0.5 text-sm font-medium text-white transition hover:border-white">Explore AltureLock →</Link>
                        </div>
                        <nav aria-label="Products" className="mt-12 grid max-w-md grid-cols-2 gap-2 text-sm">
                            {NAV.map((p) => (
                                <Link key={p.href} href={p.href} className="group rounded-xl bg-white/[0.025] px-4 py-3.5 transition hover:bg-white/[0.05]">
                                    <span className="block font-medium text-white">{p.name} <span className="text-white/30 transition group-hover:text-[#4DD0E1]">→</span></span>
                                    <span className="mt-0.5 block text-xs text-white/45">{p.note}</span>
                                </Link>
                            ))}
                        </nav>
                    </div>

                    <figure className="min-w-0 lg:col-span-7">
                        <Link href="/education" className="glow-panel block overflow-hidden">
                            <Image src={MAIN.src} alt={MAIN.alt} width={2400} height={1500} priority sizes="(min-width: 1024px) 720px, 100vw" className="block h-auto w-full" />
                        </Link>
                        <div className="mt-3 grid grid-cols-3 gap-3">
                            {SMALL.map((s) => (
                                <Link key={s.src} href={s.href} className="group block">
                                    <div className={`${frame} aspect-[16/10] transition group-hover:border-white/25`}>
                                        <Image src={s.src} alt={s.alt} width={1600} height={1000} sizes="(min-width: 1024px) 240px, 33vw" className="block h-full w-full object-cover object-left-top" />
                                    </div>
                                    <span className="mt-2 block text-[10.5px] uppercase tracking-[0.14em] text-white/45 transition group-hover:text-white">{s.label}</span>
                                </Link>
                            ))}
                        </div>
                        <figcaption className="mt-3 text-xs text-white/35">Real product screens. The Journal is shown empty, before a first import.</figcaption>
                    </figure>
                </div>
            </section>
        </div>
    );
}
