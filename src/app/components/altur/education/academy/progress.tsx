"use client";

// Progress: what this student really did, shown as evidence of learning.
// Every figure comes from the student's own activity (passed in by academy.tsx). Nothing is invented,
// and there is no streak to keep: breaks are normal.

import Link from "next/link";
import { MOD_COLOR } from "./home";
import { DOWN, Hero, INTRO_COLOR, label, Motion, Panel, Ring, Section, UP, useGrow } from "./ui";

type Mod = { n: number; title: string; percent: number; complete: boolean; open: number; lessons: unknown[]; lessonsX: { li: number; open: boolean; complete: boolean; finished: number; total: number }[] };
type Ex = { id: string; title: string; href: string; tries: number | null };
type SkillState = { s: { name: string; exercises: Ex[] }; st: [string, string] };
type Next = { tag: string; color: string; title: string; sub: string; href: string } | null;

type Props = {
    intro: { percent: number; stagesDone: number; steps: number; total: number };
    modStats: Mod[];
    states: SkillState[];
    days: Record<string, number>;
    dayKey: (t: number) => string;
    hm: (s: number) => string;
    totalTime: number;
    activeDays: number;
    daysSince: number;
    next: Next;
    go: (v: string) => void;
};

const Bar = ({ p, c }: { p: number; c: string }) => {
    const g = useGrow(p);
    return (
        <span className="block h-2 overflow-hidden rounded-full bg-white/10">
            <span className="ac-grow block h-full rounded-full" style={{ width: `${g}%`, background: `linear-gradient(90deg, ${c}99, ${c})`, boxShadow: `0 0 12px ${c}66` }} />
        </span>
    );
};

const Col = ({ h, today, title }: { h: number; today: boolean; title: string }) => {
    const g = useGrow(h);
    return <span title={title} className="ac-grow block w-full rounded-t-[4px]" style={{ height: `${Math.max(g, 2)}%`, background: h > 0 ? `linear-gradient(180deg, ${UP}, ${UP}55)` : "rgba(255,255,255,0.08)", boxShadow: h > 0 ? `0 0 14px ${UP}44` : undefined, outline: today ? "1px solid rgba(255,255,255,0.35)" : undefined }} />;
};

export default function Progress({ intro, modStats, states, days, dayKey, hm, totalTime, activeDays, daysSince, next, go }: Props) {
    const lessonsAll = modStats.reduce((a, m) => a + m.lessons.length, 0);
    const lessonsDone = modStats.reduce((a, m) => a + m.lessonsX.filter((l) => l.complete).length, 0);
    const exercises = states.flatMap((x) => x.s.exercises);
    const done = exercises.filter((e) => e.tries !== null);
    const first = done.filter((e) => e.tries === 1).length;
    const second = done.filter((e) => e.tries === 2).length;
    const shown = done.filter((e) => (e.tries ?? 0) >= 3).length;
    const notDone = exercises.length - done.length;
    const strong = states.filter((x) => x.st[0] === "Demonstrated");
    const again = states.filter((x) => x.st[0] === "To revise");
    const going = states.filter((x) => x.st[0] === "In progress");
    const skillPct = states.length ? Math.round((strong.length / states.length) * 100) : 0;
    const contentPct = Math.round(((intro.steps + modStats.reduce((a, m) => a + m.lessonsX.reduce((b, l) => b + l.finished, 0), 0)) / Math.max(1, intro.total + modStats.reduce((a, m) => a + m.lessonsX.reduce((b, l) => b + l.total, 0), 0))) * 100);
    const started = intro.steps > 0 || done.length > 0;

    // The last 14 days of study time, and the 12-week calendar.
    const today = dayKey(Date.now());
    const last14 = Array.from({ length: 14 }, (_, i) => { const t = Date.now() - (13 - i) * 86400000; return { d: dayKey(t), t, s: days[dayKey(t)] ?? 0 }; });
    const peak = Math.max(1, ...last14.map((x) => x.s));
    const weeks = Array.from({ length: 84 }, (_, i) => dayKey(Date.now() - (83 - i) * 86400000));

    // Exercise results as one stacked bar.
    const parts: [string, number, string][] = [["Right first time", first, UP], ["Second try", second, "#5B8CFF"], ["Answer shown", shown, DOWN], ["Not done yet", notDone, "rgba(255,255,255,0.12)"]];

    return (
        <div className="space-y-14">
            <Motion />
            <Hero id="pg" k="Progress" title={started ? "What you have learned, so far." : "Your progress starts with one step."} sub={started ? "Content, time and skill, each measured from what you actually did." : "Nothing is counted yet. Your first activity will appear here, with no streak to keep."} color={UP} accent="#A67CFF">
                <div className="flex gap-5 md:gap-7">
                    {([["Content", contentPct, UP, `${intro.steps + modStats.reduce((a, m) => a + m.lessonsX.reduce((b, l) => b + l.finished, 0), 0)} steps done`], ["Skills", skillPct, DOWN, `${strong.length} of ${states.length} demonstrated`], ["Exercises", exercises.length ? Math.round((done.length / exercises.length) * 100) : 0, "#5B8CFF", `${done.length} of ${exercises.length} done`]] as const).map(([k, p, c, s]) => (
                        <div key={k} className="text-center">
                            <Ring p={p} c={c} size={92} stroke={6}><span className="font-logo text-[22px] font-extralight tabular-nums">{p}%</span></Ring>
                            <p className="mt-2 text-[12.5px] text-white">{k}</p>
                            <p className="text-[11px] text-white/40">{s}</p>
                        </div>
                    ))}
                </div>
            </Hero>

            {next && (
                <Link href={next.href} className="group flex flex-col gap-4 rounded-xl border border-white/15 bg-[#0a0b0e] p-5 transition-colors hover:border-white/35 md:flex-row md:items-center md:justify-between" style={{ background: `linear-gradient(120deg, ${next.color}1f, transparent 55%), #0a0b0e` }}>
                    <span>
                        <span className={label}>Recommended next</span>
                        <span className="mt-1.5 block text-[12px] font-medium" style={{ color: next.color }}>● {next.tag}</span>
                        <span className="mt-1 block text-[19px] font-medium text-white">{next.title}</span>
                        <span className="mt-0.5 block text-[13px] text-white/55">{next.sub}</span>
                    </span>
                    <span className="inline-flex w-fit shrink-0 items-center gap-3 rounded-md px-6 py-3.5 text-sm font-semibold text-black" style={{ background: next.color === DOWN ? DOWN : UP }}>Go <span className="transition-transform group-hover:translate-x-1">→</span></span>
                </Link>
            )}

            {/* ---------- The journey, module by module ---------- */}
            <div>
                <Section k="The journey" title="From the Introduction to Module 7." sub={`${intro.stagesDone} of 6 Introduction stages · ${lessonsDone} of ${lessonsAll} module lessons · ${modStats.filter((m) => m.complete).length} of 7 modules complete`} />
                <div className="grid gap-3 md:grid-cols-2">
                    {[{ n: 0, title: "The Introduction", percent: intro.percent, c: INTRO_COLOR, href: "/education/introduction", note: `${intro.steps} of ${intro.total} activities`, dots: null as null | Mod["lessonsX"], open: true }, ...modStats.map((m) => ({ n: m.n, title: m.title, percent: m.percent, c: MOD_COLOR[m.n - 1], href: m.open ? `/education/module/${m.n}` : "/education#join", note: m.open ? `${m.lessonsX.filter((l) => l.complete).length} of ${m.lessons.length} lessons` : "Opens with the programme", dots: m.lessonsX, open: m.open > 0 }))].map((x, i) => (
                        <Link key={x.n} href={x.href} className="ac-rise group rounded-xl border border-white/10 bg-[#0a0b0e] p-4 transition-colors hover:border-white/25" style={{ animationDelay: `${i * 40}ms`, background: `linear-gradient(120deg, ${x.c}12, transparent 50%), #0a0b0e` }}>
                            <div className="flex items-center gap-3">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-medium" style={{ background: x.percent === 100 ? x.c : "transparent", color: x.percent === 100 ? "#000" : x.open ? x.c : "rgba(255,255,255,0.35)", border: x.percent === 100 ? "none" : `1px solid ${x.open ? x.c : "rgba(255,255,255,0.15)"}` }}>{x.percent === 100 ? "✓" : x.n === 0 ? "In" : x.n}</span>
                                <span className="min-w-0 flex-1">
                                    <span className={`block truncate text-[14.5px] ${x.open ? "text-white" : "text-white/45"}`}>{x.title}</span>
                                    <span className="block text-[11.5px] text-white/40">{x.note}</span>
                                </span>
                                <span className="font-logo text-[20px] font-extralight tabular-nums" style={{ color: x.percent ? x.c : "rgba(255,255,255,0.35)" }}>{x.percent}%</span>
                            </div>
                            <div className="mt-3"><Bar p={x.percent} c={x.c} /></div>
                            {x.dots && (
                                <div className="mt-2.5 flex gap-1">
                                    {x.dots.map((l) => <span key={l.li} title={`Lesson ${l.li + 1}`} className="h-1.5 flex-1 rounded-full" style={{ background: l.complete ? x.c : l.finished ? `${x.c}66` : l.open ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.04)" }} />)}
                                </div>
                            )}
                        </Link>
                    ))}
                </div>
            </div>

            {/* ---------- Skills and exercises ---------- */}
            <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
                <Panel color={DOWN}>
                    <Section k="Skills" title="Demonstrated, and to practise again." sub="A skill counts only from exercise results, never from reading." right={<button type="button" onClick={() => go("passport")} className="text-[12.5px] text-white/60 hover:text-white">Learning Passport →</button>} />
                    <div className="space-y-4">
                        {([["Demonstrated", strong, UP], ["In progress", going, "#ffffff"], ["To practise again", again, DOWN]] as const).map(([k, list, c]) => (
                            <div key={k}>
                                <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em]" style={{ color: c }}>{k} · {list.length}</p>
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                    {list.length ? list.map((x) => <span key={x.s.name} className="rounded-full border px-3 py-1 text-[12.5px] text-white/85" style={{ borderColor: `${c}55`, background: `${c}12` }}>{x.s.name}</span>) : <span className="text-[12.5px] text-white/35">{k === "Demonstrated" ? "None yet. Your first exercises will show here." : k === "To practise again" ? "Nothing to redo." : "None right now."}</span>}
                                </div>
                            </div>
                        ))}
                    </div>
                </Panel>
                <Panel color="#5B8CFF">
                    <Section k="Practical exercises" title={`${done.length} done of ${exercises.length}.`} right={<button type="button" onClick={() => go("lab")} className="text-[12.5px] text-white/60 hover:text-white">Skills Lab →</button>} />
                    <div className="flex h-4 overflow-hidden rounded-full bg-white/5">
                        {parts.map(([k, v, c]) => v > 0 && <span key={k} title={`${k}: ${v}`} className="ac-grow h-full" style={{ width: `${(v / Math.max(1, exercises.length)) * 100}%`, background: c }} />)}
                    </div>
                    <ul className="mt-5 grid grid-cols-2 gap-3">
                        {parts.map(([k, v, c]) => (
                            <li key={k} className="rounded-lg bg-black/30 p-3">
                                <span className="flex items-center gap-2 text-[11.5px] text-white/55"><span className="h-2 w-2 rounded-full" style={{ background: c }} />{k}</span>
                                <span className="mt-1 block font-logo text-[24px] font-extralight tabular-nums text-white">{v}</span>
                            </li>
                        ))}
                    </ul>
                </Panel>
            </div>

            {/* ---------- Time ---------- */}
            <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
                <Panel color={UP}>
                    <Section k="Study time · last 14 days" title={hm(last14.reduce((a, x) => a + x.s, 0))} sub="Active time only: paused after two minutes without activity." />
                    <div className="flex h-36 items-end gap-1.5">
                        {last14.map((x) => <div key={x.d} className="flex h-full flex-1 flex-col justify-end"><Col h={(x.s / peak) * 100} today={x.d === today} title={`${new Date(x.t).toLocaleDateString(undefined, { day: "numeric", month: "short" })}: ${hm(x.s)}`} /></div>)}
                    </div>
                    <div className="mt-2 flex justify-between text-[10.5px] text-white/35"><span>{new Date(last14[0].t).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span><span>Today</span></div>
                </Panel>
                <Panel>
                    <Section k="Study calendar · 12 weeks" title={`${activeDays} active day${activeDays === 1 ? "" : "s"}`} sub={`${hm(totalTime)} in all · ${daysSince ? `${daysSince} day${daysSince === 1 ? "" : "s"} since you started` : "not started yet"}`} />
                    <div className="grid w-fit grid-flow-col grid-rows-7 gap-[3px]">
                        {weeks.map((d) => {
                            const s = days[d] ?? 0;
                            return <span key={d} title={`${d}: ${hm(s)}`} className="h-3 w-3 rounded-[3px]" style={{ background: s >= 60 ? `rgba(77,208,225,${0.3 + Math.min(s, 3600) / 5000})` : d === today ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.06)", boxShadow: s >= 60 ? "0 0 6px rgba(77,208,225,.35)" : undefined }} />;
                        })}
                    </div>
                    <p className="mt-4 text-[12px] text-white/40">Breaks are normal. There is no streak to lose.</p>
                </Panel>
            </div>
        </div>
    );
}
