"use client";

// Test page — Education, final. Opening with the first exercise, the free Introduction,
// the real Academy, the seven modules, two offers, and one Private Mentorship application.
// Free access follows the real rule: the Introduction is free, and a free module opens
// the same lessons the module route opens (ceil(lessons / 2) - 1). Remove before going live.

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import StepView from "@/app/components/altur/education/intro/steps";
import { ALL_STEPS, STAGES, TOTAL_STEPS } from "@/app/components/altur/education/intro/course";
import type { OutlineModule } from "@/app/components/altur/education/modules/outline";
import { PLAIN } from "@/app/components/altur/education/modules/plain";
import MentorshipApply, { openMentorshipApplication } from "@/app/components/altur/education/mentorship-apply";
import FrenchLayer from "@/app/i18n/french-layer";
import { useEduTr } from "@/app/i18n/education-copy";
import { LAUNCH_DATE } from "@/utils/launch";
import BuyEducation from "@/app/components/altur/education/modules/buy";
import { MOD_COLOR } from "@/app/components/altur/education/academy/home";

const C = "#4DD0E1";
const P = "#E955A8";
const card = "rounded-2xl bg-white/[0.025]";
const label = "text-[13px] text-white/45";
const h2 = "font-logo text-[36px] font-extralight leading-[1.05] tracking-[-0.02em] text-white md:text-[52px]";
const freeCount = (n: number) => Math.ceil(n / 2) - 1; // same rule as /education/module/[n]
const INTRO_STEPS = TOTAL_STEPS; // the same count the Academy shows

const FreeCta = ({ wide }: { wide?: boolean }) => {
    const tr = useEduTr();
    return (
    <Link href="/education/dashboard" className={`inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-center text-sm font-medium text-black transition hover:bg-[#e4e4e8] ${wide ? "w-full sm:w-auto" : ""}`}>{tr("Start the Introduction, free")}{" "}<span aria-hidden="true">→</span></Link>
    );
};

// ---------- The first exercise: the first chart exercise of the free Introduction.
const FIRST = ALL_STEPS.find((s) => s.kind === "pick" && s.prompt === "Click the most recent candle on this chart.")!;

const Exercise = () => {
    const tr = useEduTr();
    const [n, setN] = useState(0);
    const [ok, setOk] = useState(false);
    return (
        <div className={`${card} p-4 md:p-6`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="max-w-2xl">
                    <p className="text-[12px] font-medium text-[#4DD0E1]">{tr("Try the first exercise · 10 seconds")}</p>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-white/70">A chart shows a price over time. Each small bar is called a <span className="text-white">candle</span>: one period of Bitcoin&apos;s price. Time runs from left to right. <span className="text-white">Your task: click the newest candle.</span> Right or wrong, you get an explanation.</p>
                </div>
                <button type="button" onClick={() => { setN(n + 1); setOk(false); }} className="text-[12px] text-white/45 underline-offset-4 hover:text-white hover:underline">Start again</button>
            </div>
            <div key={n} className="mt-3"><FrenchLayer><StepView step={FIRST} done={{}} onDone={() => setOk(true)} go={() => {}} /></FrenchLayer></div>
            {ok && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#4DD0E1]/[0.06] px-4 py-3">
                    <p className="text-[13.5px] text-white/85">That is how every lesson works: a real chart, one task, an explanation. The rest of the Introduction is free too.</p>
                    <Link href="/education/dashboard" className="text-[13.5px] font-semibold text-[#4DD0E1] hover:text-white">Continue for free →</Link>
                </div>
            )}
            <p className="mt-3 text-[11px] text-white/35">Historical BTCUSDT candles from Bybit public data, frozen for teaching. Not live.</p>
        </div>
    );
};

const Lock = ({ className = "" }: { className?: string }) => (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={`inline-block h-3.5 w-3.5 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.3"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>
);

// ---------- Free and paid, from the real access rule.
const Free = ({ freeModules, PROGRAMME }: { freeModules: number[]; PROGRAMME: OutlineModule[] }) => {
    const tr = useEduTr();
    const partly = PROGRAMME.filter((m) => freeModules.includes(m.n));
    const paidModules = PROGRAMME.filter((m) => !freeModules.includes(m.n));
    return (
        <div className="grid gap-3 md:grid-cols-[1.15fr_1fr]">
            <div className="rounded-2xl bg-[radial-gradient(120%_80%_at_0%_0%,rgba(77,208,225,0.07),transparent_60%),rgba(255,255,255,0.025)] p-6 md:p-8">
                <p className="text-[13px] font-medium text-[#4DD0E1]">{tr("Free")}</p>
                <p className="mt-3 text-[16px] font-semibold">{tr("The Introduction, complete")}</p>
                <p className="mt-1 text-[13px] text-white/55">{INTRO_STEPS}{" "}{tr("activities, from what Bitcoin is to a simulated trade on a real chart.")}</p>
                <ol className="mt-3 grid gap-x-4 gap-y-1 text-[13px] text-white/75 sm:grid-cols-2">
                    {STAGES.map((s) => <li key={s.id}><span className="text-white/35">{tr(s.word)} ·</span> {tr(s.topic)}</li>)}
                </ol>
                {partly.map((m) => (
                    <div key={m.n} className="mt-6 border-t border-white/[0.06] pt-5">
                        <p className="text-[16px] font-semibold">Module {m.n}, {tr("first")} {freeCount(m.lessons.length)} {tr("of")} {m.lessons.length}{tr("of") === "of" ? " lessons" : ""}</p>
                        <ul className="mt-2 grid gap-x-4 gap-y-1 text-[13px] text-white/75 sm:grid-cols-2">
                            {m.lessons.slice(0, freeCount(m.lessons.length)).map((l) => <li key={l.title}><span className="text-[#4DD0E1]">✓</span> {tr(l.title)}</li>)}
                        </ul>
                    </div>
                ))}
                <div className="mt-5"><FreeCta wide /></div>
            </div>
            <div className={`${card} p-6 md:p-8`}>
                <p className="flex items-center gap-2 text-[13px] font-medium text-white/50"><Lock className="text-white/45" />{tr("With the full programme")}</p>
                {partly.map((m) => (
                    <div key={m.n} className="mt-3">
                        <p className="text-[14px] font-semibold">{tr("The rest of Module")}{" "}{m.n}</p>
                        <ul className="mt-1.5 space-y-1 text-[13px] text-white/55">
                            {m.lessons.slice(freeCount(m.lessons.length)).map((l) => <li key={l.title} className="flex items-center gap-2.5"><span className="h-1 w-1 rounded-full bg-white/25" />{tr(l.title)}</li>)}
                        </ul>
                    </div>
                ))}
                <div className="mt-6 border-t border-white/[0.06] pt-5">
                    <p className="text-[14px] font-semibold">{tr("Modules")}{" "}{paidModules[0]?.n}{" "}{tr("to")}{" "}{paidModules[paidModules.length - 1]?.n}</p>
                    <ul className="mt-1.5 space-y-1 text-[13px] text-white/55">{paidModules.map((m) => <li key={m.n} className="flex items-center gap-2.5"><span className="h-1.5 w-1.5 rounded-full" style={{ background: MOD_COLOR[m.n - 1], opacity: 0.6 }} />{tr(m.title)}<span className="text-white/30">· {m.lessons.length}{" "}{tr("lessons")}</span></li>)}</ul>
                </div>
            </div>
        </div>
    );
};

// ---------- The real Academy, as a free visitor sees it.
// Short silent loops recorded from the real product (public/videos/education). Each shows one thing:
// opening the next step, a chart exercise, a simulated trade, the journal entry it leaves.
const SHOTS = [
    { src: "/images/education/inside-academy.jpg", demo: "academy", title: "Your Academy", line: "Where you are in the journey, and one click to the next step.", href: "/education/dashboard" },
    { src: "/images/education/inside-chart.jpg", demo: "chart", title: "Exercises on real charts", line: "Historical Bitcoin candles. Click, mark, decide, and each answer is explained.", href: "/education/introduction?lesson=4&step=2" },
    { src: "/images/education/inside-lesson.jpg", title: "The lesson reader", line: "Short steps, one idea at a time, in each module's colour.", href: "/education/dashboard" },
    { src: "/images/education/inside-trade.jpg", demo: "trade", title: "Simulated trading", line: "Direction, stop, target and leverage, then the real candles replay. No real money.", href: "/education/introduction?lesson=11&step=1" },
    { src: "/images/education/inside-journal.jpg", demo: "journal", title: "Practice journal", line: "Every simulated trade, with why you took it.", href: "/education/dashboard?view=journal" },
]

// A recorded loop that plays only on screen, can be paused, and stays still with reduced motion.
const Demo = ({ name, alt }: { name: string; alt: string }) => {
    const box = useRef<HTMLDivElement>(null);
    const [seen, setSeen] = useState(false);
    const [paused, setPaused] = useState(false);
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
        const el = box.current;
        if (!el) return;
        const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: "120px" });
        io.observe(el);
        return () => io.disconnect();
    }, []);
    const playing = seen && !paused;
    return (
        <div ref={box} className="absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={playing ? `/videos/education/${name}.webp` : `/videos/education/${name}-poster.jpg`} alt={alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
            <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setPaused(!paused); }} aria-label={paused ? "Play the demonstration" : "Pause the demonstration"} className="absolute bottom-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/60 text-[11px] text-white/80 backdrop-blur transition-colors hover:text-white">
                {paused ? "▶" : "❚❚"}
            </button>
        </div>
    );
};

const Academy = () => {
    const tr = useEduTr();
    return (
    <div className="grid gap-3 md:grid-cols-6">
        {SHOTS.map((s, i) => (
            <Link key={s.src} href={s.href} className={`group overflow-hidden ${card} transition-colors hover:bg-white/[0.045] ${i < 2 ? "md:col-span-3" : "md:col-span-2"}`}>
                <div className="relative aspect-[16/10] overflow-hidden">
                    {s.demo ? <Demo name={s.demo} alt={`${s.title}: recorded from the real Alture Academy`} /> : <Image src={s.src} alt={`${s.title}: the real Alture Academy screen`} fill sizes="(min-width: 768px) 560px, 100vw" className="object-cover object-top" />}
                </div>
                <div className="flex items-start justify-between gap-3 p-4">
                    <div>
                        <p className="text-[15px] font-semibold">{tr(s.title)}</p>
                        <p className="mt-1 text-[13px] text-white/60">{tr(s.line)}</p>
                    </div>
                    <span className="mt-0.5 shrink-0 text-[13px] text-[#4DD0E1] group-hover:translate-x-0.5">{tr("Open →")}</span>
                </div>
            </Link>
        ))}
    </div>
    );
};

// ---------- The seven modules: plain wording is shared with the homepage.

// One simple drawing per module, each showing the module's idea.
const Visual = ({ n }: { n: number }) => {
    const tr = useEduTr();
    const t = "fill-white/60 text-[9px]";
    switch (n) {
        case 1:
            return (
                <svg viewBox="0 0 160 70" className="h-full w-full" aria-hidden="true">
                    <circle cx="28" cy="30" r="10" stroke={C} fill="none" strokeWidth="1.5" /><text x="28" y="56" textAnchor="middle" className={t}>{tr("Buyer")}</text>
                    <circle cx="132" cy="30" r="10" stroke={P} fill="none" strokeWidth="1.5" /><text x="132" y="56" textAnchor="middle" className={t}>{tr("Seller")}</text>
                    <path d="M42 30h76" stroke="#fff" opacity=".3" strokeWidth="1.5" strokeDasharray="3 3" />
                    <rect x="62" y="20" width="36" height="20" rx="3" fill="#fff" /><text x="80" y="33" textAnchor="middle" className="fill-black text-[9px] font-semibold">{tr("Price")}</text>
                </svg>
            );
        case 2:
            return (
                <svg viewBox="0 0 160 70" className="h-full w-full" aria-hidden="true">
                    <path d="M6 50l10-12 6 5 12-16 6 5 10-14" stroke={C} fill="none" strokeWidth="1.8" /><text x="28" y="66" textAnchor="middle" className={t}>{tr("Up")}</text>
                    <path d="M60 18l10 12 6-5 12 16 6-5 10 14" stroke={P} fill="none" strokeWidth="1.8" /><text x="82" y="66" textAnchor="middle" className={t}>{tr("Down")}</text>
                    <path d="M116 22v28M154 22v28" stroke="#fff" opacity=".2" strokeWidth="1.5" />
                    <path d="M118 38l7-12 7 22 7-22 7 22 6-10" stroke="#fff" fill="none" strokeWidth="1.5" opacity=".75" /><text x="135" y="66" textAnchor="middle" className={t}>{tr("Sideways")}</text>
                </svg>
            );
        case 3:
            return (
                <svg viewBox="0 0 160 70" className="h-full w-full" aria-hidden="true">
                    <path d="M8 30l30-18" stroke="#fff" fill="none" strokeWidth="1.5" /><path d="M88 30l30-18" stroke="#fff" fill="none" strokeWidth="1.5" />
                    {[6, 8, 5, 7].map((h, i) => <rect key={i} x={10 + i * 8} y={54 - h} width="5" height={h} fill="#fff" opacity=".35" />)}
                    {[18, 24, 20, 26].map((h, i) => <rect key={i} x={90 + i * 8} y={54 - h} width="5" height={h} fill={C} />)}
                    <text x="24" y="66" textAnchor="middle" className={t}>{tr("Little traded")}</text><text x="104" y="66" textAnchor="middle" className={t}>{tr("Much traded")}</text>
                </svg>
            );
        case 4:
            return (
                <svg viewBox="0 0 160 70" className="h-full w-full" aria-hidden="true">
                    {["Plan written", "Loss limit set", "Under daily limit"].map((r, i) => (
                        <g key={r}>
                            <rect x="30" y={8 + i * 19} width="12" height="12" rx="2" stroke={i < 2 ? C : P} fill="none" strokeWidth="1.5" />
                            {i < 2 ? <path d={`M33 ${14 + i * 19}l3 3 5-6`} stroke={C} fill="none" strokeWidth="1.5" /> : <path d={`M33 ${11 + i * 19}l6 6m0-6l-6 6`} stroke={P} strokeWidth="1.5" />}
                            <text x="50" y={18 + i * 19} className="fill-white/70 text-[9.5px]">{tr(r)}</text>
                        </g>
                    ))}
                </svg>
            );
        case 5:
            return (
                <svg viewBox="0 0 160 70" className="h-full w-full" aria-hidden="true">
                    <path d="M30 12h80" stroke={C} strokeWidth="1.5" /><text x="114" y="15" className="fill-white/70 text-[9px]">{tr("Take profit")}</text>
                    <path d="M30 40h80" stroke="#fff" strokeWidth="1.5" /><text x="114" y="43" className="fill-white/70 text-[9px]">{tr("Entry")}</text>
                    <path d="M30 56h80" stroke={P} strokeWidth="1.5" /><text x="114" y="59" className="fill-white/70 text-[9px]">{tr("I'm wrong")}</text>
                    <rect x="52" y="12" width="14" height="28" fill={C} opacity=".18" /><rect x="52" y="40" width="14" height="16" fill={P} opacity=".18" />
                </svg>
            );
        case 6:
            return (
                <svg viewBox="0 0 160 70" className="h-full w-full" aria-hidden="true">
                    {([["Followed the plan", "Loss", true], ["Broke a rule", "Win", false]] as const).map(([a, b, ok], i) => (
                        <g key={i}>
                            <text x="8" y={24 + i * 26} className="fill-white/75 text-[9.5px]">{tr(a)}</text>
                            <text x="96" y={24 + i * 26} className="fill-white/40 text-[9px]">{tr(b)}</text>
                            <rect x="124" y={13 + i * 26} width="28" height="15" rx="2" fill={ok ? C : P} opacity=".2" />
                            <text x="138" y={24 + i * 26} textAnchor="middle" className="text-[9px] font-semibold" fill={ok ? C : P}>{ok ? tr("Good") : tr("Bad")}</text>
                        </g>
                    ))}
                </svg>
            );
        default:
            return (
                <svg viewBox="0 0 160 70" className="h-full w-full" aria-hidden="true">
                    <path d="M8 22h144" stroke={P} strokeWidth="1" strokeDasharray="3 3" opacity=".7" /><text x="152" y="16" textAnchor="end" className="fill-white/45 text-[8.5px]">{tr("Weekly limit")}</text>
                    {[10, 6, 14, 4, 9].map((h, i) => (
                        <g key={i}>
                            <rect x={22 + i * 26} y={50 - h} width="16" height={h} rx="1" fill={C} opacity=".6" />
                            <text x={30 + i * 26} y="63" textAnchor="middle" className={t}>{"MTWTF"[i]}</text>
                        </g>
                    ))}
                </svg>
            );
    }
};

const Modules = ({ freeModules, PROGRAMME }: { freeModules: number[]; PROGRAMME: OutlineModule[] }) => {
    const tr = useEduTr();
    const TOTAL = PROGRAMME.reduce((s, m) => s + m.lessons.length, 0);
    const [open, setOpen] = useState<number | null>(null);
    return (
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PROGRAMME.map((m) => {
                const p = PLAIN[m.n];
                const on = open === m.n;
                const free = freeModules.includes(m.n) ? freeCount(m.lessons.length) : 0;
                return (
                    <li key={m.n} style={{ backgroundImage: `radial-gradient(120% 70% at 0% 0%, ${MOD_COLOR[m.n - 1]}1f, transparent 60%)` }} className={`flex flex-col rounded-2xl bg-white/[0.025] transition-colors ${on ? "sm:col-span-2 bg-white/[0.04]" : "hover:bg-white/[0.045]"}`}>
                        <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : m.n)} className="flex flex-1 flex-col p-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4DD0E1]">
                            <span className="flex items-center justify-between gap-2 text-[11px] text-white/45">
                                <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: MOD_COLOR[m.n - 1], boxShadow: `0 0 10px ${MOD_COLOR[m.n - 1]}` }} />Module {m.n} · {tr(p.stage)}</span>
                                <span>{m.lessons.length}{" "}{tr("lessons")}</span>
                            </span>
                            <span className="mt-3 block h-[62px]"><Visual n={m.n} /></span>
                            <span className="mt-3 text-[16px] font-semibold leading-snug text-white">{tr(m.title)}</span>
                            <span className="mt-1.5 text-[13.5px] leading-relaxed text-white/65">{tr(p.plain)}</span>
                            <span className="mt-3 flex items-center justify-between gap-2 text-[12px]">
                                <span className={`flex items-center gap-1.5 ${free ? "text-[#4DD0E1]" : "text-white/40"}`}>{free ? `${free} ${tr("lessons free")}` : <><Lock />{tr("Full programme")}</>}</span>
                                <span className="text-white/55">{on ? tr("Close") : tr("Details")}</span>
                            </span>
                        </button>
                        {on && (
                            <div className="grid gap-5 border-t border-white/[0.06] p-4 sm:grid-cols-2">
                                <div>
                                    <p className={label}>{tr("By the end")}</p>
                                    <ul className="mt-2 space-y-1.5 text-[13.5px] text-white/80">{p.after.map((a) => <li key={a} className="flex gap-2"><span className="text-[#4DD0E1]">✓</span>{tr(a)}</li>)}</ul>
                                </div>
                                <div>
                                    <p className={label}>{tr("Lessons")}</p>
                                    <ul className="mt-2 space-y-1 text-[13px]">{m.lessons.map((l, i) => <li key={l.title} className={i < free ? "text-white/80" : "text-white/50"}>{i < free ? <span className="text-[#4DD0E1]">Free · </span> : null}{tr(l.title)}</li>)}</ul>
                                </div>
                            </div>
                        )}
                    </li>
                );
            })}
            <li className="relative flex flex-col overflow-hidden rounded-2xl bg-white/[0.025] p-4" style={{ backgroundImage: "radial-gradient(120% 80% at 100% 100%, rgba(255,255,255,0.06), transparent 60%)" }}>
                <span className="text-[11px] text-white/45">{tr("The full path")}</span>
                <span className="mt-3 font-logo text-[52px] font-extralight leading-none tabular-nums text-white">{TOTAL}</span>
                <span className="mt-1 text-[14px] text-white/80">{tr("lessons, in order")}</span>
                <span className="mt-4 flex gap-1" aria-hidden="true">{PROGRAMME.map((m) => <span key={m.n} className="h-[3px] flex-1 rounded-full" style={{ background: MOD_COLOR[m.n - 1], opacity: 0.75, flexGrow: m.lessons.length }} />)}</span>
                <span className="mt-4 flex-1 text-[13px] leading-relaxed text-white/55">{tr("You start with no experience. Each module only uses what the ones before it taught.")}</span>
                <Link href="/education/module/1" className="mt-4 text-[13px] text-white hover:text-[#4DD0E1]">{tr("Begin with Module 1 →")}</Link>
            </li>
        </ol>
    );
};

// ---------- Offers.
const STRUCTURED = ["Seven-module structured programme", "Interactive lessons and practical exercises", "Two live group trading sessions per month", "Private community", "Educational events", "Structured learning path", "Three months of AltureLock Full Plan"];
const MENTORSHIP = ["Personal guidance through the seven modules", "Practical sessions on the live market", "Individual trade and journal reviews", "Strategy development", "Risk management and trading psychology", "Personalised feedback"];

const Offer = ({ id, name, price, terms, who, items, cta, note }: { id?: string; name: string; price: string; terms: string; who: string; items: string[]; cta: React.ReactNode; note?: string }) => {
    const tr = useEduTr();
    return (
    <div id={id} className="flex scroll-mt-24 flex-col rounded-2xl bg-white/[0.025] p-6 md:p-10">
        <p className="text-[13px]  text-white/50">{tr(name)}</p>
        <p className="mt-4 font-logo text-[44px] font-extralight leading-none tabular-nums text-white">{price} <span className="font-sans text-[15px] text-white/45">{tr(terms)}</span></p>
        <p className="mt-3 text-[14px] leading-relaxed text-white/65">{tr(who)}</p>
        <ul className="mt-5 flex-1 space-y-2 border-t border-white/[0.06] pt-5 text-[13.5px] text-white/75">{items.map((x) => <li key={x} className="flex gap-2.5"><span className="text-white/35">✓</span>{tr(x)}</li>)}</ul>
        {note && <p className="mt-6 text-[13px]  text-white/45">{note}</p>}
        <div className={note ? "mt-3" : "mt-6"}>{cta}</div>
    </div>
    );
};

// One mentor shown. Cryptocurrency mentoring is not open yet; no date is confirmed.
const MENTOR = { name: "Astra", market: "Stocks & US Markets, including Nasdaq and S&P 500" };

export default function EducationConcept({ freeModules, programme }: { freeModules: number[]; programme: OutlineModule[] }) {
    const tr = useEduTr();
    // Sections rise softly into place as they reach the screen (instantly with reduced motion).
    useEffect(() => {
        const list = Array.from(document.querySelectorAll<HTMLElement>(".edu-reveal"));
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { list.forEach((el) => el.classList.add("is-in")); return; }
        const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: 0.12 });
        list.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, []);
    return (
        <main className="bg-black pb-24 text-white">
            <style>{`.edu-reveal{opacity:0;transform:translateY(18px);transition:opacity .9s cubic-bezier(.2,.8,.2,1),transform .9s cubic-bezier(.2,.8,.2,1)}.edu-reveal.is-in{opacity:1;transform:none}`}</style>
            <div className="mx-auto max-w-6xl px-4 pt-24 md:px-6 md:pt-28">
                <div className="relative py-8 md:py-14">
                    <div className="relative grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
                        <div>
                            <p role="heading" aria-level={1} className="font-logo text-[44px] font-extralight leading-[0.98] tracking-[-0.02em] text-white md:text-[80px]">Alture <span className="font-normal">{tr("Education")}</span></p>
                            <p className="mt-6 max-w-xl text-[15.5px] leading-relaxed text-white/60">{tr("You learn by doing: read a real chart, decide, place the trade in a simulator, then see what really happened.")}{" "}<span className="text-white">{tr("The Introduction is free.")}</span></p>
                            <div className="mt-7 flex flex-wrap items-center gap-4">
                                <FreeCta />
                                <a href="#join" className="text-sm font-medium text-white/80 underline-offset-4 hover:text-white hover:underline">{tr("See the prices →")}</a>
                            </div>
                        </div>
                        <div className="font-logo leading-[1.08]">
                            <p className="text-[36px] font-extralight text-white/35 md:text-[44px]">{tr("Stop watching.")}</p>
                            <p className="text-[36px] font-extralight text-white/35 md:text-[44px]">{tr("Stop writing notes.")}</p>
                            <p className="text-[36px] font-normal text-white md:text-[44px]">{tr("Start trading.")}</p>
                            <p className="mt-5 max-w-sm font-sans text-[15px] leading-relaxed text-white/60">{tr("Real charts from the first minute, every answer explained, simulated trades, then review.")}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div id="free" className="edu-reveal mx-auto mt-24 max-w-6xl md:mt-32 scroll-mt-24 px-4 md:px-6">
                <p role="heading" aria-level={2} className={h2}>{tr("Start learning")}{" "}<span className="font-normal">{tr("for free")}</span></p>
                <p className="mt-3 mb-8 text-[15px] text-white/50">{tr("Begin before you buy anything. This is exactly what is open for free.")}</p>
                <Free freeModules={freeModules} PROGRAMME={programme} />
            </div>

            <div className="edu-reveal mx-auto mt-24 max-w-6xl md:mt-32 px-4 md:px-6">
                <p role="heading" aria-level={2} className={h2}>{tr("What you get")}{" "}<span className="font-normal">{tr("inside")}</span></p>
                <p className="mt-3 mb-8 text-[15px] text-white/50">{tr("Recorded from the real Academy, with practice data. Members see every module open.")}</p>
                <Academy />
            </div>

            <div id="programme" className="edu-reveal mx-auto mt-24 max-w-6xl md:mt-32 scroll-mt-24 px-4 md:px-6">
                <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
                    <p role="heading" aria-level={2} className={h2}>{tr("Your learning")}{" "}<span className="font-normal">{tr("path")}</span></p>
                    <p className="text-[13px] text-white/50">{tr("Start at module 1. Select a module for details.")}</p>
                </div>
                <Modules freeModules={freeModules} PROGRAMME={programme} />
            </div>

            <div id="join" className="edu-reveal mx-auto mt-24 max-w-6xl md:mt-32 scroll-mt-24 px-4 md:px-6">
                <p role="heading" aria-level={2} className={`${h2} mb-8`}>{tr("Two ways")}{" "}<span className="font-normal">{tr("to join")}</span></p>
                <div className="grid gap-3 md:grid-cols-2">
                    <Offer id="buy" name="Structured Education" price="$1,249" terms="one-time" who="You follow the programme at your own pace, with live group sessions." items={STRUCTURED}
                        cta={<BuyEducation compact back="/education#buy" />} />
                    <Offer name="Private Mentorship" price="$5,000" terms="one-time · application only" who="A mentor guides you one to one through the same seven modules." items={MENTORSHIP}
                        cta={<a href="#mentorship" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white transition-colors hover:border-white/50">{tr("Meet your mentor")}{" "}<span aria-hidden="true">↓</span></a>} />
                </div>
            </div>

            <div id="mentorship" className="edu-reveal mx-auto mt-24 max-w-6xl md:mt-32 scroll-mt-24 px-4 md:px-6">
                <div>
                    <p role="heading" aria-level={2} className={h2}>{tr("Private")}{" "}<span className="font-normal">{tr("Mentorship")}</span></p>
                    <p className="mt-3 text-[15px] text-white/50">{tr("One to one, through the same seven modules.")}</p>
                    <div className="mt-8 grid gap-3 sm:grid-cols-2">
                        <div className="flex items-center gap-4 rounded-2xl bg-white/[0.025] p-6">
                            <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/15 font-logo text-[18px] font-light">{MENTOR.name[0]}</span>
                            <div>
                                <p className="text-[16px] text-white">{MENTOR.name}</p>
                                <p className="mt-0.5 text-[13px] text-white/60">{tr(MENTOR.market)}</p>
                            </div>
                        </div>
                        <div className="flex items-center justify-between gap-4 rounded-2xl bg-white/[0.012] p-6">
                            <div>
                                <p className="text-[16px] text-white/70">{tr("Cryptocurrency")}</p>
                                <p className="mt-0.5 text-[13px] text-white/40">{tr("Mentoring for crypto markets")}</p>
                            </div>
                            <span className="shrink-0 rounded-full border border-white/15 px-3 py-1 text-[13px]  text-white/55">{tr("Not available yet")}</span>
                        </div>
                    </div>
                    <button type="button" onClick={() => openMentorshipApplication()} className="group mt-6 inline-flex w-full items-center justify-center gap-3 rounded-full bg-white px-8 py-3.5 text-sm font-medium text-black transition-colors hover:bg-[#e4e4e8] sm:w-auto">{tr("Book a call")}{" "}<span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span></button>
                </div>
            </div>
            <MentorshipApply />
        </main>
    );
}
