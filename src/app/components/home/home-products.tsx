"use client";

// The homepage's four products, in the order the opening numbers them, then prices.
// Every visual is a real interface, and nothing shows
// invented results as if they belonged to a trader.

import { DEMO_OPEN } from "@/utils/launch";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { PLANS } from "@/app/components/altur/alture-lock/product-page";
import type { OutlineModule } from "@/app/components/altur/education/modules/outline";
import { PLAIN, freeLessons } from "@/app/components/altur/education/modules/plain";
import { TOTAL_STEPS } from "@/app/components/altur/education/intro/course";
import { TAGS } from "@/app/components/altur/journal/trade-review";
import { INDICATORS } from "@/app/(site)/indicators/indicators-explorer";

// Heavy interactive modules load only when their section comes near the screen.
const JournalStudio = dynamic(() => import("@/app/components/altur/journal/journal-studio"), { ssr: false });
const IndicatorShowcase = dynamic(() => import("./indicator-showcase"), { ssr: false });

const WhenNear = ({ children, height }: { children: React.ReactNode; height: number }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [near, setNear] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el || near) return;
        const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px 0px" });
        io.observe(el);
        return () => io.disconnect();
    }, [near]);
    return <div ref={ref} style={near ? undefined : { minHeight: height }}>{near ? children : null}</div>;
};

const FREE_MODULE = 1; // FREE_MODULES in integrations/education.ts
// Stable empty lists: the journal's effects depend on them.
const NO_TRADES: never[] = [];
const NO_POSITIONS: never[] = [];
const title = "font-logo !text-[40px] md:!text-[64px] !font-extralight !leading-[0.98] !tracking-[-0.02em] text-white";
const lead = "text-[15px] md:text-[17px] leading-relaxed text-white/65";
const small = "text-[11px] uppercase tracking-[0.14em] text-white/45";

const Cta = ({ href, children, solid = true }: { href: string; children: React.ReactNode; solid?: boolean }) => (
    <Link href={href} className={`group inline-flex items-center gap-3 rounded-sm px-6 py-3.5 text-sm font-semibold transition-colors ${solid ? "bg-white text-black hover:bg-[#e4e4e8]" : "border border-white/25 text-white hover:border-white"}`}>
        {children}
        <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
    </Link>
);

const Index = ({ n, name }: { n: string; name: string }) => (
    <div className="flex items-baseline gap-4 border-t border-white/[0.08] pt-5">
        <span className="text-[12px] font-medium tabular-nums text-[#4DD0E1]">{n}</span>
        <span className={small}>{name}</span>
    </div>
);

const Shot = ({ src, alt, note }: { src: string; alt: string; note?: string }) => (
    <figure>
        <div className="overflow-hidden rounded-2xl border border-white/[0.06]">
            <Image src={src} alt={alt} width={1600} height={1000} sizes="(min-width: 1024px) 860px, 100vw" className="block h-auto w-full" />
        </div>
        {note && <figcaption className="mt-2.5 text-xs text-white/40">{note}</figcaption>}
    </figure>
);

// ---------- 01 AltureLock: the real terminal, full width, nothing around it ----------

const AltureLock = () => {
    const [full, setFull] = useState(false);
    useEffect(() => {
        if (!full) return;
        const key = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
        window.addEventListener("keydown", key);
        return () => window.removeEventListener("keydown", key);
    }, [full]);
    const src = "/images/alturelock/cockpit.jpg";
    const alt = "The AltureLock terminal: live chart, planned entry, stop loss and take profit, risk and rules";
    return (
        <section className="bg-black !py-12 md:!py-16">
            <div className="container mx-auto max-w-7xl px-4 md:px-6">
                <Index n="01" name="AltureLock" />
                <div className="mt-10 grid gap-x-14 gap-y-6 lg:grid-cols-12 lg:items-end">
                    <h2 className={`lg:col-span-6 ${title}`}>Alture<span className="font-normal">Lock</span></h2>
                    <div className="lg:col-span-6">
                        <p className={lead}>Your plan on the chart: entry, stop and target, your risk and your rules, watched while the trade is open.</p>
                        <p className="mt-3 text-[13px] text-white/50">Read-only. It reads, checks and alerts. It never places a trade, executes an order or moves funds.</p>
                    </div>
                </div>
            </div>
            {/* The terminal, as wide as the screen allows */}
            <div className="relative mx-auto mt-10 max-w-6xl px-4 md:px-6">
                <button type="button" onClick={() => setFull(true)} aria-label="View the AltureLock terminal full screen" className="group relative block w-full cursor-zoom-in">
                    <div aria-hidden="true" className="pointer-events-none absolute -inset-x-10 -top-10 bottom-0 bg-[radial-gradient(closest-side,rgba(77,208,225,0.10),transparent)]" />
                    <Image src={src} alt={alt} width={2400} height={1500} sizes="(min-width: 1680px) 1632px, 100vw" className="relative block h-auto w-full rounded-[6px] shadow-[0_40px_120px_-40px_rgba(77,208,225,0.25)]" />
                    <span className="absolute right-4 top-4 rounded-sm bg-black/80 px-3 py-1.5 text-[12px] text-white opacity-80 transition-opacity group-hover:opacity-100">Full screen ⤢</span>
                </button>
            </div>
            {full && (
                <div role="dialog" aria-modal="true" aria-label="AltureLock terminal, full screen" onClick={() => setFull(false)} className="fixed inset-0 z-[100] bg-black p-2 md:p-4">
                    <Image src={src} alt={alt} fill sizes="100vw" className="object-contain" />
                    <button type="button" autoFocus onClick={() => setFull(false)} className="absolute right-4 top-4 rounded-sm bg-black/80 px-3 py-1.5 text-[12.5px] text-white">Close ✕</button>
                </div>
            )}
            <div className="container mx-auto mt-8 flex max-w-7xl flex-wrap items-center gap-x-7 gap-y-4 px-4 md:px-6">
                <Cta href="/alturelock">Explore AltureLock</Cta>
                {DEMO_OPEN && <Link href="/alturelock/demo/trade" className="border-b border-white/30 pb-1 text-sm text-white hover:border-white">Plan a trade →</Link>}
            </div>
        </section>
    );
};

// ---------- 02 Trading Journal: the real journal, empty, no sample results ----------

const JOURNAL_FEATURES = [
    ["Calendar", "Every trade on its day, with daily and weekly totals once your trades are imported."],
    ["Day notes", "Click any date to write what you saw and what you decided. A dot marks days with a note."],
    ["Trade review", "For each closed trade: the strategy, which conditions were there, how it went in your words, and a rating of the execution."],
    ["Strategy and session", "Results grouped by strategy and by trading session, so you see what works for you."],
];

const Journal = () => (
    <section className="bg-black !py-12 md:!py-16">
        <div className="container mx-auto max-w-7xl px-4 md:px-6">
            <Index n="02" name="Trading Journal" />
            <div className="mt-10 grid gap-x-14 gap-y-6 lg:grid-cols-12 lg:items-end">
                <h2 className={`lg:col-span-6 ${title}`}>Trading Journal</h2>
                <p className={`lg:col-span-6 ${lead}`}>Import your trades, then review them: by day, by week, by strategy. The journal is where you find out why, not only how much.</p>
            </div>
            <div className="mt-10 grid gap-x-10 gap-y-8 lg:grid-cols-12">
                <ul className="lg:col-span-4">
                    {JOURNAL_FEATURES.map(([h, t]) => (
                        <li key={h} className="border-t border-white/[0.06] py-4">
                            <p className="text-[15px] font-medium text-white">{h}</p>
                            <p className="mt-1 text-[13.5px] leading-relaxed text-white/55">{t}</p>
                        </li>
                    ))}
                    <li className="border-t border-white/[0.06] pt-4">
                        <p className="text-[12px] text-white/45">Review tags in the journal</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">{TAGS.map((t) => <span key={t} className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[12px] text-white/70">{t}</span>)}</div>
                    </li>
                </ul>
                <div className="min-w-0 lg:col-span-8">
                    <div className="relative max-h-[640px] overflow-hidden rounded-[10px]">
                        <WhenNear height={600}>
                            <JournalStudio trades={NO_TRADES} positions={NO_POSITIONS} framed />
                        </WhenNear>
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black to-transparent" />
                    </div>
                    <p className="mt-3 text-xs text-white/40">The real journal before a first import: empty, with no sample trades or results.</p>
                </div>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                <Cta href="/journal">Explore the Journal</Cta>
                <span className="text-[13px] text-white/45">Free to start. The full journal is ${PLANS.find((p) => p.name === "Journal")!.monthly} / month.</span>
            </div>
        </div>
    </section>
);

// ---------- 03 Indicators: exact prices, then the real TradingView showcase ----------

const Indicators = () => {
    const paid = INDICATORS.filter((x) => x.price > 0);
    const free = INDICATORS.filter((x) => x.price === 0);
    return (
        <section className="bg-black !py-12 md:!py-16">
            <div className="container mx-auto max-w-7xl px-4 md:px-6">
                <Index n="03" name="TradingView Indicators" />
                <div className="mt-10 grid gap-x-14 gap-y-6 lg:grid-cols-12 lg:items-end">
                    <h2 className={`lg:col-span-6 ${title}`}>Indicators</h2>
                    <p className={`lg:col-span-6 ${lead}`}>Volume Profile, footprint and order flow on your TradingView chart. <span className="text-white">Live on TradingView now.</span></p>
                </div>
                <div className="mt-10 grid gap-3 md:grid-cols-2">
                    <div className="rounded-2xl bg-white/[0.025] p-6">
                        <p className="text-[13px] font-medium text-white">Paid indicators <span className="text-white/45">· billed monthly</span></p>
                        <ul className="mt-3">
                            {paid.map((x) => (
                                <li key={x.id} className="flex items-baseline justify-between gap-4 border-t border-white/[0.06] py-3">
                                    <span className="text-[15px] text-white/85">{x.name}</span>
                                    <span className="shrink-0 tabular-nums"><span className="text-[18px] text-white">${x.price}</span><span className="text-[13px] text-white/45"> / month</span></span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="rounded-2xl bg-white/[0.025] p-6">
                        <p className="text-[13px] font-medium text-white">Free indicators <span className="text-white/45">· free on TradingView</span></p>
                        <ul className="mt-3">
                            {free.map((x) => (
                                <li key={x.id} className="flex items-baseline justify-between gap-4 border-t border-white/[0.06] py-3">
                                    <span className="text-[15px] text-white/85">{x.name}</span>
                                    <span className="shrink-0 text-[15px] text-[#4DD0E1]">Free</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
                <div className="mt-12">
                    <WhenNear height={760}>
                        <IndicatorShowcase />
                    </WhenNear>
                </div>
            </div>
        </section>
    );
};

// ---------- 04 Education: the real Academy, what is free, the path, two offers ----------

const Education = ({ PROGRAMME }: { PROGRAMME: OutlineModule[] }) => {
    const m1 = PROGRAMME.find((m) => m.n === FREE_MODULE)!;
    const free1 = freeLessons(m1.lessons.length);
    const total = PROGRAMME.reduce((s, m) => s + m.lessons.length, 0);
    return (
        <section className="bg-black !py-12 md:!py-16">
            <div className="container mx-auto max-w-7xl px-4 md:px-6">
                <Index n="04" name="Alture Education" />
                <div className="mt-10 grid gap-x-14 gap-y-6 lg:grid-cols-12 lg:items-end">
                    <h2 className={`lg:col-span-6 ${title}`}>Education</h2>
                    <p className={`lg:col-span-6 ${lead}`}>A structured programme from zero: {PROGRAMME.length} modules, {total} lessons, each built on exercises and real charts, with your own dashboard to follow where you are.</p>
                </div>

                {/* The dashboard, large, with what it shows */}
                <div className="mt-10 grid gap-x-10 gap-y-6 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                        <Shot src="/images/education/inside-academy.jpg" alt="The Alture Academy dashboard" note="The real Academy dashboard." />
                    </div>
                    <div className="lg:col-span-4">
                        <p className="text-[18px] font-medium text-white">Your dashboard</p>
                        <ul className="mt-3 space-y-3 text-[14px] leading-relaxed text-white/65">
                            <li><span className="text-white">Where you start.</span> A first step, then always the next one, so you pick up where you stopped.</li>
                            <li><span className="text-white">Your progress.</span> Introduction, lessons completed and skills shown in exercises.</li>
                            <li><span className="text-white">Your route.</span> All {PROGRAMME.length} modules in order, each marked open or for members.</li>
                            <li><span className="text-white">Practice.</span> A Skills Lab, a practice journal and a weekly report.</li>
                        </ul>
                        <div className="mt-6 rounded-2xl bg-[radial-gradient(120%_80%_at_0%_0%,rgba(77,208,225,0.07),transparent_60%),rgba(255,255,255,0.025)] p-5">
                            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#4DD0E1]">Free, before you buy</p>
                            <p className="mt-2 text-[14px] text-white/80">The whole Introduction ({TOTAL_STEPS} activities), and the first {free1} of {m1.lessons.length} lessons of Module {m1.n}.</p>
                            <div className="mt-4"><Cta href="/education/introduction">Start Learning for Free</Cta></div>
                        </div>
                    </div>
                </div>

                {/* The path */}
                <p className="mt-16 text-[18px] font-medium text-white">The seven modules, in order</p>
                <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {PROGRAMME.map((m) => (
                        <li key={m.n} className="bg-black p-4">
                            <p className="flex justify-between text-[11px] text-white/40"><span>{String(m.n).padStart(2, "0")} · {PLAIN[m.n].stage}</span><span>{m.lessons.length} lessons</span></p>
                            <p className="mt-2 text-[15px] font-medium text-white">{m.title}</p>
                            <p className="mt-1 text-[13px] leading-relaxed text-white/55">{PLAIN[m.n].short}</p>
                            <p className={`mt-2 text-[12px] ${m.n === FREE_MODULE ? "text-[#4DD0E1]" : "text-white/35"}`}>{m.n === FREE_MODULE ? `First ${free1} lessons free` : "Full programme"}</p>
                        </li>
                    ))}
                    <li className="bg-black p-4 text-[13px] leading-relaxed text-white/50"><span className="text-white">From no experience.</span> Each module uses only what the ones before it taught.</li>
                </ol>

                {/* Two ways to join */}
                <div className="mt-12 grid gap-3 md:grid-cols-2">
                    <div className="rounded-2xl bg-white/[0.025] p-6">
                        <div className="flex items-baseline justify-between"><p className="text-[16px] font-medium text-white">Structured Education</p><p className="text-[12px] text-white/45">One-time</p></div>
                        <p className="mt-1 font-logo text-[36px] font-extralight tabular-nums text-white">$1,249</p>
                        <p className="mt-1 text-[13.5px] text-white/60">The programme at your own pace, with two live group sessions a month, the private community and events.</p>
                        <div className="mt-4"><Cta href="/education" solid={false}>See the programme</Cta></div>
                    </div>
                    <div className="rounded-2xl bg-[radial-gradient(120%_80%_at_0%_0%,rgba(77,208,225,0.07),transparent_60%),rgba(255,255,255,0.025)] p-6">
                        <div className="flex items-baseline justify-between"><p className="text-[16px] font-medium text-white">Private Mentorship</p><p className="text-[12px] text-white/45">One-time · application only</p></div>
                        <p className="mt-1 font-logo text-[36px] font-extralight tabular-nums text-white">$3,000</p>
                        <p className="mt-1 text-[13.5px] text-white/60">A mentor guides you one to one through the seven modules, with live-market sessions and individual trade and journal reviews.</p>
                        <div className="mt-4"><Cta href="/education#mentorship" solid={false}>About Private Mentorship</Cta></div>
                    </div>
                </div>
            </div>
        </section>
    );
};

// ---------- Prices, in one compact list ----------

const Prices = () => {
    const by = (n: string) => PLANS.find((p) => p.name === n)!;
    const rows: { group: string; name: string; price: string; per: string; text: string; href: string }[] = [
        { group: "Software", name: "Free Journal", price: "$0", per: "/ month", text: by("Free").text, href: "/journal#pricing" },
        { group: "Software", name: "Trading Journal", price: `$${by("Journal").monthly}`, per: "/ month", text: by("Journal").text, href: "/journal#pricing" },
        { group: "Software", name: "Terminal", price: `$${by("Terminal").monthly}`, per: "/ month", text: by("Terminal").text, href: "/alturelock#pricing" },
        { group: "Software", name: "AltureLock", price: `$${by("AltureLock").monthly}`, per: "/ month", text: by("AltureLock").text, href: "/alturelock#pricing" },
        ...INDICATORS.filter((x) => x.price > 0).map((x) => ({ group: "Indicators", name: x.name, price: `$${x.price}`, per: "/ month", text: "Paid indicator, billed monthly. Live on TradingView.", href: `/indicators#${x.id}` })),
        { group: "Indicators", name: "Free indicators", price: "$0", per: "", text: `${INDICATORS.filter((x) => x.price === 0).map((x) => x.name).join(", ")}. Free on TradingView.`, href: "/indicators" },
        { group: "Education", name: "Structured Education", price: "$1,249", per: "one-time", text: "Seven modules, two live group sessions a month, the private community and events.", href: "/education" },
        { group: "Education", name: "Private Mentorship", price: "$3,000", per: "one-time", text: "Application only. One-to-one guidance through the seven modules.", href: "/education#mentorship" },
    ];
    const groups = ["Software", "Indicators", "Education"] as const;
    const [tab, setTab] = useState<(typeof groups)[number]>("Software");
    const shown = rows.filter((r) => r.group === tab);
    return (
        <section className="bg-black !py-12 md:!py-16">
            <div className="container mx-auto max-w-7xl px-4 md:px-6">
                <Index n="05" name="Prices" />
                <h2 className="mt-10 font-logo !text-[36px] md:!text-[52px] !font-extralight !leading-[1.05] text-white">Prices, <span className="font-normal">at a glance.</span></h2>
                <div role="tablist" aria-label="Prices" className="mt-10 inline-flex rounded-full bg-white/[0.04] p-1 text-[13px]">
                    {groups.map((g) => (
                        <button key={g} type="button" role="tab" aria-selected={tab === g} onClick={() => setTab(g)} className={`rounded-full px-4 py-2 transition-colors sm:px-5 ${tab === g ? "bg-white text-black" : "text-white/60 hover:text-white"}`}>{g}</button>
                    ))}
                </div>
                <div role="tabpanel" className={`mt-6 grid gap-3 sm:grid-cols-2 ${shown.length > 3 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
                    {shown.map((r) => (
                        <Link key={r.name} href={r.href} className="group flex flex-col rounded-2xl bg-white/[0.025] p-6 transition-colors hover:bg-white/[0.045]">
                            <span className="text-[14px] text-white/70">{r.name}</span>
                            <span className="mt-5 block">
                                <span className="font-logo text-[40px] font-extralight leading-none tabular-nums text-white">{r.price}</span>
                                {r.per && <span className="ml-1.5 text-[13px] text-white/45">{r.per}</span>}
                            </span>
                            <span className="mt-4 flex-1 text-[13.5px] leading-relaxed text-white/50">{r.text}</span>
                            <span className="mt-5 text-[13px] text-white/60 group-hover:text-white">See →</span>
                        </Link>
                    ))}
                </div>
                <p className="mt-5 text-xs text-white/40">Prices in US dollars. AltureLock includes the Journal, the Terminal and two premium indicators. Subscriptions can be cancelled at any time and run to the end of the paid period. <Link href="/alturelock#pricing" className="border-b border-white/30 text-white/60 hover:text-white">Compare every plan</Link>.</p>
            </div>
        </section>
    );
};

const HomeProducts = ({ programme }: { programme: OutlineModule[] }) => (
    <div id="what-we-offer">
        <style>{`@keyframes hp-in{from{opacity:0}to{opacity:1}}@media (prefers-reduced-motion: reduce){[style*=hp-in]{animation:none!important}}`}</style>
        <AltureLock />
        <Journal />
        <Indicators />
        <Education PROGRAMME={programme} />
        <Prices />
    </div>
);

export default HomeProducts;
