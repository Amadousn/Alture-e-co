"use client";

// The Academy's home: the first screen a student sees. Every number is counted from what
// this student really did (passed in by academy.tsx). Nothing here is an example.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PLAIN } from "../modules/plain";
import { TRADE_LINK } from "../intro/course";

const UP = "#4DD0E1";
const DOWN = "#E955A8";
// One colour per module along the path: brand cyan and pink, with blues and violets between.
export const MOD_COLOR = ["#4DD0E1", "#5B8CFF", "#7C7BFF", "#E955A8", "#A67CFF", "#3FC7B4", "#F2F2F5"];
const INTRO_COLOR = "#9FB7FF";

type Lesson = { title: string; li: number; open: boolean; total: number; finished: number; complete: boolean };
export type HomeModule = { n: number; title: string; lessons: unknown[]; lessonsX: Lesson[]; total: number; finished: number; open: number; complete: boolean; percent: number };
export type Next = { tag: string; color: string; title: string; sub: string; href: string } | null;
type Ex = { id: string; title: string; where: string; href: string; tries: number | null };

type Props = {
    member: boolean;
    name: string | null;
    hello: string;
    intro: { percent: number; steps: number; total: number; complete: boolean; stagesDone: number };
    modStats: HomeModule[];
    next: Next;
    exercises: Ex[];
    chartExercises: Ex[];
    skillsShown: number;
    skillsTotal: number;
    revise: number;
    practice: { trades: number; reviewed: number };
    recaps: number;
    go: (view: string) => void;
};

// A progress ring that fills when it appears (and stays still with reduced motion).
const Ring = ({ p, c, size = 76, stroke = 5, children }: { p: number; c: string; size?: number; stroke?: number; children?: React.ReactNode }) => {
    const [shown, setShown] = useState(0);
    useEffect(() => {
        const t = setTimeout(() => setShown(p), 80);
        return () => clearTimeout(t);
    }, [p]);
    const r = (size - stroke) / 2;
    const len = 2 * Math.PI * r;
    return (
        <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={c} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - shown / 100)} className="ring-fill" style={{ filter: `drop-shadow(0 0 6px ${c}80)` }} />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center">{children}</span>
        </span>
    );
};

const label = "text-[10.5px] uppercase tracking-[0.16em] text-white/45";

export default function AcademyHome({ member, name, hello, intro, modStats, next, exercises, chartExercises, skillsShown, skillsTotal, revise, practice, recaps, go }: Props) {
    const lessonsAll = modStats.reduce((a, m) => a + m.lessons.length, 0);
    const lessonsDone = modStats.reduce((a, m) => a + m.lessonsX.filter((l) => l.complete).length, 0);
    const modsDone = modStats.filter((m) => m.complete).length;
    const exDone = exercises.filter((e) => e.tries !== null).length;
    const chartDone = chartExercises.filter((e) => e.tries !== null).length;
    const chartNext = chartExercises.find((e) => e.tries === null) ?? chartExercises[0];
    const started = intro.steps > 0 || lessonsDone > 0 || modStats.some((m) => m.finished > 0);
    // Which module the student is in now: the first open, unfinished one (the Introduction comes first).
    const current = !intro.complete ? 0 : (modStats.find((m) => m.open > 0 && !m.complete)?.n ?? 0);
    const [sel, setSel] = useState<number>(current);
    // The saved progress arrives after the first paint: follow it.
    useEffect(() => setSel(current), [current]);
    // The path scrolls sideways on narrow screens: arrows and faded edges show there is more.
    const track = useRef<HTMLDivElement>(null);
    const [edge, setEdge] = useState({ left: false, right: false });
    const measure = () => { const el = track.current; if (el) setEdge({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 }); };
    useEffect(() => {
        const el = track.current; if (!el) return;
        const here = el.querySelectorAll("li")[current] as HTMLElement | undefined;
        if (here && el.scrollWidth > el.clientWidth) el.scrollLeft = Math.max(0, here.offsetLeft - el.clientWidth / 2 + here.offsetWidth / 2);
        measure();
        window.addEventListener("resize", measure);
        return () => window.removeEventListener("resize", measure);
    }, [current]);
    const slide = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: "smooth" });
    const curColor = current === 0 ? INTRO_COLOR : MOD_COLOR[current - 1];
    const curPercent = current === 0 ? intro.percent : modStats[current - 1].percent;
    const curTitle = current === 0 ? "The Introduction" : `Module ${current} · ${modStats[current - 1].title}`;

    return (
        <div className="space-y-14">
            {/* ---------- 1. Continue learning ---------- */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 p-6 md:p-10" style={{ background: `radial-gradient(90% 120% at 100% 0%, ${curColor}40 0%, transparent 55%), radial-gradient(70% 110% at 0% 100%, #5B8CFF33 0%, transparent 60%), radial-gradient(50% 70% at 60% 110%, #E955A826 0%, transparent 70%), #08090c` }}>
                <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
                    <div>
                        <p className={label}>Alture Education · {member ? "Member" : "Free access"}</p>
                        <p role="heading" aria-level={1} className="mt-3 font-logo text-[34px] font-extralight leading-[1.05] text-white md:text-[52px]">{hello}{name ? `, ${name}` : ""}.</p>
                        <p className="mt-2 max-w-xl text-[15px] text-white/60">{started ? "Here is where you are, and the next step." : "Welcome to Alture Education. Everything starts with one step: the free Introduction."}</p>
                        {next ? (
                            <Link href={next.href} className="group mt-7 flex max-w-2xl flex-col gap-4 rounded-xl border border-white/15 bg-black/40 p-5 backdrop-blur transition-colors hover:border-white/35 md:flex-row md:items-center md:justify-between">
                                <span>
                                    <span className="text-[12px] font-medium" style={{ color: next.color }}>● {next.tag}</span>
                                    <span className="mt-1.5 block text-[20px] font-medium text-white md:text-[24px]">{started ? next.title : "Start your learning journey"}</span>
                                    <span className="mt-1 block text-[13px] text-white/55">{started ? next.sub : next.title.replace(/^Start: /, "First lesson: ")}</span>
                                </span>
                                <span className="inline-flex w-fit shrink-0 items-center gap-3 rounded-md px-6 py-3.5 text-sm font-semibold text-black" style={{ background: next.color === DOWN ? DOWN : UP }}>
                                    {started ? "Continue learning" : "Start"} <span className="transition-transform group-hover:translate-x-1">→</span>
                                </span>
                            </Link>
                        ) : (
                            <p className="mt-7 text-[15px] text-white/70">Every open lesson is complete. Well done.</p>
                        )}
                    </div>
                    <div className="flex items-center gap-5 lg:flex-col lg:items-end">
                        <Ring p={curPercent} c={curColor} size={132} stroke={7}>
                            <span className="text-center"><span className="block font-logo text-[30px] font-extralight tabular-nums text-white">{curPercent}%</span><span className="text-[10.5px] text-white/45">{member || current === 0 ? "done" : "of the free part"}</span></span>
                        </Ring>
                        <p className="max-w-[12rem] text-[12.5px] text-white/55 lg:text-right">You are in <span className="text-white">{curTitle}</span></p>
                    </div>
                </div>
            </div>

            {/* ---------- 2. The learning journey ---------- */}
            <div>
                <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <p className={label}>Your learning journey</p>
                        <p role="heading" aria-level={2} className="mt-2 font-logo text-[28px] font-extralight text-white md:text-[36px]">From your first order to trading for real.</p>
                    </div>
                    <p className="text-[12.5px] text-white/45">Select a step to see what it teaches.</p>
                </div>
                {/* The path: a line through every step, filled up to where the student is */}
                <div className="relative">
                {edge.left && <button type="button" onClick={() => slide(-1)} aria-label="Earlier steps" className="absolute left-0 top-[8px] z-10 grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-[#0a0b0e]/95 text-white/80 shadow-[0_8px_30px_rgba(0,0,0,.7)] backdrop-blur hover:text-white">‹</button>}
                {edge.right && <button type="button" onClick={() => slide(1)} aria-label="Later steps" className="absolute right-0 top-[8px] z-10 grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-[#0a0b0e]/95 text-white/80 shadow-[0_8px_30px_rgba(0,0,0,.7)] backdrop-blur hover:text-white">›</button>}
                <div ref={track} onScroll={measure} className="relative overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ maskImage: `linear-gradient(90deg, ${edge.left ? "transparent, #000 48px" : "#000, #000"}, ${edge.right ? "#000 calc(100% - 48px), transparent" : "#000, #000"})` }}>
                    <ol className="relative flex min-w-[760px] items-start justify-between">
                        <span aria-hidden="true" className="absolute left-[28px] right-[28px] top-[27px] h-[2px] bg-white/10" />
                        <span aria-hidden="true" className="path-fill absolute left-[28px] top-[27px] h-[2px]" style={{ width: `calc((100% - 56px) * ${current / 7})`, background: `linear-gradient(90deg, ${INTRO_COLOR}, ${MOD_COLOR.slice(0, Math.max(1, current)).join(", ")})` }} />
                        {[{ n: 0, title: "Introduction", percent: intro.percent, complete: intro.complete, open: true }, ...modStats.map((m) => ({ n: m.n, title: m.title, percent: m.percent, complete: m.complete, open: m.open > 0 }))].map((s) => {
                            const c = s.n === 0 ? INTRO_COLOR : MOD_COLOR[s.n - 1];
                            const on = sel === s.n;
                            return (
                                <li key={s.n} className="relative z-10 flex w-[100px] flex-col items-center text-center">
                                    <button type="button" onClick={() => setSel(s.n)} aria-pressed={on} aria-label={`${s.n === 0 ? "Introduction" : `Module ${s.n}`}: ${s.title}`} className="rounded-full transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                                        <Ring p={s.percent} c={s.open ? c : "rgba(255,255,255,0.25)"} size={56} stroke={3}>
                                            <span className={`flex h-[42px] w-[42px] items-center justify-center rounded-full text-[13px] font-semibold tabular-nums transition-colors ${on ? "text-black" : s.open ? "text-white" : "text-white/40"}`} style={{ background: on ? c : "#0b0c10" }}>
                                                {s.complete ? "✓" : s.n === 0 ? "In" : s.open ? s.n : "🔒︎"}
                                            </span>
                                        </Ring>
                                    </button>
                                    <span className={`mt-2 text-[11.5px] leading-tight ${on ? "text-white" : "text-white/50"}`}>{s.title}</span>
                                    {s.n === current && <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em]" style={{ color: c }}>You are here</span>}
                                </li>
                            );
                        })}
                    </ol>
                </div>
                </div>
                <JourneyDetail sel={sel} intro={intro} modStats={modStats} member={member} />
            </div>

            {/* ---------- 3. Practice Studio ---------- */}
            <div>
                <p className={label}>Practice Studio</p>
                <p role="heading" aria-level={2} className="mt-2 font-logo text-[28px] font-extralight text-white md:text-[36px]">Learn by doing, on real charts.</p>
                <p className="mt-2 max-w-2xl text-[13.5px] text-white/55">Every exercise uses frozen historical market data. Nothing here uses real money.</p>
                <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                    <StudioTile color={UP} kicker="Chart exercises" title="Read a real chart" text="Click the right candle, find a level, compare two charts. Each answer is explained." stat={`${chartDone} / ${chartExercises.length} done`} href={chartNext?.href} cta={chartDone === chartExercises.length ? "Practise again" : chartDone ? "Next exercise" : "First exercise"} art="chart" />
                    <StudioTile color={DOWN} kicker="Simulated trade" title="Take a trade, safely" text="Choose a direction, a stop and a target, then watch the real candles that followed." stat={`${practice.trades} simulated trade${practice.trades === 1 ? "" : "s"} taken`} href={TRADE_LINK} cta="Open the simulator" art="trade" />
                    <StudioTile color="#7C7BFF" kicker="Skills Lab" title="Every exercise, any time" text="All the graded exercises you can open, grouped by skill, with your result." stat={`${exDone} / ${exercises.length} done`} onClick={() => go("lab")} cta="Open the Skills Lab" art="grid" />
                    <StudioTile color="#5B8CFF" kicker="Reviews" title="Your practice journal" text="Every simulated trade with why you took it, and what you would do again." stat={`${practice.reviewed} reviewed`} onClick={() => go("journal")} cta="Open the journal" art="review" />
                </div>
            </div>

            {/* ---------- 4. Progress ---------- */}
            <div className="rounded-2xl border border-white/10 bg-[#0a0b0e] p-6 md:p-8">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <p className={label}>Your progress</p>
                        <p role="heading" aria-level={2} className="mt-2 font-logo text-[26px] font-extralight text-white md:text-[32px]">Counted from what you really did.</p>
                    </div>
                    <button type="button" onClick={() => go("progress")} className="text-[13px] text-white/60 hover:text-white">Full progress →</button>
                </div>
                <div className="mt-7 grid grid-cols-2 gap-6 md:grid-cols-5">
                    <Stat ring={intro.percent} c={INTRO_COLOR} v={`${intro.percent}%`} k="Introduction" s={`${intro.stagesDone} of 6 stages`} />
                    <Stat ring={lessonsAll ? (lessonsDone / lessonsAll) * 100 : 0} c={UP} v={`${lessonsDone}/${lessonsAll}`} k="Lessons" s="completed" />
                    <Stat ring={(modsDone / 7) * 100} c="#5B8CFF" v={`${modsDone}/7`} k="Modules" s="completed" />
                    <Stat ring={exercises.length ? (exDone / exercises.length) * 100 : 0} c="#A67CFF" v={`${exDone}`} k="Exercises" s={`of ${exercises.length} open`} />
                    <Stat ring={skillsTotal ? (skillsShown / skillsTotal) * 100 : 0} c={DOWN} v={`${skillsShown}/${skillsTotal}`} k="Skills shown" s={revise ? `${revise} to revise` : "from exercises only"} />
                </div>
                {next && (
                    <Link href={next.href} className="mt-7 flex items-center justify-between gap-4 border-t border-white/10 pt-5 text-[14px] text-white/70 hover:text-white">
                        <span><span className="text-white/40">Next recommended · </span>{next.title}</span>
                        <span>→</span>
                    </Link>
                )}
            </div>

            {/* ---------- 5. My learning space ---------- */}
            <div>
                <p className={label}>My learning space</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <Space title="Library" text={`${recaps} lesson recaps and every definition, searchable.`} onClick={() => go("library")} color={UP} />
                    <Space title="Learning Passport" text="Each skill, with the exercises that prove it." onClick={() => go("passport")} color={DOWN} />
                    <Space title="Practice journal" text="Your simulated trades and your reviews." onClick={() => go("journal")} color="#5B8CFF" />
                    <Space title="Weekly report" text="What you did this week, strong points, to revise." onClick={() => go("report")} color="#A67CFF" />
                </div>
            </div>

            <style>{`.ring-fill{transition:stroke-dashoffset 1.1s cubic-bezier(.2,.8,.2,1)}.path-fill{transition:width 1.2s cubic-bezier(.2,.8,.2,1)}.studio-art path,.studio-art rect{transition:transform .5s ease,opacity .5s ease}@media (prefers-reduced-motion: reduce){.ring-fill,.path-fill{transition:none}}`}</style>
        </div>
    );
}

// The selected step of the journey: what it teaches, its lessons and their real status.
const JourneyDetail = ({ sel, intro, modStats, member }: { sel: number; intro: Props["intro"]; modStats: HomeModule[]; member: boolean }) => {
    if (sel === 0)
        return (
            <div key="intro" className="journey-in mt-6 grid gap-6 rounded-xl border p-5 md:grid-cols-[1fr_auto] md:items-center md:p-6" style={{ borderColor: `${INTRO_COLOR}55`, background: `linear-gradient(135deg, ${INTRO_COLOR}14, transparent 60%)` }}>
                <div>
                    <p className="text-[12px] font-medium" style={{ color: INTRO_COLOR }}>Introduction · Free</p>
                    <p className="mt-1 text-[20px] font-medium text-white">What trading is, and your first chart.</p>
                    <p className="mt-1.5 max-w-2xl text-[14px] text-white/60">What Bitcoin and the markets are, how a chart works, and a first simulated trade on real data. {intro.steps} of {intro.total} activities done.</p>
                </div>
                <Link href="/education/introduction" className="w-fit rounded-md px-5 py-3 text-sm font-semibold text-black" style={{ background: INTRO_COLOR }}>{intro.complete ? "Review" : intro.steps ? "Continue" : "Start"} the Introduction →</Link>
            </div>
        );
    const m = modStats[sel - 1];
    const c = MOD_COLOR[sel - 1];
    const p = PLAIN[m.n];
    const access = m.open === m.lessons.length ? (member ? "Member" : "Open") : m.open ? `${m.open} of ${m.lessons.length} lessons free` : "Opens with the programme";
    return (
        <div key={sel} className="journey-in mt-6 grid gap-6 rounded-xl border p-5 md:p-6 lg:grid-cols-[1.1fr_1fr]" style={{ borderColor: `${c}55`, background: `linear-gradient(135deg, ${c}14, transparent 60%)` }}>
            <div>
                <p className="text-[12px] font-medium" style={{ color: c }}>Module {m.n} · {p.stage} · {access}</p>
                <p className="mt-1 text-[22px] font-medium text-white">{m.title}</p>
                <p className="mt-2 text-[14px] leading-relaxed text-white/65">{p.plain}</p>
                <p className="mt-4 text-[11px] uppercase tracking-[0.14em] text-white/40">By the end</p>
                <ul className="mt-2 space-y-1.5 text-[13.5px] text-white/80">{p.after.map((a) => <li key={a} className="flex gap-2"><span style={{ color: c }}>✓</span>{a}</li>)}</ul>
                <Link href={m.open ? `/education/module/${m.n}` : "/education/programme#buy"} className="mt-5 inline-block rounded-md px-5 py-3 text-sm font-semibold text-black" style={{ background: m.open ? c : "#ffffff" }}>{m.open ? (m.finished ? "Continue the module →" : "Open the module →") : "See how to join →"}</Link>
            </div>
            <ol className="space-y-1.5">
                {m.lessonsX.map((l) => (
                    <li key={l.li} className="flex items-center gap-3 rounded-md bg-black/30 px-3 py-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] tabular-nums" style={{ background: l.complete ? c : "transparent", color: l.complete ? "#000" : l.open ? "#fff" : "rgba(255,255,255,0.35)", border: l.complete ? "none" : `1px solid ${l.open ? c : "rgba(255,255,255,0.15)"}` }}>{l.complete ? "✓" : l.li + 1}</span>
                        <span className={`flex-1 text-[13.5px] ${l.open ? "text-white/85" : "text-white/40"}`}>{l.title}</span>
                        <span className="text-[11.5px] tabular-nums text-white/40">{!l.open ? "🔒︎" : l.complete ? "Done" : l.finished ? `${l.finished}/${l.total}` : ""}</span>
                    </li>
                ))}
            </ol>
            <style>{`.journey-in{animation:jin .35s ease-out}@keyframes jin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion: reduce){.journey-in{animation:none}}`}</style>
        </div>
    );
};

// Small drawings that say what each studio tile is, in the module's colour.
const Art = ({ kind, c }: { kind: string; c: string }) => {
    if (kind === "chart")
        return (
            <svg viewBox="0 0 160 60" className="studio-art h-14 w-full" aria-hidden="true">
                {[30, 22, 26, 18, 24, 14, 20, 10, 16].map((y, i) => <rect key={i} x={6 + i * 17} y={y} width="7" height={i % 3 === 1 ? 10 : 16} rx="1" fill={i % 3 === 1 ? DOWN : c} opacity={i === 7 ? 1 : 0.55} />)}
                <circle cx={128} cy={14} r="9" fill="none" stroke="#fff" strokeWidth="1.2" />
            </svg>
        );
    if (kind === "trade")
        return (
            <svg viewBox="0 0 160 60" className="studio-art h-14 w-full" aria-hidden="true">
                <rect x="70" y="8" width="80" height="24" fill={UP} opacity=".14" /><rect x="70" y="32" width="80" height="16" fill={DOWN} opacity=".16" />
                <path d="M4 44 L24 38 L40 41 L58 30 L70 32 L90 26 L110 20 L130 14 L150 10" fill="none" stroke="#fff" strokeWidth="1.5" />
                <path d="M70 32 H150" stroke="#fff" strokeDasharray="3 3" opacity=".6" />
            </svg>
        );
    if (kind === "grid")
        return (
            <svg viewBox="0 0 160 60" className="studio-art h-14 w-full" aria-hidden="true">
                {Array.from({ length: 16 }, (_, i) => <rect key={i} x={6 + (i % 8) * 19} y={8 + Math.floor(i / 8) * 24} width="14" height="18" rx="3" fill={c} opacity={[1, 0.6, 0.25, 1, 0.25, 0.6, 1, 0.25][i % 8] * (i < 8 ? 1 : 0.6)} />)}
            </svg>
        );
    return (
        <svg viewBox="0 0 160 60" className="studio-art h-14 w-full" aria-hidden="true">
            {[0, 1, 2].map((i) => <g key={i}><rect x="6" y={6 + i * 18} width="148" height="13" rx="3" fill="#fff" opacity=".05" /><rect x="10" y={10 + i * 18} width={[60, 90, 44][i]} height="5" rx="2" fill={c} opacity=".8" /><circle cx="146" cy={12.5 + i * 18} r="3" fill={i === 1 ? DOWN : UP} /></g>)}
        </svg>
    );
};

const StudioTile = ({ color, kicker, title, text, stat, href, onClick, cta, art }: { color: string; kicker: string; title: string; text: string; stat: string; href?: string; onClick?: () => void; cta: string; art: string }) => {
    const body = (
        <>
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60 transition-opacity group-hover:opacity-100" style={{ background: `radial-gradient(120% 90% at 100% 0%, ${color}22, transparent 60%)` }} />
            <span className="relative block"><Art kind={art} c={color} /></span>
            <span className="relative mt-4 block text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color }}>{kicker}</span>
            <span className="relative mt-1 block text-[17px] font-medium text-white">{title}</span>
            <span className="relative mt-1.5 block text-[13px] leading-relaxed text-white/55">{text}</span>
            <span className="relative mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[12.5px]">
                <span className="tabular-nums text-white/50">{stat}</span>
                <span className="text-white group-hover:translate-x-0.5">{cta} →</span>
            </span>
        </>
    );
    const cls = "group relative flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0a0b0e] p-5 text-left transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-white/25";
    return href ? <a href={href} className={cls}>{body}</a> : <button type="button" onClick={onClick} className={cls}>{body}</button>;
};

const Stat = ({ ring, c, v, k, s }: { ring: number; c: string; v: string; k: string; s: string }) => (
    <div className="flex items-center gap-3">
        <Ring p={Math.round(ring)} c={c} size={54} stroke={4} />
        <div>
            <p className="font-logo text-[22px] font-extralight tabular-nums leading-none text-white">{v}</p>
            <p className="mt-1 text-[12px] text-white/70">{k}</p>
            <p className="text-[11px] text-white/40">{s}</p>
        </div>
    </div>
);

const Space = ({ title, text, onClick, color }: { title: string; text: string; onClick: () => void; color: string }) => (
    <button type="button" onClick={onClick} className="group flex items-start gap-3 rounded-xl border border-white/10 bg-[#0a0b0e] p-4 text-left transition-colors hover:border-white/25">
        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: color, boxShadow: `0 0 10px ${color}` }} />
        <span>
            <span className="block text-[15px] text-white">{title} <span className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
            <span className="mt-0.5 block text-[12.5px] text-white/50">{text}</span>
        </span>
    </button>
);

// A faint glowing price line behind the hero: decoration only, drawn once.
const ChartGlow = ({ color }: { color: string }) => (
    <svg aria-hidden="true" viewBox="0 0 800 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full opacity-40">
        <defs><linearGradient id="cg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".25" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
        <path d="M0 160 L60 150 L110 158 L170 130 L230 138 L290 110 L350 118 L410 92 L470 100 L530 70 L590 80 L650 54 L710 62 L800 34 L800 200 L0 200 Z" fill="url(#cg)" />
        <path d="M0 160 L60 150 L110 158 L170 130 L230 138 L290 110 L350 118 L410 92 L470 100 L530 70 L590 80 L650 54 L710 62 L800 34" fill="none" stroke={color} strokeWidth="1.5" style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
    </svg>
);
