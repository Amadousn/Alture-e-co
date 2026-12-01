"use client";

import { logDone } from "@/utils/education-activity";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import EduBar from "../edu-bar";
import LessonChart from "../intro/lesson-chart";
import { candlesOf } from "../intro/course";
import { STAGE } from "../intro/shared";
import { SCENES, SOURCE } from "@/utils/education-chart-data";
import type { Choice, Module, ModuleStep } from "./content";
import { ToolView } from "./tools";
import { OrderLab, ReadLab, RiskLab, ShortStopLab } from "./labs";
import { Sim } from "../intro/steps-practice";
import BuyEducation from "./buy";
import { SYNCED } from "@/utils/education-sync";
import StepView from "../intro/steps";
import { CHART_TASKS } from "./chart-tasks";
import { MOD_COLOR } from "../academy/home";
import ModuleIntro from "./module-intro";

// One motion for every step change, kept still for anyone who asks for less motion.
const MOTION = `@keyframes lessonIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}.lesson-in{animation:lessonIn .45s cubic-bezier(.2,.7,.2,1) both}@media (prefers-reduced-motion:reduce){.lesson-in{animation:none}}`;

const UP = "#4DD0E1";
const DOWN = "#E955A8";
const BEIGE = "#E9DCC3";
const KEY = "alture-education:modules:v1";
const primary = "inline-flex items-center gap-3 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-black hover:bg-[#e4e4e8] transition-colors disabled:opacity-30";
const ghost = "text-sm text-white/55 hover:text-white transition-colors disabled:opacity-30";

// Steps finished, per module, kept in this browser.
// How each step went: 1 = right the first time, 2 = needed a second try, 3 = the answer was shown. Older saves hold true.
type Done = Record<string, number | true>;
type Finish = (tries?: number) => void;
const load = (): Done => {
    try { return JSON.parse(window.localStorage.getItem(KEY) ?? "{}"); } catch { return {}; }
};
const save = (d: Done) => {
    try { window.localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* this visit only */ }
};

const shuffle = <T,>(list: T[], seed: number) => list.map((v, i) => ({ v, k: Math.sin(seed * 97 + i * 13) })).sort((a, b) => a.k - b.k).map((x) => x.v);

// ---------- steps

const ChoiceStep = ({ prompt, options, onDone }: { prompt: string; options: Choice[]; onDone: Finish }) => {
    const [picked, setPicked] = useState<number[]>([]);
    const right = options.findIndex((o) => o.correct);
    const settled = picked.includes(right) || picked.length >= 2;
    useEffect(() => { if (settled) onDone(picked.includes(right) ? picked.length : 3); }, [settled, onDone, picked, right]);
    const last = picked[picked.length - 1];
    return (
        <div>
            <p className="text-[17px] leading-relaxed text-white">{prompt}</p>
            <div className="mt-5 grid gap-2">
                {shuffle(options.map((_, k) => k), prompt.length).map((i) => {
                    const o = options[i];
                    const chosen = picked.includes(i);
                    const show = settled && i === right;
                    return (
                        <button key={o.label} type="button" disabled={settled || chosen} onClick={() => setPicked((p) => [...p, i])} className="rounded-xl border px-4 py-3 text-left text-[15px] transition-colors" style={{ borderColor: show ? UP : chosen ? DOWN : "rgba(255,255,255,0.15)", color: show ? "#fff" : chosen ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.85)" }}>
                            {o.label}
                        </button>
                    );
                })}
            </div>
            {last !== undefined && (
                <p className="mt-4 text-[14.5px] leading-relaxed" style={{ color: options[last].correct ? UP : settled ? "rgba(255,255,255,0.75)" : DOWN }}>
                    {options[last].correct ? options[last].feedback : settled ? `${options[last].feedback} The answer: ${options[right].label}. ${options[right].feedback.replace(/^Yes\.\s*/, "")}` : `Not quite. ${options[last].feedback} One more try.`}
                </p>
            )}
        </div>
    );
};

const SortStep = ({ prompt, categories, items, onDone }: { prompt: string; categories: string[]; items: { text: string; answer: string; why: string }[]; onDone: Finish }) => {
    const order = useMemo(() => shuffle(items.map((_, i) => i), items.length), [items]);
    const [placed, setPlaced] = useState<Record<number, string>>({});
    const [miss, setMiss] = useState<number | null>(null);
    const [misses, setMisses] = useState(0);
    const done = Object.keys(placed).length === items.length;
    useEffect(() => { if (done) onDone(misses ? 2 : 1); }, [done, onDone, misses]);
    const current = order.find((i) => !(i in placed));
    const place = (cat: string) => {
        if (current === undefined) return;
        if (items[current].answer === cat || miss === current) { setPlaced((p) => ({ ...p, [current]: items[current].answer })); setMiss(null); }
        else { setMiss(current); setMisses((x) => x + 1); }
    };
    return (
        <div>
            <p className="text-[17px] text-white">{prompt}</p>
            {current !== undefined && (
                <div className="mt-5 rounded-xl border border-white/15 p-4">
                    <p className="text-[15.5px] text-white">{items[current].text}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                        {categories.map((c) => (
                            <button key={c} type="button" onClick={() => place(c)} className="rounded-xl border border-white/20 px-4 py-2 text-[14px] text-white/85 hover:border-white">{c}</button>
                        ))}
                    </div>
                    {miss === current && <p className="mt-3 text-[14px]" style={{ color: DOWN }}>Not quite. {items[current].why} Choose again, or pick any to continue with the right answer.</p>}
                </div>
            )}
            <ul className="mt-4 space-y-2">
                {order.filter((i) => i in placed).map((i) => (
                    <li key={i} className="text-[13.5px] leading-relaxed text-white/60">
                        <span style={{ color: UP }}>{items[i].answer}</span> · {items[i].text}. <span className="text-white/45">{items[i].why}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

const OrderStep = ({ prompt, items, why, onDone }: { prompt: string; items: string[]; why: string; onDone: Finish }) => {
    const pool = useMemo(() => shuffle(items, items.length + 3), [items]);
    const [chosen, setChosen] = useState<string[]>([]);
    const [wrong, setWrong] = useState<string | null>(null);
    const done = chosen.length === items.length;
    useEffect(() => { if (done) onDone(); }, [done, onDone]);
    const pick = (s: string) => {
        if (items[chosen.length] === s) { setChosen((c) => [...c, s]); setWrong(null); } else setWrong(s);
    };
    return (
        <div>
            <p className="text-[17px] text-white">{prompt}</p>
            <ol className="mt-5 space-y-2">
                {chosen.map((s, i) => (
                    <li key={s} className="flex gap-3 text-[15px] text-white"><span className="font-sans font-medium text-[12px] tabular-nums" style={{ color: UP }}>{i + 1}</span>{s}</li>
                ))}
            </ol>
            {!done && (
                <div className="mt-4 flex flex-wrap gap-2">
                    {pool.filter((s) => !chosen.includes(s)).map((s) => (
                        <button key={s} type="button" onClick={() => pick(s)} className="rounded-xl border px-4 py-2 text-left text-[14px] text-white/85" style={{ borderColor: wrong === s ? DOWN : "rgba(255,255,255,0.2)" }}>{s}</button>
                    ))}
                </div>
            )}
            {!done && <p className="mt-3 text-[13px] text-white/45">Choose what comes {chosen.length ? "next" : "first"}.</p>}
            {done && <p className="mt-4 text-[14.5px]" style={{ color: UP }}>{why}</p>}
        </div>
    );
};


const QuizStep = ({ questions, onDone }: { questions: { prompt: string; options: Choice[] }[]; onDone: Finish }) => {
    const [answers, setAnswers] = useState<number[]>([]);
    const i = answers.length;
    const done = i === questions.length;
    const score = answers.filter((a, k) => questions[k].options[a].correct).length;
    useEffect(() => { if (done) onDone(score >= questions.length - 1 ? 1 : 2); }, [done, onDone, score, questions.length]);
    if (done)
        return (
            <div>
                <p className="font-logo text-5xl font-extralight" style={{ color: score >= 8 ? UP : "#fff" }}>{score} / {questions.length}</p>
                <p className="mt-3 text-[15px] text-white/70">{score >= 8 ? "The foundations are in place." : "Go back over the lessons where you missed, then try again."}</p>
                <ul className="mt-6 space-y-3">
                    {questions.map((q, k) => { const o = q.options[answers[k]]; return <li key={q.prompt} className="text-[14px] leading-relaxed"><span style={{ color: o.correct ? UP : DOWN }}>{o.correct ? "✓" : "✕"}</span> <span className="text-white/80">{q.prompt}</span> <span className="text-white/50">{o.feedback}</span></li>; })}
                </ul>
                <button type="button" onClick={() => setAnswers([])} className="mt-6 text-sm text-white/55 hover:text-white">Try again</button>
            </div>
        );
    const q = questions[i];
    return (
        <div>
            <p className="text-xs tabular-nums text-white/40">Question {i + 1} of {questions.length}</p>
            <p className="mt-2 text-[17px] text-white">{q.prompt}</p>
            <div className="mt-5 grid gap-2">
                {shuffle(q.options.map((_, k) => k), q.prompt.length).map((k) => q.options[k]).map((o) => { const k = q.options.indexOf(o); return <button key={o.label} type="button" onClick={() => setAnswers((a) => [...a, k])} className="rounded-xl border border-white/15 px-4 py-3 text-left text-[15px] text-white/85 hover:border-white">{o.label}</button>; })}
            </div>
        </div>
    );
};

// The learner's own recap, from what they actually did in this module.
const Personal = ({ mod, done }: { mod: Module; done: Done }) => {
    const graded = (k: ModuleStep["kind"]) => ["choice", "sort", "order", "quiz", "lab"].includes(k);
    const rows = mod.lessons.map((l, li) => {
        const steps = l.steps.map((st, si) => ({ st, v: done[`m${mod.n}.${li}.${si}`] })).filter((x) => graded(x.st.kind));
        return { title: l.title, total: l.steps.length, finished: l.steps.filter((_, si) => done[`m${mod.n}.${li}.${si}`]).length, first: steps.filter((x) => x.v === 1 || x.v === true).length, help: steps.filter((x) => typeof x.v === "number" && x.v > 1).map((x) => x.st.title), open: steps.filter((x) => !x.v).length };
    });
    const solid = rows.filter((r) => r.finished === r.total && !r.help.length);
    const review = rows.filter((r) => r.help.length || r.finished < r.total);
    return (
        <div className="grid gap-10 md:grid-cols-2">
            <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-white/40">Solid</p>
                <ul className="mt-4 space-y-2.5">{solid.length ? solid.map((r) => <li key={r.title} className="flex gap-3 text-[15px] text-white/85"><span style={{ color: UP }}>✓</span>{r.title}</li>) : <li className="text-[14px] text-white/50">Finish the lessons and this fills in.</li>}</ul>
            </div>
            <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-white/40">Worth another look</p>
                <ul className="mt-4 space-y-3">{review.length ? review.map((r) => <li key={r.title} className="text-[15px] text-white/85">{r.title}<span className="block text-[13px] text-white/50">{r.finished < r.total ? `${r.total - r.finished} step${r.total - r.finished === 1 ? "" : "s"} not done yet` : ""}{r.finished < r.total && r.help.length ? " · " : ""}{r.help.length ? `Needed a second look: ${r.help.join(", ")}` : ""}</span></li>) : <li className="text-[14px]" style={{ color: UP }}>Nothing: every exercise right the first time.</li>}</ul>
            </div>
        </div>
    );
};

const StepBody = ({ step, onDone, mod, done }: { step: ModuleStep; onDone: Finish; mod: Module; done: Done }) => {
    useEffect(() => {
        if (step.kind === "read" || (step.kind === "chart" && !CHART_TASKS[step.scene]) || step.kind === "tool" || step.kind === "recap" || step.kind === "personal") onDone();
    }, [step, onDone]);
    switch (step.kind) {
        case "read":
            return (
                <div className="space-y-4">
                    {step.body.map((p) => <p key={p} className="text-[16px] leading-relaxed text-white/75">{p}</p>)}
                    {step.points && (
                        <dl className="mt-6 grid gap-2.5 sm:grid-cols-2">
                            {step.points.map(([k, v]) => (
                                <div key={k} className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
                                    <dt className="text-[15px] font-medium" style={{ color: "var(--mod)" }}>{k}</dt>
                                    <dd className="mt-1 text-[14.5px] leading-relaxed text-white/70">{v}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </div>
            );
        case "chart": {
            const task = CHART_TASKS[step.scene];
            if (task)
                return (
                    <div>
                        {step.body.map((p) => <p key={p} className="mb-5 text-[16px] leading-relaxed text-white/75">{p}</p>)}
                        <div className="rounded-2xl border border-white/10 p-4 md:p-6" style={{ background: "radial-gradient(90% 80% at 100% 0%, color-mix(in srgb, var(--mod, #4DD0E1) 12%, transparent), transparent 60%), #08090c" }}>
                            <StepView step={task} done={{}} onDone={onDone} go={() => {}} />
                        </div>
                    </div>
                );
            const data = candlesOf(step.scene);
            return (
                <div>
                    {step.body.map((p) => <p key={p} className="mb-4 text-[16px] leading-relaxed text-white/75">{p}</p>)}
                    <div className="rounded-2xl border border-white/10 bg-[#08090c] p-4 md:p-6"><LessonChart className={STAGE} view={{ candles: data.candles, minutes: data.minutes }} note={`${SOURCE} · ${SCENES[step.scene].when} · historical`} /></div>
                </div>
            );
        }
        case "choice":
            return <ChoiceStep prompt={step.prompt} options={step.options} onDone={onDone} />;
        case "sort":
            return <SortStep prompt={step.prompt} categories={step.categories} items={step.items} onDone={onDone} />;
        case "lab":
            return (
                <div>
                    {step.body.map((p) => <p key={p} className="mb-4 text-[16px] leading-relaxed text-white/75">{p}</p>)}
                    {step.lab === "orders" ? <OrderLab onDone={onDone} /> : step.lab === "risk" ? <RiskLab onDone={onDone} /> : step.lab === "read" ? <ReadLab onDone={onDone} /> : step.lab === "short" ? <ShortStopLab onDone={onDone} /> : <Sim onDone={onDone} />}
                </div>
            );
        case "personal":
            return <Personal mod={mod} done={done} />;
        case "quiz":
            return <QuizStep questions={step.questions} onDone={onDone} />;
        case "order":
            return <OrderStep prompt={step.prompt} items={step.items} why={step.why} onDone={onDone} />;
        case "tool":
            return (
                <div>
                    {step.body.map((p) => <p key={p} className="mb-4 text-[16px] leading-relaxed text-white/75">{p}</p>)}
                    <ToolView tool={step.tool} />
                </div>
            );
        case "recap":
            return (
                <div className="grid gap-10 md:grid-cols-2">
                    <div>
                        <p className="text-[11px] uppercase tracking-[0.14em] text-white/40">What you&apos;ve learned</p>
                        <ul className="mt-4 space-y-2.5">{step.learned.map((l) => <li key={l} className="flex gap-3 text-[15px] text-white/80"><span style={{ color: UP }}>✓</span>{l}</li>)}</ul>
                    </div>
                    <div>
                        <p className="text-[11px] uppercase tracking-[0.14em] text-white/40">Key terms</p>
                        <dl className="mt-4 space-y-3">{step.terms.map(([k, v]) => <div key={k}><dt className="text-[15px]" style={{ color: BEIGE }}>{k}</dt><dd className="text-[14px] text-white/60">{v}</dd></div>)}</dl>
                    </div>
                </div>
            );
    }
};

// ---------- the module

// Only this module is sent to the browser, and only to someone allowed to open it.
const ModulePlayer = ({ mod, nextTitle }: { mod: Module; nextTitle: string | null }) => {
    const n = mod.n;
    const [done, setDone] = useState<Done>({});
    const [at, setAt] = useState<{ l: number; s: number } | null>(null);
    useEffect(() => {
        setDone(load());
        // After the account's copy is merged in, keep every step finished on either side.
        const again = () => setDone((d) => { const saved = load(); const out = { ...saved }; for (const k of Object.keys(d)) if (out[k] === undefined) out[k] = d[k]; return out; });
        window.addEventListener(SYNCED, again);
        return () => window.removeEventListener(SYNCED, again);
    }, []);

    const id = (l: number, s: number) => `m${n}.${l}.${s}`;
    const total = mod.lessons.reduce((a, l) => a + l.steps.length, 0);
    const finished = mod.lessons.reduce((a, l, li) => a + l.steps.filter((_, si) => done[id(li, si)]).length, 0);

    const mark = useMemo(() => (tries = 1) => {
        if (!at) return;
        const key = id(at.l, at.s);
        setDone((d) => { const before = d[key] === true ? 1 : (d[key] as number | undefined); if (before && before <= tries) return d; const next = { ...d, [key]: tries }; save(next); logDone(key, tries); return next; });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [at?.l, at?.s]);

    const next = () => {
        if (!at) return;
        const lesson = mod.lessons[at.l];
        if (at.s + 1 < lesson.steps.length) setAt({ l: at.l, s: at.s + 1 });
        else if (at.l + 1 < mod.lessons.length) setAt({ l: at.l + 1, s: 0 });
        else setAt(null);
        window.scrollTo({ top: 0 });
    };


    return (
        <div className="min-h-screen bg-black">
            <EduBar percent={null} />
            {!at ? (
                <div className="mx-auto max-w-5xl px-4 py-10 md:px-6 md:py-14">
                    <ModuleIntro n={n} title={mod.title} line={mod.line} color={MOD_COLOR[n - 1]} finished={finished} total={total} back={<Link href="/education/dashboard" className="text-sm text-white/45 hover:text-white">← Academy</Link>} />
                    <ol className="mt-12 grid gap-2.5">
                        {mod.lessons.map((l, li) => {
                            const d = l.steps.filter((_, si) => done[id(li, si)]).length;
                            return (
                                <li key={l.title}>
                                    <button type="button" onClick={() => setAt({ l: li, s: 0 })} className="group grid w-full grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-3 rounded-xl border border-white/10 bg-[#0a0b0e] px-4 py-5 text-left transition-colors hover:border-white/25">
                                        <span className="font-sans font-medium text-[12px] tabular-nums text-white/40">{String(li + 1).padStart(2, "0")}</span>
                                        <span><span className="block text-[17px] text-white">{l.title}</span><span className="mt-1 block text-[14px] text-white/50">{l.summary}</span>{l.steps.some((st) => st.kind === "lab" || (st.kind === "chart" && CHART_TASKS[st.scene])) && <span className="mt-2 inline-flex items-center gap-2 text-[12px]" style={{ color: MOD_COLOR[n - 1] }}><span className="h-1.5 w-1.5 rounded-full" style={{ background: MOD_COLOR[n - 1] }} />Practice on a real chart</span>}</span>
                                        <span className="text-[12px] tabular-nums" style={{ color: d === l.steps.length ? MOD_COLOR[n - 1] : "rgba(255,255,255,0.35)" }}>{d === l.steps.length ? "Done" : `${d}/${l.steps.length}`}</span>
                                    </button>
                                </li>
                            );
                        })}
                        {mod.locked?.map((l, k) => (
                            <li key={l.title} className="grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-3 rounded-xl border border-white/[0.06] px-4 py-5">
                                <span className="font-sans font-medium text-[12px] tabular-nums text-white/25">{String(mod.lessons.length + k + 1).padStart(2, "0")}</span>
                                <span><span className="block text-[17px] text-white/45">{l.title}</span><span className="mt-1 block text-[14px] text-white/30">{l.summary}</span></span>
                                <span className="text-[12px] text-white/35">Members</span>
                            </li>
                        ))}
                    </ol>
                    {mod.locked && mod.locked.length > 0 && (
                        <div className="mt-12 rounded-xl border border-white/15 p-6 md:p-8">
                            <p className="text-[11px] uppercase tracking-[0.14em] text-white/40">The second half of Module 1</p>
                            <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-white/75">Leverage and liquidation, risk and position size, fees and funding, the hours and the news, and your first full trade on a real chart. With the six modules that follow, it is part of the programme.</p>
                            <div className="mt-6"><BuyEducation back={`/education/module/${n}`} /></div>
                        </div>
                    )}
                    <div className="mt-12 flex flex-wrap items-center gap-6">
                        <button type="button" className={primary} onClick={() => { const li = mod.lessons.findIndex((l, i) => l.steps.some((_, si) => !done[id(i, si)])); setAt({ l: Math.max(0, li), s: 0 }); }}>
                            {finished ? (finished === total ? "Go through it again" : "Continue") : "Begin"} <span aria-hidden="true">→</span>
                        </button>
                        {nextTitle && <Link href={`/education/module/${n + 1}`} className={ghost}>Next: Module {n + 1} · {nextTitle} →</Link>}
                    </div>
                    <p className="mt-10 max-w-2xl text-xs leading-relaxed text-white/35">Progress is kept in this browser. Education teaches a method; it is not financial advice and promises no result.</p>
                </div>
            ) : (
                <Lesson mod={mod} at={at} setAt={setAt} done={done} id={id} onDone={mark} onNext={next} />
            )}
        </div>
    );
};

const Lesson = ({ mod, at, setAt, done, id, onDone, onNext }: { mod: Module; at: { l: number; s: number }; setAt: (v: { l: number; s: number } | null) => void; done: Done; id: (l: number, s: number) => string; onDone: Finish; onNext: () => void }) => {
    const lesson = mod.lessons[at.l];
    const step = lesson.steps[at.s];
    const ok = !!done[id(at.l, at.s)];
    const lastOfAll = at.l === mod.lessons.length - 1 && at.s === lesson.steps.length - 1;
    const color = MOD_COLOR[mod.n - 1] ?? UP;
    const doing = ["choice", "sort", "order", "quiz", "lab"].includes(step.kind) || (step.kind === "chart" && !!CHART_TASKS[step.scene]);
    return (
        <div className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-12" style={{ ["--mod" as string]: color }}>
            <style>{MOTION}</style>
            <div className="relative overflow-hidden rounded-2xl border border-white/10 px-5 py-5 md:px-7" style={{ background: `radial-gradient(90% 140% at 0% 0%, ${color}22, transparent 60%), #0a0b0e` }}>
                <div className="flex items-center justify-between gap-4">
                    <button type="button" onClick={() => setAt(null)} className={ghost}>← Module {mod.n} · {mod.title}</button>
                    <span className="text-xs tabular-nums text-white/45">Lesson {at.l + 1} of {mod.lessons.length} · step {at.s + 1} of {lesson.steps.length}</span>
                </div>
                <p className="mt-4 flex items-center gap-2 text-[12px] uppercase tracking-[0.14em]" style={{ color }}><span className="h-1.5 w-1.5 rounded-full" style={{ background: color, boxShadow: `0 0 10px ${color}` }} />{lesson.title}</p>
                <div className="mt-4 flex gap-1.5" aria-hidden="true">
                    {lesson.steps.map((_, i) => {
                        const fin = !!done[id(at.l, i)];
                        const cur = i === at.s;
                        return <span key={i} className="h-[4px] flex-1 rounded-full transition-all duration-500" style={{ background: fin ? color : cur ? `${color}88` : "rgba(255,255,255,0.12)", boxShadow: fin || cur ? `0 0 8px ${color}66` : "none" }} />;
                    })}
                </div>
            </div>

            <div key={`${at.l}.${at.s}`} className="lesson-in mt-8">
                <p className="flex items-center gap-3 text-[11px] uppercase tracking-[0.16em] text-white/40">{doing ? <span className="rounded-full border px-2 py-0.5 text-[10px] tracking-[0.12em]" style={{ borderColor: `${color}66`, color }}>Your turn</span> : <span>Read</span>}</p>
                <p role="heading" aria-level={2} className="mt-3 font-logo text-[30px] font-extralight leading-tight tracking-[-0.01em] text-white md:text-[40px]">{step.title}</p>
                <div className="mt-7">
                    <StepBody step={step} onDone={onDone} mod={mod} done={done} />
                </div>
            </div>

            <div className="mt-12 flex items-center justify-between border-t border-white/10 pt-6 pb-24 md:pb-0">
                <button type="button" disabled={at.l === 0 && at.s === 0} onClick={() => setAt(at.s > 0 ? { l: at.l, s: at.s - 1 } : { l: at.l - 1, s: mod.lessons[at.l - 1].steps.length - 1 })} className={ghost}>← Back</button>
                <div className="flex items-center gap-4">
                    {!ok && doing && <span className="hidden text-[12.5px] text-white/40 sm:inline">Answer to continue</span>}
                    <button type="button" disabled={!ok} onClick={onNext} className={primary} style={ok ? { boxShadow: `0 0 28px ${color}55` } : undefined}>{lastOfAll ? "Finish the module" : at.s === lesson.steps.length - 1 ? "Next lesson" : "Continue"} <span aria-hidden="true">→</span></button>
                </div>
            </div>
        </div>
    );
};

export default ModulePlayer;
