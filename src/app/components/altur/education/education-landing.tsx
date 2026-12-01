"use client";

import Link from "next/link";
import { openMentorshipApplication } from "./mentorship-apply";
import EducationEnvironment from "./education-environment";
import { INTRODUCTION } from "./programme-data";
import { TRADE_LINK } from "./intro/course";

const UP = "#4DD0E1";
const label = "text-[11px] uppercase tracking-[0.14em] text-white/45";

export type PathModule = { n: number; title: string; line: string; lessons: string[]; free: number };

// What a member gets. Each line is something that exists or is planned and announced to members.
const INCLUDED: [string, string][] = [
    ["The Introduction and seven modules", "From what Bitcoin is to trading with your own rules, one step at a time."],
    ["Exercises on real Bitcoin charts", "Historical Bybit candles: you click, place, decide, then the real outcome plays."],
    ["Simulated trading practice", "A practice account, your own trades, your own reviews. No real money."],
    ["Your progress and your trade reviews", "What you did, what you got right first time, what to revise."],
    ["Two trade sessions every month", "How a decision is prepared, taken and reviewed. Not signals."],
    ["A private trader community", "The members and the Alture team."],
    ["Events in Dubai, Paris and Nashville, USA", "Dates are announced to members."],
    ["Three months of AltureLock, Full Plan", "The rule system you learn in Module 4, on your own account."],
];

// The two offers. Mentorship duration and session count are not confirmed yet,
// so the page says they are agreed at application rather than inventing them.
export const OFFERS = [
    {
        tag: "Programme", name: "Structured Education", price: "$1,249", premium: false,
        line: "The full programme at your pace, with the group and the live sessions.",
        points: ["Seven-module trading programme", "Two live group trading sessions a month", "Private community", "Educational events", "A structured learning path"],
        note: "One payment. No subscription.",
    },
    {
        tag: "Application only", name: "Alture Private Mentorship", price: "$3,000", premium: true,
        line: "A guided, one-to-one trading education. We work through the programme together, step by step.",
        points: ["The complete programme, followed with your mentor", "Individual mentoring sessions", "Guided live market analysis and practice sessions", "Your strategy, built with you", "Journal reviews and individual feedback", "Risk management and trading psychology", "Individual progress reviews"],
        note: "Duration and session schedule are agreed with you when your application is accepted.",
    },
];

const EducationLanding = ({ modules }: { modules: PathModule[] }) => (
    <div className="bg-black text-white">
        {/* 1. Straight into the environment */}
        <section className="!pb-16 !pt-28 md:!pb-24 md:!pt-32">
            <div className="container mx-auto max-w-7xl px-4 md:px-6">
                <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-7">
                        <p className={label}>Alture Education</p>
                        <h1 className="mt-4 font-logo !text-[38px] sm:!text-[48px] lg:!text-[58px] !font-extralight !leading-[1.04] !tracking-[-0.02em] text-white">
                            Don&apos;t watch trading.
                            <span className="block text-white/45">Learn it on the chart.</span>
                        </h1>
                    </div>
                    <div className="lg:col-span-5">
                        <p className="text-[15.5px] leading-relaxed text-white/65">
                            Every lesson puts you on a real Bitcoin chart. You read it, place the order, set the stop, and then the hours that really followed are played back. Try it below: these are exercises from the free lessons.
                        </p>
                    </div>
                </div>
                <div className="mt-10 md:mt-12">
                    <EducationEnvironment />
                </div>
                <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                    <Link href="/education/introduction" className="group inline-flex items-center gap-3 rounded-sm bg-white px-6 py-3.5 text-sm font-semibold text-black transition-colors hover:bg-[#e4e4e8]">
                        Start free: the Introduction
                        <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                    </Link>
                    <a href={TRADE_LINK} className="border-b border-white/30 pb-1 text-sm text-white hover:border-white">Try a full simulated trade</a>
                    <Link href="/education/dashboard" className="border-b border-white/30 pb-1 text-sm text-white hover:border-white">Open my dashboard</Link>
                </div>
            </div>
        </section>

        {/* 2. Watching versus doing */}
        <section className="border-t border-white/10 !py-16 md:!py-24">
            <div className="container mx-auto max-w-7xl px-4 md:px-6">
                <h2 className="max-w-3xl font-logo !text-[32px] md:!text-[46px] !font-extralight !leading-[1.08] !tracking-[-0.02em] text-white">A video shows you a stop loss. Here, you place one, and see what happened next.</h2>
                <div className="mt-12 grid gap-px overflow-hidden rounded-[10px] bg-white/10 md:grid-cols-2">
                    <div className="bg-black p-6 md:p-8">
                        <p className={label}>Watching a course</p>
                        <ul className="mt-5 space-y-3 text-[15px] text-white/45">
                            {["Someone else reads the chart", "You nod along", "You remember a sentence", "Your first real decision is on your own money"].map((x) => <li key={x}>{x}</li>)}
                        </ul>
                    </div>
                    <div className="bg-black p-6 md:p-8">
                        <p className={label} style={{ color: UP }}>Inside Alture Education</p>
                        <ul className="mt-5 space-y-3 text-[15px] text-white/85">
                            {["You read a real chart yourself", "You place the order, the stop, the size", "The real candles that followed decide", "Every mistake is explained, and made on a practice account"].map((x) => <li key={x} className="flex gap-3"><span style={{ color: UP }}>✓</span>{x}</li>)}
                        </ul>
                    </div>
                </div>
            </div>
        </section>

        {/* 3. The path, with the exact access */}
        <section className="border-t border-white/10 !py-16 md:!py-24">
            <div className="container mx-auto max-w-7xl px-4 md:px-6">
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <h2 className="font-logo !text-[32px] md:!text-[46px] !font-extralight !leading-[1.08] !tracking-[-0.02em] text-white">From your first chart<span className="block text-white/45">to trading with your own rules.</span></h2>
                    <Link href="/education/programme" className="text-sm text-white/70 hover:text-white">The full programme →</Link>
                </div>
                <ol className="mt-12 border-b border-white/15">
                    <li className="grid gap-x-8 gap-y-2 border-t border-white/15 py-6 md:grid-cols-[4rem_1fr_1.3fr_9rem]">
                        <span className="text-[13px] tabular-nums" style={{ color: UP }}>00</span>
                        <span className="text-[18px] text-white">{INTRODUCTION.title}<span className="block text-[13.5px] text-white/50">{INTRODUCTION.name}</span></span>
                        <span className="text-[14px] leading-relaxed text-white/55">{INTRODUCTION.text}</span>
                        <span className="text-[12px] font-semibold uppercase tracking-[0.1em] md:text-right" style={{ color: UP }}>Free</span>
                    </li>
                    {modules.map((m) => (
                        <li key={m.n} className="grid gap-x-8 gap-y-2 border-t border-white/15 py-6 md:grid-cols-[4rem_1fr_1.3fr_9rem]">
                            <span className="text-[13px] tabular-nums text-white/40">{String(m.n).padStart(2, "0")}</span>
                            <span className="text-[18px] text-white">{m.title}<span className="block text-[13.5px] text-white/50">{m.lessons.length} lessons</span></span>
                            <span className="text-[14px] leading-relaxed text-white/55">
                                {m.line}
                                <span className="mt-2 block text-[13px] text-white/40">{m.lessons.slice(0, 4).join(" · ")}{m.lessons.length > 4 ? " · …" : ""}</span>
                            </span>
                            <span className="text-[12px] font-semibold uppercase tracking-[0.1em] md:text-right">
                                {m.free ? <><span style={{ color: UP }}>Lessons 1–{m.free} free</span><span className="block text-white/40">{m.free + 1}–{m.lessons.length} members</span></> : <span className="text-white/40">Members</span>}
                            </span>
                        </li>
                    ))}
                </ol>
            </div>
        </section>

        {/* 4. What membership is, then the price */}
        <section id="programme" className="border-t border-white/10 !py-16 md:!py-24">
            <div className="container mx-auto max-w-7xl px-4 md:px-6">
                <h2 className="font-logo !text-[32px] md:!text-[46px] !font-extralight !leading-[1.08] !tracking-[-0.02em] text-white">A trading academy,<span className="block text-white/45">not a set of videos.</span></h2>
                <div className="mt-12 grid gap-x-12 sm:grid-cols-2">
                    {INCLUDED.map(([a, b]) => (
                        <div key={a} className="border-t border-white/15 py-5">
                            <p className="text-[16.5px] text-white">{a}</p>
                            <p className="mt-1.5 text-[14px] leading-relaxed text-white/50">{b}</p>
                        </div>
                    ))}
                </div>
                {/* Two ways in: the structured programme, or the same programme followed one to one */}
                <p className="mt-16 mb-5 text-[11px] uppercase tracking-[0.14em] text-white/45">Two ways to join</p>
                <div className="grid gap-px overflow-hidden rounded-[10px] border border-white/15 bg-white/15 lg:grid-cols-2">
                    {OFFERS.map((o) => (
                        <div key={o.name} className={`flex flex-col p-6 md:p-8 ${o.premium ? "bg-[#0b0b0d]" : "bg-black"}`}>
                            <p className={`text-[11px] uppercase tracking-[0.14em] ${o.premium ? "text-[#4DD0E1]" : "text-white/45"}`}>{o.tag}</p>
                            <p className="mt-3 text-[24px] font-medium tracking-tight text-white">{o.name}</p>
                            <p className="mt-2 text-[14.5px] leading-relaxed text-white/55">{o.line}</p>
                            <p className="mt-6 text-white">
                                <span className="font-logo text-[48px] font-extralight tabular-nums leading-none">{o.price}</span>
                                <span className="ml-3 text-[13px] text-white/50">one-time</span>
                            </p>
                            <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-6">
                                {o.points.map((t) => (
                                    <li key={t} className="flex gap-3 text-[14px] text-white/75"><span className="text-[#4DD0E1]">✓</span>{t}</li>
                                ))}
                            </ul>
                            <div className="mt-auto pt-8">
                                {o.premium ? (
                                    <button type="button" onClick={() => openMentorshipApplication()} className="group inline-flex items-center gap-3 rounded-sm bg-white px-6 py-3.5 text-sm font-semibold text-black transition-colors hover:bg-[#e4e4e8]">
                                        Apply for Private Mentorship
                                        <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                                    </button>
                                ) : (
                                    <span className="text-[12px] uppercase tracking-[0.22em] text-white/70">Opens 04.01.2027</span>
                                )}
                                <p className="mt-3 text-[12.5px] text-white/40">{o.note}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <p className="mt-4 text-xs text-white/40">Education teaches a method. It does not promise trading results, and the trade sessions are not signals.</p>
            </div>
        </section>
    </div>
);

export default EducationLanding;
