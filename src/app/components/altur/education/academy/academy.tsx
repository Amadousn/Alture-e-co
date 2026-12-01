"use client";

// The Academy: the student's own learning environment. Every figure is counted from what
// this student really did. Nothing is filled in, nothing is an example.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import EduBar from "../edu-bar";
import AcademyHome from "./home";
import Progress from "./progress";
import { Journal, Lab, Library, Passport, Report } from "./pages";
import { MOD_COLOR } from "./home";
import { INTRO_COLOR } from "./ui";
import { ALL_STEPS, LESSONS, lessonsOf, measure, STAGES, TRADE_LINK } from "../intro/course";
import { useEducationProgress, usePractice } from "@/utils/education-progress";
import { Activity, dayKey, hm, readActivity } from "@/utils/education-activity";
import { SYNCED } from "@/utils/education-sync";

export type AcademyModule = {
    n: number;
    title: string;
    line: string;
    lessons: { title: string; open: boolean; steps: { kind: string; title: string }[]; recap: { learned: string[]; terms: [string, string][] } | null }[];
};

const UP = "#4DD0E1";
const DOWN = "#E955A8";
// One colour per stage of the method; cyan stays the main accent.
export const STAGE_COLOR: Record<string, string> = { discover: "#9FB7FF", explore: "#7FE0C8", understand: "#CDBFA8", decide: UP, practice: "#C9A7FF", review: "#FFFFFF" };
const label = "text-[10.5px] uppercase tracking-[0.14em] text-white/45";
const MODULES_KEY = "alture-education:modules:v1";
const INTRO_GRADED = new Set(["choice", "pick", "sort", "rounds", "candle", "zone", "high", "ohlc", "support", "compare", "sim"]);
// Intro exercises done on a chart, for the Practice Studio.
const CHART_KINDS = new Set(["pick", "zone", "candle", "high", "ohlc", "support", "compare"]);
const KIND = new Map(ALL_STEPS.map((s) => [`intro.${s.id}`, s.kind as string]));
const kindOf = (id: string) => KIND.get(id) ?? "";
const MOD_GRADED = new Set(["choice", "sort", "order", "quiz", "lab"]);

type Done = Record<string, number | true>;
type Ex = { id: string; title: string; where: string; href: string; tries: number | null };
type Skill = { name: string; what: string; where: string; exercises: Ex[]; locked: boolean };

const VIEWS = [
    ["home", "Home"],
    ["passport", "Learning Passport"],
    ["progress", "Progress"],
    ["lab", "Skills Lab"],
    ["report", "Weekly report"],
] as const;
// The colour each page opens with, so the menu and the page match.
const VIEW_COLOR: Record<string, string> = { home: UP, passport: MOD_COLOR[1], progress: UP, lab: UP, report: MOD_COLOR[2], library: MOD_COLOR[5], journal: MOD_COLOR[4] };
const LEARN = [
    ["library", "Library"],
    ["journal", "Practice journal"],
] as const;


const stateOf = (s: Skill): ["Demonstrated" | "In progress" | "To revise" | "Not started" | "Members", string] => {
    if (s.locked && !s.exercises.length) return ["Members", "rgba(255,255,255,0.3)"];
    const done = s.exercises.filter((e) => e.tries !== null);
    if (!done.length) return ["Not started", "rgba(255,255,255,0.3)"];
    if (done.some((e) => (e.tries ?? 0) >= 3)) return ["To revise", DOWN];
    const first = done.filter((e) => e.tries === 1).length;
    if (done.length === s.exercises.length && first / done.length >= 0.7) return ["Demonstrated", UP];
    if (done.length === s.exercises.length && first / done.length < 0.5) return ["To revise", DOWN];
    return ["In progress", "rgba(255,255,255,0.75)"];
};

const Academy = ({ member, name, modules }: { member: boolean; name: string | null; modules: AcademyModule[] }) => {
    const router = useRouter();
    const path = usePathname();
    const params = useSearchParams();
    const view = params.get("view") ?? "home";
    const go = (v: string) => router.push(`${path}?view=${v}`, { scroll: false });

    const { progress, ready, returning, visit } = useEducationProgress();
    const { practice } = usePractice();
    const [mods, setMods] = useState<Done>({});
    const [act, setAct] = useState<Activity>({ days: {}, log: [], since: null });
    const [hello, setHello] = useState("Welcome");
    useEffect(() => { if (ready) visit(); }, [ready, visit]);
    useEffect(() => {
        const h = new Date().getHours();
        setHello(h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening");
        try { setMods(JSON.parse(window.localStorage.getItem(MODULES_KEY) ?? "{}")); } catch { /* none */ }
        setAct(readActivity());
    }, [view]);
    // After the account's copy is merged in, show it.
    useEffect(() => {
        const again = () => { try { setMods(JSON.parse(window.localStorage.getItem(MODULES_KEY) ?? "{}")); } catch { /* none */ } setAct(readActivity()); };
        window.addEventListener(SYNCED, again);
        return () => window.removeEventListener(SYNCED, again);
    }, []);

    const intro = measure(progress.done);
    const tries = (v: number | true | undefined) => (v === undefined ? null : v === true ? 1 : v);

    // ---- modules, counted from the steps really finished
    const modStats = modules.map((m) => {
        const lessons = m.lessons.map((l, li) => {
            const counted = l.steps.map((s, si) => ({ s, si })).filter(({ s }) => s.kind !== "recap");
            const finished = counted.filter(({ si }) => mods[`m${m.n}.${li}.${si}`]).length;
            return { ...l, li, total: counted.length, finished, complete: l.open && counted.length > 0 && finished === counted.length };
        });
        const total = lessons.reduce((a, l) => a + l.total, 0);
        const finished = lessons.reduce((a, l) => a + l.finished, 0);
        const open = lessons.filter((l) => l.open).length;
        return { ...m, lessonsX: lessons, total, finished, open, complete: open === m.lessons.length && lessons.every((l) => l.complete), percent: total ? Math.round((finished / total) * 100) : 0 };
    });
    const allLessons = modStats.reduce((a, m) => a + m.lessons.length, 0);
    const lessonsDone = modStats.reduce((a, m) => a + m.lessonsX.filter((l) => l.complete).length, 0);

    // ---- every graded exercise this student can open
    const introEx = (filter: (stage: string) => boolean): Ex[] =>
        LESSONS.flatMap((lesson, li) => (filter(lesson.stage) ? lesson.steps.map((s, si) => ({ s, si, li, lesson })) : []))
            .filter(({ s }) => INTRO_GRADED.has(s.kind))
            .map(({ s, si, li, lesson }) => ({ id: `intro.${s.id}`, title: s.title, where: `Introduction · ${lesson.title}`, href: `/education/introduction?lesson=${li + 1}&step=${si + 1}`, tries: progress.done[s.id] ?? null }));
    const modEx = (n: number, lis: number[]): Ex[] => {
        const m = modules[n - 1];
        return lis.flatMap((li) => {
            const l = m?.lessons[li];
            if (!l?.open) return [];
            return l.steps.map((s, si) => ({ s, si })).filter(({ s }) => MOD_GRADED.has(s.kind)).map(({ s, si }) => ({ id: `m${n}.${li}.${si}`, title: s.title, where: `Module ${n} · ${l.title}`, href: `/education/module/${n}`, tries: tries(mods[`m${n}.${li}.${si}`]) }));
        });
    };
    const lockedAny = (n: number, lis: number[]) => lis.some((li) => modules[n - 1] && !modules[n - 1].lessons[li]?.open);
    const allIdx = (n: number) => (modules[n - 1]?.lessons ?? []).map((_, i) => i);
    const m1 = (lis: number[], name: string, what: string): Skill => ({ name, what, where: `Module 1 · lesson${lis.length > 1 ? "s" : ""} ${lis.map((i) => i + 1).join(", ")}`, exercises: modEx(1, lis), locked: lockedAny(1, lis) });
    const mod = (n: number, name: string, what: string): Skill => ({ name, what, where: `Module ${n}`, exercises: modEx(n, allIdx(n)), locked: lockedAny(n, allIdx(n)) });

    // Competencies, mapped to what the lessons actually teach and test.
    const skills: Skill[] = useMemo(() => [
        { name: "Market foundations", what: "What Bitcoin, exchanges and the five markets are, and how trading capital works.", where: "Introduction · Discover, Explore, Understand", exercises: introEx((s) => ["discover", "explore", "understand"].includes(s)), locked: false },
        { name: "Chart reading", what: "Read candles, highs and lows, swings, trends, ranges and levels on a real chart.", where: "Introduction · Decide", exercises: introEx((s) => s === "decide"), locked: false },
        { name: "A first trade decision", what: "Choose a direction, a stop, a target and a leverage, then review it.", where: "Introduction · Practice", exercises: introEx((s) => s === "practice"), locked: false },
        m1([0, 2], "Orders and execution", "Know how an order fills, and choose market, limit or stop for the situation."),
        m1([1], "Your trading desk", "Set up an exchange account safely and organise your money."),
        m1([3], "Long and short", "Trade both directions and place the stop on the right side."),
        m1([4, 5], "Leverage and margin", "Know what leverage changes, and how liquidation happens."),
        m1([6], "Risk and position size", "Size a trade from a fixed risk and a stop distance."),
        m1([7, 8], "Costs, hours and news", "Count fees and funding, and know when markets move."),
        m1([9, 10], "A full trade, end to end", "Plan, place, manage and review a complete trade."),
        mod(2, "Market structure", "Read structure, ranges, levels and several timeframes together."),
        mod(3, "Volume and order flow", "Read volume, the profile, the footprint, delta and CVD."),
        mod(4, "Rules and discipline", "Write trading rules and check them before each trade."),
        mod(5, "Strategy and entries", "Build a setup from context, a level and a confirmation."),
        mod(6, "Guided live practice", "Apply the method under guidance and review it."),
        mod(7, "Trading for real", "Trade with real size under your rules."),
        // eslint-disable-next-line react-hooks/exhaustive-deps
    ], [progress.done, mods, modules]);
    const states = skills.map((s) => ({ s, st: stateOf(s) }));
    const shown = states.filter((x) => x.st[0] === "Demonstrated").length;
    const revise = states.filter((x) => x.st[0] === "To revise");

    // ---- time
    const today = dayKey(Date.now());
    const activeDays = Object.values(act.days).filter((s) => s >= 60).length;
    const totalTime = Object.values(act.days).reduce((a, b) => a + b, 0);
    const since = progress.firstAt ?? act.since;
    const daysSince = since ? Math.max(1, Math.ceil((Date.now() - since) / 86400000)) : 0;
    const weekAgo = Date.now() - 7 * 86400000;
    const weekDays = Array.from({ length: 7 }, (_, i) => dayKey(Date.now() - (6 - i) * 86400000));
    const weekTime = weekDays.reduce((a, d) => a + (act.days[d] ?? 0), 0);
    const weekLog = act.log.filter((x) => x.at >= weekAgo);

    // ---- the one next thing, and why
    const introNext = intro.next ? { stage: LESSONS[intro.next.lesson].stage, title: LESSONS[intro.next.lesson].title, href: `/education/introduction?lesson=${intro.next.lesson + 1}&step=${intro.next.step + 1}` } : null;
    const nextLesson = modStats.flatMap((m) => m.lessonsX.filter((l) => l.open && !l.complete).map((l) => ({ m, l })))[0];
    const fix = revise[0];
    const fixEx = fix?.s.exercises.find((e) => (e.tries ?? 0) >= 2) ?? fix?.s.exercises[0];
    const next = fix && fixEx
        ? { tag: "To revise", color: DOWN, title: `Redo: ${fixEx.title}`, sub: `${fixEx.where}. Recommended because this exercise needed ${fixEx.tries ?? "several"} attempts.`, href: fixEx.href }
        : !intro.complete && introNext
            ? { tag: `${STAGES.find((s) => s.id === introNext.stage)?.word} · Introduction`, color: STAGE_COLOR[introNext.stage], title: `${intro.steps ? "Continue" : "Start"}: ${introNext.title}`, sub: intro.steps ? `${intro.percent}% of the Introduction done.` : "Your programme begins here.", href: introNext.href }
            : nextLesson
                ? { tag: `Module ${nextLesson.m.n} · lesson ${nextLesson.l.li + 1}`, color: UP, title: `${nextLesson.l.finished ? "Continue" : "Start"}: ${nextLesson.l.title}`, sub: `${nextLesson.l.finished} of ${nextLesson.l.total} steps done.`, href: `/education/module/${nextLesson.m.n}` }
                : !member
                    ? { tag: "Module 1 · lesson 6", color: UP, title: "Continue with the second half of Module 1", sub: "Lessons 6 to 11 and Modules 2 to 7 open with the programme.", href: "/education/module/1#buy" }
                    : null;

    // ---- library: recaps of what has been opened
    const introRecaps = LESSONS.map((lesson, li) => ({ lesson, li, r: lesson.steps.find((s) => s.kind === "recap") as { learned: string[]; terms: [string, string][] } | undefined, done: intro.lessons[li].done === intro.lessons[li].total })).filter((x) => x.r);
    const modRecaps = modStats.flatMap((m) => m.lessonsX.filter((l) => l.recap).map((l) => ({ m, l })));

    const NavItem = ({ v, text, dot }: { v: string; text: string; dot?: string }) => (
        <button type="button" onClick={() => go(v)} aria-current={view === v ? "page" : undefined} className={`group relative flex w-auto flex-shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-left text-[13.5px] transition-colors md:w-full ${view === v ? "bg-white/[0.07] text-white" : "text-white/55 hover:bg-white/[0.03] hover:text-white"}`}>
            <span className="h-1.5 w-1.5 rounded-full transition-opacity" style={{ background: dot ?? "#4DD0E1", opacity: view === v ? 1 : 0.35, boxShadow: view === v ? `0 0 8px ${dot ?? "#4DD0E1"}` : undefined }} />
            {text}
        </button>
    );

    return (
        <div className="min-h-[100dvh] bg-[#050607] text-white">
            <EduBar percent={null} />
            <div className={`mx-auto grid max-w-[1400px] md:grid-cols-[232px_1fr] transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}>
                {/* Sidebar: on a phone it becomes a scrolling row */}
                <nav aria-label="Academy" className="sticky top-[57px] z-30 flex gap-1 overflow-x-auto border-b border-white/10 bg-[#050607] px-2 py-2 md:block md:h-[calc(100dvh-57px)] md:overflow-y-auto md:border-b-0 md:border-r md:px-3 md:py-6">
                    <p className="hidden px-3 font-logo text-[18px] font-extralight md:block">Academy</p>
                    <div className="flex gap-1 md:mt-5 md:block md:space-y-0.5">
                        {VIEWS.map(([v, t]) => <NavItem key={v} v={v} text={t} dot={VIEW_COLOR[v]} />)}
                    </div>
                    <p className={`${label} mt-8 hidden px-3 md:block`}>Learning</p>
                    <div className="flex gap-1 md:mt-2 md:block md:space-y-0.5">
                        <Link href="/education/introduction" className="flex flex-shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-[13.5px] text-white/55 hover:bg-white/[0.03] hover:text-white"><span className="h-1.5 w-1.5 rounded-full opacity-60" style={{ background: INTRO_COLOR }} />Introduction</Link>
                        <Link href="/education/module/1" className="flex flex-shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-[13.5px] text-white/55 hover:bg-white/[0.03] hover:text-white"><span className="h-1.5 w-1.5 rounded-full opacity-60" style={{ background: MOD_COLOR[0] }} />Module 1</Link>
                        {LEARN.map(([v, t]) => <NavItem key={v} v={v} text={t} dot={VIEW_COLOR[v]} />)}
                    </div>
                    <p className={`${label} mt-8 hidden px-3 md:block`}>Six stages</p>
                    <div className="flex gap-1 md:mt-2 md:block md:space-y-0.5">
                        {STAGES.map((s, i) => {
                            const st = intro.stages[i];
                            const first = lessonsOf(s.id).find(({ index }) => intro.lessons[index].done < intro.lessons[index].total) ?? lessonsOf(s.id)[0];
                            const current = !intro.complete && introNext?.stage === s.id;
                            return (
                                <Link key={s.id} href={`/education/introduction?lesson=${first.index + 1}`} className="group flex flex-shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] hover:bg-white/[0.03]">
                                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: STAGE_COLOR[s.id], opacity: st.done || current ? 1 : 0.4 }} />
                                    <span className={current ? "text-white" : "text-white/60 group-hover:text-white"}>{s.word}</span>
                                    <span className="ml-auto hidden text-[10.5px] tabular-nums text-white/35 md:inline">{st.done === st.total ? "✓" : current ? "now" : st.done ? `${st.done}/${st.total}` : ""}</span>
                                </Link>
                            );
                        })}
                    </div>
                </nav>

                <main key={view} className="min-w-0 px-4 py-8 md:px-10 md:py-10" style={{ animation: "ac-in .3s ease-out" }}>
                    {view === "home" && (
                        <AcademyHome
                            member={member}
                            name={name}
                            hello={hello}
                            intro={intro}
                            modStats={modStats}
                            next={next}
                            exercises={skills.flatMap((s) => s.exercises)}
                            chartExercises={introEx(() => true).filter((e) => CHART_KINDS.has(kindOf(e.id)))}
                            skillsShown={shown}
                            skillsTotal={skills.length}
                            revise={revise.length}
                            practice={{ trades: practice.account.trades, reviewed: practice.journal.length }}
                            recaps={introRecaps.length + modRecaps.length}
                            go={go}
                        />
                    )}

                    {view === "passport" && <Passport states={states} />}

                    {view === "progress" && (
                        <Progress intro={intro} modStats={modStats} states={states} days={act.days} dayKey={dayKey} hm={hm} totalTime={totalTime} activeDays={activeDays} daysSince={daysSince} next={next} go={go} />
                    )}

                    {view === "lab" && <Lab states={states} account={practice.account} tradeLink={TRADE_LINK} />}

                    {view === "report" && (
                        <Report
                            range={`${new Date(weekAgo + 86400000).toLocaleDateString(undefined, { day: "numeric", month: "short" })} – ${new Date().toLocaleDateString(undefined, { day: "numeric", month: "short" })}`}
                            since={act.since ? `Counted from ${new Date(act.since).toLocaleDateString(undefined, { day: "numeric", month: "long" })}, when this record began.` : "This record begins with your next activity."}
                            count={weekLog.length}
                            time={weekTime}
                            firstRate={weekLog.length ? `${Math.round((weekLog.filter((x) => x.tries === 1).length / weekLog.length) * 100)}%` : "—"}
                            studyDays={weekDays.filter((d) => (act.days[d] ?? 0) >= 60).length}
                            week={weekDays.map((d) => ({ day: new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" }), secs: act.days[d] ?? 0 }))}
                            hm={hm}
                            states={states}
                            revise={revise}
                            next={next}
                        />
                    )}

                    {view === "library" && (
                        <Library cards={[...introRecaps.map((x) => ({ key: x.lesson.id, where: "Introduction", title: x.lesson.title, r: x.r!, done: x.done, color: INTRO_COLOR })), ...modRecaps.map((x) => ({ key: `m${x.m.n}.${x.l.li}`, where: `Module ${x.m.n} · lesson ${x.l.li + 1}`, title: x.l.title, r: x.l.recap!, done: x.l.complete, color: MOD_COLOR[x.m.n - 1] }))]} />
                    )}

                    {view === "journal" && <Journal account={practice.account} journal={practice.journal} tradeLink={TRADE_LINK} />}

                    <p className="mt-16 text-[11.5px] text-white/30">Kept in this browser until your account database is connected. Not financial advice.</p>
                </main>
            </div>
            <style>{`@keyframes ac-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion: reduce){main{animation:none!important}}`}</style>
        </div>
    );
};

export default Academy;
