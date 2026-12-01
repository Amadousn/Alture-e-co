"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import EduBar from "./edu-bar";
import { Lock } from "./education-programme";
import { INTRODUCTION } from "./programme-data";
import { LESSONS, measure, TRADE_LINK } from "./intro/course";
import { useEducationProgress, usePractice } from "@/utils/education-progress";

const UP = "#4DD0E1";
const label = "text-[11px] uppercase tracking-[0.14em] text-white/45";
const MODULES_KEY = "alture-education:modules:v1";

export type ModuleMeta = { n: number; title: string; line: string; lessons: number; open: number; steps: number[]; titles: string[] };

const Bar = ({ p }: { p: number }) => (
    <span className="block h-[3px] w-full overflow-hidden rounded-full bg-white/10">
        <span className="block h-full transition-[width] duration-700" style={{ width: `${p}%`, background: UP }} />
    </span>
);

const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? "Good morning." : h < 18 ? "Good afternoon." : "Good evening.";
};

// The Academy: the student's own page. Every figure is counted from what was really done.
const EducationDashboard = ({ member, modules }: { member: boolean; modules: ModuleMeta[] }) => {
    const { progress, ready, returning, visit } = useEducationProgress();
    const { practice } = usePractice();
    const [done, setDone] = useState<Record<string, unknown>>({});
    const [hello, setHello] = useState("Welcome.");
    useEffect(() => {
        if (ready) visit();
    }, [ready, visit]);
    useEffect(() => {
        setHello(greeting());
        try { setDone(JSON.parse(window.localStorage.getItem(MODULES_KEY) ?? "{}")); } catch { /* nothing saved */ }
    }, []);

    const intro = measure(progress.done);
    // Progress per module, over the lessons this student may open.
    const mods = modules.map((m) => {
        const total = m.steps.reduce((a, b) => a + b, 0);
        let finished = 0;
        let next: number | null = null;
        m.steps.forEach((count, li) => {
            let lessonDone = 0;
            for (let si = 0; si < count; si++) if (done[`m${m.n}.${li}.${si}`]) lessonDone++;
            finished += lessonDone;
            if (next === null && lessonDone < count) next = li;
        });
        return { ...m, total, finished, percent: total ? Math.round((finished / total) * 100) : 0, next };
    });
    const m1 = mods[0];

    // The one next thing to do.
    const nextAction = !intro.complete && intro.steps > 0 && intro.next
        ? { kicker: "Introduction", title: LESSONS[intro.next.lesson].title, href: `/education/introduction?lesson=${intro.next.lesson + 1}`, cta: "Continue" }
        : intro.steps === 0 && m1.finished === 0
            ? { kicker: "Introduction", title: INTRODUCTION.name, href: "/education/introduction", cta: "Start" }
            : (() => {
                const mod = mods.find((m) => m.open > 0 && m.next !== null);
                if (mod) return { kicker: `Module ${mod.n} · lesson ${mod.next! + 1}`, title: mod.titles[mod.next!], href: `/education/module/${mod.n}`, cta: mod.finished ? "Continue" : "Start" };
                return member ? null : { kicker: "Module 1 · lesson 6", title: "The second half of Module 1", href: "/education/module/1#buy", cta: "Unlock" };
            })();

    const lessonsOpen = mods.reduce((a, m) => a + m.open, 0);
    const lessonsAll = mods.reduce((a, m) => a + m.lessons, 0);

    return (
        <div className="min-h-[100dvh] bg-black text-white">
            <EduBar percent={null} />
            <div className={`mx-auto max-w-7xl px-4 pb-28 pt-10 md:px-6 md:pt-16 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}>
                {/* Welcome and the next thing to do */}
                <p className={label}>Academy · {member ? "Member" : "Free access"}</p>
                <h1 className="mt-3 font-logo !text-[40px] md:!text-[64px] !font-extralight !leading-[1.02] !tracking-[-0.02em] text-white">
                    {returning ? hello.replace(".", ", welcome back.") : hello}
                </h1>

                {nextAction && (
                    <Link href={nextAction.href} className="group mt-10 grid gap-6 border-y border-white/15 py-7 transition-colors hover:bg-white/[0.02] md:grid-cols-[1fr_auto] md:items-center">
                        <span>
                            <span className="block text-[12px] tabular-nums" style={{ color: UP }}>Next · {nextAction.kicker}</span>
                            <span className="mt-2 block text-[24px] md:text-[30px] font-light text-white">{nextAction.title}</span>
                        </span>
                        <span className="inline-flex w-fit items-center gap-3 rounded-sm bg-white px-7 py-4 text-sm font-semibold text-black transition-colors group-hover:bg-[#e4e4e8]">
                            {nextAction.cta}
                            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                        </span>
                    </Link>
                )}

                {/* Figures, all counted */}
                <div className="mt-10 grid grid-cols-2 gap-y-8 md:grid-cols-4">
                    {[
                        ["Introduction", `${intro.percent}%`],
                        ["Module 1", `${m1.percent}%`],
                        ["Lessons open to you", `${lessonsOpen} / ${lessonsAll}`],
                        ["Practice trades", String(practice.account.trades)],
                    ].map(([a, b]) => (
                        <div key={a}>
                            <p className={label}>{a}</p>
                            <p className="mt-2 font-logo text-[34px] md:text-[44px] font-extralight leading-none tabular-nums text-white">{b}</p>
                        </div>
                    ))}
                </div>

                {/* The path */}
                <section className="!py-0 mt-16 md:mt-20" aria-label="Your path">
                    <p className={label}>Your path</p>
                    <ol className="mt-4 border-b border-white/15">
                        <li className="border-t border-white/15">
                            <Link href="/education/introduction" className="grid grid-cols-[3rem_1fr_7rem] items-center gap-x-4 py-4 transition-colors hover:bg-white/[0.03] md:grid-cols-[3rem_1fr_12rem]">
                                <span className="text-[12px] text-white/40">00</span>
                                <span><span className="block text-[16px] text-white">{INTRODUCTION.name}</span><span className="block text-[13px] text-white/45">Introduction · free</span></span>
                                <span className="grid gap-1.5 text-right text-[12px] tabular-nums text-white/55">{intro.percent}%<Bar p={intro.percent} /></span>
                            </Link>
                        </li>
                        {mods.map((m) => {
                            const locked = m.open === 0;
                            const row = (
                                <>
                                    <span className="text-[12px] tabular-nums text-white/40">{String(m.n).padStart(2, "0")}</span>
                                    <span>
                                        <span className={`block text-[16px] ${locked ? "text-white/55" : "text-white"}`}>{m.title}</span>
                                        <span className="block text-[13px] text-white/45">
                                            {locked ? m.line : m.open < m.lessons ? `Lessons 1–${m.open} free · ${m.lessons - m.open} for members` : `${m.lessons} lessons`}
                                        </span>
                                    </span>
                                    {locked ? (
                                        <span className="flex items-center justify-end gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-white/40"><Lock /> Members</span>
                                    ) : (
                                        <span className="grid gap-1.5 text-right text-[12px] tabular-nums text-white/55">{m.percent}%<Bar p={m.percent} /></span>
                                    )}
                                </>
                            );
                            const cls = "grid grid-cols-[3rem_1fr_7rem] items-center gap-x-4 py-4 md:grid-cols-[3rem_1fr_12rem]";
                            return (
                                <li key={m.n} className="border-t border-white/15">
                                    <Link href={`/education/module/${m.n}`} className={`${cls} transition-colors hover:bg-white/[0.03]`}>{row}</Link>
                                </li>
                            );
                        })}
                    </ol>
                </section>

                {/* What membership brings. Only what exists; dates are announced, never invented. */}
                <section className="!py-0 mt-16 md:mt-20" aria-label="Members">
                    <p className={label}>{member ? "Your membership" : "With membership"}</p>
                    <div className="mt-4 grid border-t border-white/15 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            ["Trade sessions", "Two a month. Dates are announced to members."],
                            ["Private community", "The members' space, with the Alture team."],
                            ["Events", "Dubai, Paris and Nashville, USA. Dates announced to members."],
                            ["Practice journal", practice.journal.length ? `${practice.journal.length} reviewed trade${practice.journal.length > 1 ? "s" : ""} in your journal.` : "Your simulated trades and your reviews."],
                        ].map(([a, b]) => (
                            <div key={a} className="border-b border-white/15 py-5 sm:pr-6">
                                <p className="text-[16px] text-white">{a}</p>
                                <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/50">{b}</p>
                            </div>
                        ))}
                    </div>
                    {!member && (
                        <div className="mt-10 flex flex-wrap items-baseline justify-between gap-6">
                            <p className="text-white">
                                <span className="font-logo text-[40px] font-extralight tabular-nums">$1,249</span>
                                <span className="ml-3 text-[14px] text-white/50">one-time · the seven modules and everything above</span>
                            </p>
                            <span className="text-[12px] uppercase tracking-[0.22em] text-white/70">Opens 04.01.2027</span>
                        </div>
                    )}
                    <a href={TRADE_LINK} className="mt-8 inline-block border-b border-white/30 text-sm text-white/70 hover:border-white hover:text-white">Try a trade on a real chart →</a>
                </section>

                <p className="mt-14 text-xs leading-relaxed text-white/35">
                    The lessons use real, historical Bitcoin charts to teach chart reading. They are not financial advice. Your progress is kept in this browser for now.
                </p>
            </div>
        </div>
    );
};

export default EducationDashboard;
