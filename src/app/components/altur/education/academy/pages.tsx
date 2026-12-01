"use client";

// Skills Lab, Learning Passport, Weekly report, Library and Practice journal, in the Academy's
// shared visual language. Every figure is passed in from academy.tsx and comes from what this
// student really did; the learning logic stays there. Simulated trades are always labelled as practice.

import { useState } from "react";
import Link from "next/link";
import { MOD_COLOR } from "./home";
import { DOWN, Hero, INTRO_COLOR, label, Motion, Panel, Ring, Section, UP, useGrow } from "./ui";
import type { JournalEntry, PracticeAccount } from "@/utils/education-progress";
import { SCENARIOS } from "@/utils/education-chart-data";

// The market a simulated trade was taken on, from its chart id.
const marketOf = (id: string) => SCENARIOS.find((x) => x.id === id)?.asset.name ?? "Practice chart";

type Ex = { id: string; title: string; where: string; href: string; tries: number | null };
type Skill = { name: string; what: string; where: string; exercises: Ex[]; locked: boolean };
export type SkillState = { s: Skill; st: [string, string] };
type Next = { tag: string; color: string; title: string; sub: string; href: string } | null;
type Recap = { learned: string[]; terms: [string, string][] };
export type RecapCard = { key: string; where: string; title: string; r: Recap; done: boolean; color: string };

// The colour of the part of the programme a skill belongs to.
const colorOf = (where: string) => {
    const m = where.match(/^Module (\d)/);
    return m ? MOD_COLOR[Number(m[1]) - 1] : INTRO_COLOR;
};
const tryColor = (t: number | null) => (t === null ? "rgba(255,255,255,0.3)" : t === 1 ? UP : t >= 3 ? DOWN : "rgba(255,255,255,0.65)");
const tryWord = (t: number | null) => (t === null ? "not done" : t === 1 ? "first time" : t >= 3 ? "answer shown" : "second try");
const Mark = ({ t }: { t: number | null }) => (
    <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px]" style={{ borderColor: tryColor(t), color: tryColor(t), background: t === 1 ? `${UP}1a` : "transparent" }}>
        {t === null ? "" : t === 1 ? "✓" : "↺"}
    </span>
);
const Chip = ({ st }: { st: [string, string] }) => (
    <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.1em]" style={{ borderColor: `${st[1]}55`, color: st[1] }}>
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: st[1] }} />{st[0]}
    </span>
);
const Bar = ({ p, c }: { p: number; c: string }) => {
    const g = useGrow(p);
    return <span className="block h-[4px] overflow-hidden rounded-full bg-white/10"><span className="ac-grow block h-full rounded-full" style={{ width: `${g}%`, background: c, boxShadow: `0 0 8px ${c}` }} /></span>;
};
const Stat = ({ k, v, s, c }: { k: string; v: string; s?: string; c?: string }) => (
    <Panel color={c}>
        <p className={label}>{k}</p>
        <p className="mt-3 font-logo text-[34px] font-extralight leading-none tabular-nums text-white">{v}</p>
        {s && <p className="mt-2 text-[11.5px] text-white/40">{s}</p>}
    </Panel>
);
const doneOf = (s: Skill) => s.exercises.filter((e) => e.tries !== null).length;

// ------------------------------------------------------------------ Skills Lab
const FILTERS = ["All", "To revise", "In progress", "Not started", "Demonstrated"] as const;

export function Lab({ states, account, tradeLink }: { states: SkillState[]; account: PracticeAccount; tradeLink: string }) {
    const [f, setF] = useState<(typeof FILTERS)[number]>("All");
    const all = states.flatMap((x) => x.s.exercises);
    const done = all.filter((e) => e.tries !== null).length;
    const shown = states.filter((x) => f === "All" || x.st[0] === f);
    const start = account.start ?? 5000;
    return (
        <div className="space-y-12">
            <Motion />
            <Hero id="lab-glow" k="Skills Lab" title="Practise any time. No real money." sub="Every exercise you can open, grouped by skill, with your result. Open one to do it again." color={UP}>
                <div className="flex items-center gap-4">
                    <Ring p={all.length ? (done / all.length) * 100 : 0} c={UP} size={96} stroke={6}><span className="font-logo text-[22px] font-extralight tabular-nums">{all.length ? Math.round((done / all.length) * 100) : 0}%</span></Ring>
                    <p className="text-[12.5px] leading-relaxed text-white/55"><span className="text-white">{done}</span> of {all.length}<br />exercises done</p>
                </div>
            </Hero>

            <a href={tradeLink} className="group block">
                <Panel color={UP} className="transition-colors group-hover:border-white/25">
                    <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
                        <div>
                            <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em]" style={{ color: UP }}><span className="h-1.5 w-1.5 rounded-full" style={{ background: UP, boxShadow: `0 0 8px ${UP}` }} />Practice account · simulated</p>
                            <p className="mt-3 font-logo text-[26px] font-extralight text-white md:text-[30px]">Full simulated trade</p>
                            <p className="mt-1.5 text-[13.5px] text-white/55">A real historical chart, your direction, stop, target and leverage. Then the review.</p>
                        </div>
                        <div className="flex items-center gap-8">
                            <div><p className={label}>Practice balance</p><p className="mt-2 font-logo text-[26px] font-extralight tabular-nums text-white">${Math.round(account.balance).toLocaleString("en-US")}</p><p className="text-[11px] text-white/40">started at ${start.toLocaleString("en-US")}</p></div>
                            <div><p className={label}>Taken</p><p className="mt-2 font-logo text-[26px] font-extralight tabular-nums text-white">{account.trades}</p><p className="text-[11px] text-white/40">simulated trade{account.trades === 1 ? "" : "s"}</p></div>
                            <span className="hidden h-11 w-11 items-center justify-center rounded-full bg-white text-black transition-transform group-hover:translate-x-1 md:flex">→</span>
                        </div>
                    </div>
                </Panel>
            </a>

            <div>
                <Section k="By skill" title="Your exercises" right={
                    <div role="group" aria-label="Filter skills" className="flex flex-wrap gap-1.5">
                        {FILTERS.map((x) => {
                            const n = x === "All" ? states.length : states.filter((s) => s.st[0] === x).length;
                            return <button key={x} type="button" aria-pressed={f === x} onClick={() => setF(x)} className={`rounded-full border px-3 py-1.5 text-[12px] transition-colors ${f === x ? "border-white bg-white text-black" : "border-white/15 text-white/60 hover:text-white"}`}>{x} <span className="tabular-nums opacity-60">{n}</span></button>;
                        })}
                    </div>
                } />
                {shown.length ? (
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {shown.map(({ s, st }, i) => {
                            const c = colorOf(s.where);
                            const d = doneOf(s);
                            return (
                                <div key={s.name} className="ac-rise" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
                                    <Panel color={c} className="h-full">
                                        <p className="text-[11px] text-white/40" style={{ color: c }}>{s.where}</p>
                                        <div className="mt-1.5 flex items-start justify-between gap-3"><p className="text-[16px] text-white">{s.name}</p><Chip st={st} /></div>
                                        {s.exercises.length ? (
                                            <>
                                                <div className="mt-4 flex items-center gap-3"><span className="flex-1"><Bar p={(d / s.exercises.length) * 100} c={c} /></span><span className="text-[11.5px] tabular-nums text-white/45">{d}/{s.exercises.length}</span></div>
                                                <ul className="mt-4 space-y-0.5">
                                                    {s.exercises.slice(0, 5).map((e) => <li key={e.id}><Link href={e.href} className="flex items-center gap-3 rounded-md px-1.5 py-1.5 text-[13px] text-white/65 transition-colors hover:bg-white/[0.04] hover:text-white"><Mark t={e.tries} /><span className="truncate">{e.title}</span><span className="sr-only">, {tryWord(e.tries)}</span></Link></li>)}
                                                </ul>
                                                {s.exercises.length > 5 && (
                                                    <details className="group">
                                                        <summary className="cursor-pointer list-none px-1.5 pt-1 text-[12px] text-white/40 hover:text-white"><span className="group-open:hidden">+{s.exercises.length - 5} more</span><span className="hidden group-open:inline">Show less</span></summary>
                                                        <ul className="space-y-0.5">{s.exercises.slice(5).map((e) => <li key={e.id}><Link href={e.href} className="flex items-center gap-3 rounded-md px-1.5 py-1.5 text-[13px] text-white/65 hover:bg-white/[0.04] hover:text-white"><Mark t={e.tries} /><span className="truncate">{e.title}</span></Link></li>)}</ul>
                                                    </details>
                                                )}
                                            </>
                                        ) : <p className="mt-4 text-[12.5px] text-white/40">Opens with the programme.</p>}
                                    </Panel>
                                </div>
                            );
                        })}
                    </div>
                ) : <Panel><p className="text-[14px] text-white/50">No skill is in this state right now.</p></Panel>}
                <p className="mt-5 flex flex-wrap items-center gap-5 text-[11.5px] text-white/40"><span className="flex items-center gap-2"><Mark t={1} />first time</span><span className="flex items-center gap-2"><Mark t={2} />second try or answer shown</span><span className="flex items-center gap-2"><Mark t={null} />not done</span></p>
            </div>
        </div>
    );
}

// ------------------------------------------------------------------ Learning Passport
export function Passport({ states }: { states: SkillState[] }) {
    const shown = states.filter((x) => x.st[0] === "Demonstrated").length;
    const groups = [
        ["Introduction", states.filter((x) => x.s.where.startsWith("Introduction"))],
        ["Module 1 · The trader's toolkit", states.filter((x) => x.s.where.startsWith("Module 1"))],
        ["Modules 2 to 7", states.filter((x) => /^Module [2-7]/.test(x.s.where))],
    ] as const;
    return (
        <div className="space-y-12">
            <Motion />
            <Hero id="pass-glow" k="Learning Passport" title="The skills you have shown in practice." sub="A skill counts once you have done all of its exercises and got most of them right the first time. Reading a lesson is not enough: only practice counts." color={MOD_COLOR[1]} accent={UP}>
                <div className="flex items-center gap-4">
                    <Ring p={states.length ? (shown / states.length) * 100 : 0} c={UP} size={96} stroke={6}><span className="font-logo text-[22px] font-extralight tabular-nums">{shown}<span className="text-white/40">/{states.length}</span></span></Ring>
                    <p className="text-[12.5px] leading-relaxed text-white/55">skills<br />demonstrated</p>
                </div>
            </Hero>
            {groups.map(([title, list]) => list.length > 0 && (
                <div key={title}>
                    <Section k={`${list.filter((x) => x.st[0] === "Demonstrated").length} of ${list.length} demonstrated`} title={title} />
                    <div className="space-y-3">
                        {list.map(({ s, st }) => {
                            const c = colorOf(s.where);
                            const d = doneOf(s);
                            const muted = st[0] === "Members" || st[0] === "Not started";
                            return (
                                <details key={s.name} className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#0a0b0e] open:border-white/20">
                                    <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px]" style={{ background: c, opacity: muted ? 0.35 : 1 }} />
                                    <summary className="grid cursor-pointer list-none gap-3 px-5 py-4 md:grid-cols-[1.4fr_1fr_8rem_auto] md:items-center md:px-6">
                                        <span><span className={`block text-[15.5px] ${muted ? "text-white/55" : "text-white"}`}>{s.name}</span><span className="text-[12px] text-white/40">{s.where}</span></span>
                                        <span className="flex items-center gap-3">{s.exercises.length ? <><span className="flex-1"><Bar p={(d / s.exercises.length) * 100} c={c} /></span><span className="text-[11.5px] tabular-nums text-white/45">{d}/{s.exercises.length}</span></> : <span className="text-[12px] text-white/35">Opens with the programme</span>}</span>
                                        <span className="md:text-right"><Chip st={st} /></span>
                                        <span aria-hidden="true" className="hidden text-white/40 transition-transform group-open:rotate-90 md:block">›</span>
                                    </summary>
                                    <div className="border-t border-white/[0.06] px-5 pb-5 pt-4 md:px-6">
                                        <p className="text-[13.5px] text-white/65">{s.what}</p>
                                        {s.exercises.length > 0 && (
                                            <ul className="mt-4 grid gap-x-8 gap-y-0.5 sm:grid-cols-2">
                                                {s.exercises.map((e) => <li key={e.id}><Link href={e.href} className="flex items-center gap-3 rounded-md px-1.5 py-1.5 text-[13px] text-white/70 hover:bg-white/[0.04] hover:text-white"><Mark t={e.tries} /><span className="flex-1 truncate">{e.title}</span><span className="text-[11.5px]" style={{ color: tryColor(e.tries) }}>{tryWord(e.tries)}</span></Link></li>)}
                                            </ul>
                                        )}
                                    </div>
                                </details>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
}

// ------------------------------------------------------------------ Weekly report
export function Report({ range, since, count, time, firstRate, studyDays, week, hm, states, revise, next }: {
    range: string; since: string; count: number; time: number; firstRate: string; studyDays: number;
    week: { day: string; secs: number }[]; hm: (s: number) => string; states: SkillState[]; revise: SkillState[]; next: Next;
}) {
    const max = Math.max(60, ...week.map((d) => d.secs));
    const strong = states.filter((x) => x.st[0] === "Demonstrated");
    return (
        <div className="space-y-12">
            <Motion />
            <Hero id="rep-glow" k={`Weekly report · ${range}`} title="Your week, from what you did." sub={since} color={MOD_COLOR[2]} accent={UP} />
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <Stat k="Activities done" v={String(count)} />
                <Stat k="Active time" v={hm(time)} />
                <Stat k="Right first time" v={firstRate} c={UP} />
                <Stat k="Study days" v={`${studyDays}`} s="of the last 7" />
            </div>
            <Panel>
                <Section k="Last 7 days" title="Study time" sub="Counted while a lesson or exercise is open. Breaks are normal." />
                <div className="flex h-40 items-end gap-3">
                    {week.map((d) => <Col key={d.day} d={d} max={max} hm={hm} />)}
                </div>
            </Panel>
            <div className="grid gap-4 md:grid-cols-2">
                <Panel color={UP}><p className="text-[12px] uppercase tracking-[0.14em]" style={{ color: UP }}>Strong</p><p className="mt-3 text-[14.5px] leading-relaxed text-white/75">{strong.map((x) => x.s.name).join(", ") || "Nothing demonstrated yet."}</p></Panel>
                <Panel color={DOWN}><p className="text-[12px] uppercase tracking-[0.14em]" style={{ color: DOWN }}>To revise</p><p className="mt-3 text-[14.5px] leading-relaxed text-white/75">{revise.map((x) => x.s.name).join(", ") || "Nothing to revise."}</p></Panel>
            </div>
            <NextCard next={next} />
        </div>
    );
}
const Col = ({ d, max, hm }: { d: { day: string; secs: number }; max: number; hm: (s: number) => string }) => {
    const h = useGrow((d.secs / max) * 100);
    return (
        <div className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className="text-[10.5px] tabular-nums text-white/40">{d.secs >= 60 ? hm(d.secs) : ""}</span>
            <span className="ac-grow w-full max-w-[44px] rounded-t-md" style={{ height: `${d.secs ? Math.max(3, h) : 2}%`, background: d.secs ? `linear-gradient(to top, ${UP}33, ${UP})` : "rgba(255,255,255,0.08)", boxShadow: d.secs ? `0 0 12px ${UP}55` : undefined }} />
            <span className="text-[11px] text-white/45">{d.day}</span>
        </div>
    );
};
const NextCard = ({ next }: { next: Next }) => next ? (
    <Link href={next.href} className="group block">
        <Panel color={next.color} className="transition-colors group-hover:border-white/25">
            <div className="flex items-center justify-between gap-6">
                <div><p className="text-[11px] uppercase tracking-[0.14em]" style={{ color: next.color }}>Next · {next.tag}</p><p className="mt-2 text-[17px] text-white">{next.title}</p><p className="mt-1 text-[13px] text-white/50">{next.sub}</p></div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform group-hover:translate-x-1">→</span>
            </div>
        </Panel>
    </Link>
) : <Panel><p className={label}>Next</p><p className="mt-2 text-[15px] text-white">You are up to date.</p></Panel>;

// ------------------------------------------------------------------ Library
export function Library({ cards }: { cards: RecapCard[] }) {
    const [term, setTerm] = useState("");
    const q = term.trim().toLowerCase();
    const hits = q ? cards.flatMap((c) => c.r.terms.filter((t) => (t[0] + t[1]).toLowerCase().includes(q)).map((t) => ({ t, c }))) : [];
    const studied = cards.filter((c) => c.done).length;
    return (
        <div className="space-y-12">
            <Motion />
            <Hero id="lib-glow" k="Library" title="Your recaps and definitions." sub="The recap of each lesson you can open, and every term, searchable. A recap is marked studied once you finished the lesson." color={MOD_COLOR[5]} accent={UP}>
                <div className="flex items-center gap-4">
                    <Ring p={cards.length ? (studied / cards.length) * 100 : 0} c={MOD_COLOR[5]} size={96} stroke={6}><span className="font-logo text-[22px] font-extralight tabular-nums">{studied}<span className="text-white/40">/{cards.length}</span></span></Ring>
                    <p className="text-[12.5px] leading-relaxed text-white/55">recaps<br />studied</p>
                </div>
            </Hero>
            <div>
                <label className="relative block max-w-xl">
                    <span className="sr-only">Search a term</span>
                    <span aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/40">⌕</span>
                    <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search a term: spread, drawdown, liquidation…" className="w-full rounded-xl border border-white/15 bg-[#0a0b0e] py-3.5 pl-10 pr-4 text-[14px] text-white placeholder:text-white/35 focus:border-[#4DD0E1] focus:outline-none" />
                </label>
                {q && <p className="mt-3 text-[12px] text-white/40">{hits.length} result{hits.length === 1 ? "" : "s"}</p>}
            </div>
            {q ? (
                hits.length ? (
                    <div className="grid gap-3 md:grid-cols-2">
                        {hits.map(({ t, c }) => (
                            <Panel key={c.key + t[0]} color={c.color}><p className="text-[15px] text-white">{t[0]}</p><p className="mt-1.5 text-[13.5px] leading-relaxed text-white/60">{t[1]}</p><p className="mt-3 text-[11.5px]" style={{ color: c.color }}>{c.where} · {c.title}</p></Panel>
                        ))}
                    </div>
                ) : <Panel><p className="text-[14px] text-white/50">No term matches “{term}” in the lessons you can open.</p></Panel>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {cards.map((x) => (
                        <details key={x.key} className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#0a0b0e] p-5 open:border-white/20 md:p-6">
                            <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(110% 90% at 100% 0%, ${x.color}14, transparent 60%)` }} />
                            <summary className="relative cursor-pointer list-none">
                                <span className="flex items-center gap-2 text-[11.5px]" style={{ color: x.color }}><span className="h-1.5 w-1.5 rounded-full" style={{ background: x.color }} />{x.where}{x.done && <span className="ml-auto rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-[0.1em]" style={{ borderColor: `${UP}55`, color: UP }}>studied</span>}</span>
                                <span className="mt-2 flex items-center justify-between gap-3"><span className="text-[16px] text-white">{x.title}</span><span aria-hidden="true" className="text-white/40 transition-transform group-open:rotate-90">›</span></span>
                                <span className="mt-1 block text-[12px] text-white/40">{x.r.learned.length} points · {x.r.terms.length} terms</span>
                            </summary>
                            <div className="relative mt-4 border-t border-white/[0.06] pt-4">
                                <ul className="space-y-2">{x.r.learned.map((l) => <li key={l} className="flex gap-2.5 text-[13.5px] text-white/70"><span style={{ color: x.color }}>—</span>{l}</li>)}</ul>
                                <dl className="mt-5 grid gap-2">{x.r.terms.map(([k, v]) => <div key={k} className="rounded-lg bg-white/[0.03] px-3 py-2.5"><dt className="text-[13px] text-white">{k}</dt><dd className="mt-0.5 text-[12.5px] text-white/55">{v}</dd></div>)}</dl>
                            </div>
                        </details>
                    ))}
                </div>
            )}
        </div>
    );
}

// ------------------------------------------------------------------ Practice journal
export function Journal({ account, journal, tradeLink }: { account: PracticeAccount; journal: JournalEntry[]; tradeLink: string }) {
    const start = account.start ?? 5000;
    const change = account.balance - start;
    return (
        <div className="space-y-12">
            <Motion />
            <Hero id="jr-glow" k="Practice journal · simulated" title="Your simulated trades and reviews." sub="Every trade here was taken on the practice account, on real historical charts. No real money, and nothing here is mixed with a real trading history." color={MOD_COLOR[4]} accent={UP}>
                <span className="inline-flex items-center gap-2 self-start rounded-full border border-white/15 px-3 py-1.5 text-[11.5px] text-white/60"><span className="h-1.5 w-1.5 rounded-full bg-white/60" />Practice account</span>
            </Hero>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <Stat k="Practice balance" v={`$${Math.round(account.balance).toLocaleString("en-US")}`} s={`started at $${start.toLocaleString("en-US")}${account.trades ? ` · ${change >= 0 ? "+" : "−"}$${Math.abs(Math.round(change)).toLocaleString("en-US")}` : ""}`} c={account.trades ? (change >= 0 ? UP : DOWN) : undefined} />
                <Stat k="Simulated trades" v={String(account.trades)} />
                <Stat k="Winning" v={String(account.wins)} s={account.trades ? `${Math.round((account.wins / account.trades) * 100)}% of trades` : undefined} />
                <Stat k="Reviewed" v={String(journal.length)} />
            </div>
            {journal.length > 0 && <JournalOverview journal={journal} />}
            <div>
                <Section k="Reviews" title="Each trade, with your reasons" right={<a href={tradeLink} className="rounded-md bg-white px-4 py-2.5 text-[13px] font-medium text-black transition-colors hover:bg-white/85">Take a simulated trade →</a>} />
                {journal.length ? (
                    <div className="space-y-3">
                        {journal.map((j) => {
                            const c = j.side === "long" ? UP : j.side === "short" ? DOWN : "rgba(255,255,255,0.5)";
                            return (
                                <details key={j.id} className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#0a0b0e] open:border-white/20">
                                    <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px]" style={{ background: c }} />
                                    <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-3 px-5 py-4 md:grid-cols-[6rem_1fr_9rem_7rem] md:px-6">
                                        <span className="text-[12px] text-white/45">{new Date(j.at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span>
                                        <span className="text-[14.5px] text-white">{marketOf(j.scenario)} · <span style={{ color: c }}>{j.side}</span> · {j.leverage}×</span>
                                        <span className="hidden text-[12.5px] text-white/50 md:inline">{j.result}</span>
                                        <span className="text-right font-logo text-[18px] font-extralight tabular-nums" style={{ color: j.net > 0 ? UP : j.net < 0 ? DOWN : undefined }}>{j.net >= 0 ? "+" : "−"}${Math.abs(j.net).toFixed(2)}</span>
                                    </summary>
                                    <div className="grid gap-3 border-t border-white/[0.06] px-5 pb-5 pt-4 md:grid-cols-4 md:px-6">
                                        {([["Plan", `Entry ${j.entry ?? "—"} · Stop ${j.stop ?? "—"} · Target ${j.target ?? "—"}`], ["Why", j.reason], ["Again?", j.again], ["Note", j.note]] as const).map(([k, v]) => (
                                            <div key={k} className="rounded-lg bg-white/[0.03] px-3 py-2.5"><p className="text-[11px] uppercase tracking-[0.12em] text-white/40">{k}</p><p className="mt-1 text-[13px] text-white/75">{v || "—"}</p></div>
                                        ))}
                                    </div>
                                </details>
                            );
                        })}
                    </div>
                ) : (
                    <Panel color={MOD_COLOR[4]}><p className="text-[15px] text-white">No reviewed trade yet.</p><p className="mt-1.5 text-[13.5px] text-white/50">Take a simulated trade, then answer the review questions. It appears here.</p></Panel>
                )}
            </div>
        </div>
    );
}

// What the reviewed simulated trades add up to. Only trades the student reviewed are counted,
// so this curve is labelled as such and never presented as the practice balance.
function JournalOverview({ journal }: { journal: JournalEntry[] }) {
    const list = [...journal].sort((a, b) => a.at - b.at);
    let run = 0;
    const pts = [0, ...list.map((j) => (run += j.net))];
    const lo = Math.min(...pts), hi = Math.max(...pts);
    const W = 560, H = 160, pad = 12;
    const x = (i: number) => (i / Math.max(1, pts.length - 1)) * W;
    const y = (v: number) => pad + (1 - (v - lo) / (hi - lo || 1)) * (H - 2 * pad);
    const d = pts.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
    const end = pts[pts.length - 1];
    const tone = end > 0 ? UP : end < 0 ? DOWN : "rgba(255,255,255,0.7)";
    const longs = list.filter((j) => j.side === "long"), shorts = list.filter((j) => j.side === "short");
    const won = list.filter((j) => j.net > 0).length;
    const best = list.reduce((a, b) => (b.net > a.net ? b : a), list[0]);
    const worst = list.reduce((a, b) => (b.net < a.net ? b : a), list[0]);
    const usd = (v: number) => `${v >= 0 ? "+" : "−"}$${Math.abs(v).toFixed(2)}`;
    return (
        <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
            <Panel>
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div><p className={label}>Reviewed simulated trades · cumulative</p><p className="mt-2 font-logo text-[30px] font-extralight tabular-nums" style={{ color: tone }}>{usd(end)}</p></div>
                    <p className="text-[11.5px] text-white/40">{list.length} reviewed trade{list.length === 1 ? "" : "s"} · practice account</p>
                </div>
                <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="mt-4 h-40 w-full" role="img" aria-label="Cumulative result of reviewed simulated trades">
                    <defs><linearGradient id="jo-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={tone} stopOpacity=".18" /><stop offset="1" stopColor={tone} stopOpacity="0" /></linearGradient></defs>
                    <line x1={0} x2={W} y1={y(0)} y2={y(0)} stroke="#fff" strokeOpacity={0.12} strokeDasharray="3 4" />
                    <path d={`${d} L${W} ${H} L0 ${H} Z`} fill="url(#jo-fill)" />
                    <path d={d} fill="none" stroke={tone} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
                </svg>
            </Panel>
            <Panel>
                <p className={label}>Your simulated trades</p>
                <div className="mt-4 space-y-3 text-[13.5px]">
                    <Line k="Won / reviewed" v={`${won} / ${list.length}`} />
                    <Line k="Long trades" v={longs.length ? `${longs.length} · ${usd(longs.reduce((a, j) => a + j.net, 0))}` : "none yet"} />
                    <Line k="Short trades" v={shorts.length ? `${shorts.length} · ${usd(shorts.reduce((a, j) => a + j.net, 0))}` : "none yet"} />
                    {list.length > 1 && <Line k="Best" v={`${marketOf(best.scenario)} · ${usd(best.net)}`} c={best.net > 0 ? UP : undefined} />}
                    {list.length > 1 && <Line k="Hardest" v={`${marketOf(worst.scenario)} · ${usd(worst.net)}`} c={worst.net < 0 ? DOWN : undefined} />}
                </div>
            </Panel>
        </div>
    );
}
const Line = ({ k, v, c }: { k: string; v: string; c?: string }) => (
    <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.06] pb-2.5 last:border-b-0"><span className="text-white/50">{k}</span><span className="truncate text-right tabular-nums text-white/85" style={c ? { color: c } : undefined}>{v}</span></div>
);
