"use client";

import { useDemoTrade } from "./demo-trade";
import { useClientPreview } from "@/utils/client-preview";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import WorkspaceShell from "./workspace-shell";
import { useSessions } from "./os/sessions";
import { THEMES } from "./os/design";
import PrivacyToggle from "./os/privacy-toggle";
import { Chart } from "@/app/components/altur/journal/journal-studio";
import { WeekBrace } from "@/app/components/altur/journal/week-brace";
import Sparkline, { useCloses } from "@/app/components/altur/cmd/sparkline";
import type { ClosedTrade } from "@/utils/bybit";
import { computeJournalStats } from "@/utils/journal-stats";
import { analyse } from "@/utils/journal-analytics";
import { useNews, useTickers } from "@/utils/use-market-intel";
import { useTheme } from "@/utils/use-theme";
import { HOME_MARKET_CHOICES, MASK, useActiveTrade, useHomeMarkets, useImports, usePrivacy, useRecordedTrades, useTimezone, useTradeReviews, useWorkspaceSettings, type HomeMarkets } from "@/utils/workspace-store";

// Home: the trader's realised results and curve, the one next action, the
// state of their discipline, and, if they want it, a market watch. Real data
// only; the demo passes its sample trades and the bar on top marks it as a demo.
// Written like the Journal: same type, same figures, same weeks, no cards.

let HIDE = false;
const money = (value: number) => (HIDE ? `${value < 0 ? "−" : "+"}${MASK}` : `${value < 0 ? "−" : "+"}$${Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
const whole = (value: number) => (HIDE ? `${value < 0 ? "−" : "+"}${MASK}` : `${value < 0 ? "−" : "+"}$${Math.abs(value).toLocaleString("en-US", { maximumFractionDigits: 0 })}`);
const compact = (value: number) => {
    const a = Math.abs(value);
    return HIDE ? `${value < 0 ? "−" : "+"}$••` : `${value < 0 ? "−" : "+"}$${a >= 1000 ? `${(a / 1000).toFixed(1)}K` : a.toFixed(0)}`;
};
const tone = (value: number) => (value > 0 ? "text-[var(--j-up)]" : value < 0 ? "text-[var(--j-dn)]" : "text-[var(--j-mu)]");
const quiet = "text-[var(--j-mu)] transition-colors hover:text-[var(--j-ink)]";
const pick = (on: boolean) => (on ? "text-[var(--j-ink)]" : "text-[var(--j-fa)] transition-colors hover:text-[var(--j-ink)]");
const FIGURE = { fontFamily: "var(--font-logo), var(--font-sans), sans-serif", fontVariantNumeric: "normal", fontFeatureSettings: '"tnum" 0' } as const;
const DAY = 86400000;
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// Days are counted in UTC, as in the Journal.
const dayStart = (at: number) => Math.floor(at / DAY) * DAY;

const RANGES = [
    ["1M", 30],
    ["3M", 91],
    ["6M", 182],
    ["All", Infinity],
] as const;
const SESSIONS = [
    { name: "Asia", from: 0, to: 8 },
    { name: "London", from: 7, to: 16 },
    { name: "New York", from: 13, to: 21 },
];
const nameOf = (symbol: string) => symbol.replace(/USDT$/, "");

// The hour in the trader's chosen timezone ("local" follows the device).
const hourIn = (timezone: string) => {
    try {
        return Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: timezone === "local" ? undefined : timezone }).format(new Date()));
    } catch {
        return new Date().getHours();
    }
};

const Market = ({ symbol, price, change, expanded }: { symbol: string; price?: number; change?: number; expanded: boolean }) => {
    const closes = useCloses(expanded ? symbol : "");
    return (
        <div className="flex items-center gap-3">
            <div className={expanded ? "min-w-[104px]" : ""}>
                <p className="text-[12.5px] text-[var(--j-mu)]">{nameOf(symbol)}</p>
                <p className="mt-0.5 font-mono text-[15px]">
                    {price !== undefined ? `$${price.toLocaleString("en-US", { maximumFractionDigits: price > 1000 ? 0 : price > 1 ? 2 : 4 })}` : "…"}
                    {change !== undefined && <span className={`ml-2 text-[12px] ${tone(change)}`}>{`${change >= 0 ? "+" : ""}${change.toFixed(2)}%`}</span>}
                </p>
            </div>
            {expanded && <Sparkline values={closes} />}
        </div>
    );
};

// Choosing what the market watch shows: which markets, their order, and the view.
const MarketEditor = ({ value, onChange, onClose }: { value: HomeMarkets; onChange: (next: HomeMarkets) => void; onClose: () => void }) => {
    const move = (i: number, by: number) => {
        const list = [...value.symbols];
        [list[i], list[i + by]] = [list[i + by], list[i]];
        onChange({ ...value, symbols: list });
    };
    const others = HOME_MARKET_CHOICES.filter((s) => !value.symbols.includes(s));
    return (
        <div className="mt-4 grid gap-5 border-t border-[var(--j-line)] pt-4 text-[13px] md:grid-cols-[minmax(0,1fr)_auto]">
            <div>
                <p className="text-[var(--j-mu)]">Shown, in this order</p>
                <ul className="mt-2 space-y-1">
                    {value.symbols.map((s, i) => (
                        <li key={s} className="flex max-w-xs items-center justify-between gap-3 rounded-md bg-[var(--j-s2)] px-3 py-1.5">
                            <span className="font-mono">{nameOf(s)}</span>
                            <span className="flex gap-1">
                                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${nameOf(s)} up`} className={`px-1.5 disabled:opacity-30 ${quiet}`}>↑</button>
                                <button type="button" disabled={i === value.symbols.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${nameOf(s)} down`} className={`px-1.5 disabled:opacity-30 ${quiet}`}>↓</button>
                                <button type="button" disabled={value.symbols.length === 1} onClick={() => onChange({ ...value, symbols: value.symbols.filter((x) => x !== s) })} aria-label={`Remove ${nameOf(s)}`} className={`px-1.5 disabled:opacity-30 ${quiet}`}>×</button>
                            </span>
                        </li>
                    ))}
                </ul>
                {others.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <span className="text-[var(--j-mu)]">Add</span>
                        {others.map((s) => (
                            <button key={s} type="button" onClick={() => onChange({ ...value, symbols: [...value.symbols, s] })} className="px-1.5 py-1 text-[var(--j-mu)] transition-colors hover:text-[var(--j-ink)]">
                                + {nameOf(s)}
                            </button>
                        ))}
                    </div>
                )}
            </div>
            <div className="flex flex-col items-start gap-3">
                <span className="flex gap-4" role="group" aria-label="Market view">
                    {(["compact", "expanded"] as const).map((v) => (
                        <button key={v} type="button" aria-pressed={value.view === v} onClick={() => onChange({ ...value, view: v })} className={`capitalize ${pick(value.view === v)}`}>
                            {v}
                        </button>
                    ))}
                </span>
                <button type="button" onClick={() => onChange({ ...value, show: false })} className={quiet}>
                    Hide the market watch
                </button>
                <button type="button" onClick={onClose} className="rounded-lg bg-[var(--j-active)] px-3 py-1.5 text-[var(--j-activeink)]">
                    Done
                </button>
            </div>
        </div>
    );
};

// demoTrades: the sample trades of the demo. Without them, the trader's own journal.
const WorkspaceHome = ({ demoTrades, loading = false }: { demoTrades?: ClosedTrade[]; loading?: boolean }) => {
    const demo = demoTrades !== undefined;
    const [theme, setTheme] = useTheme();
    const [hidden] = usePrivacy();
    HIDE = hidden;
    const [settings] = useWorkspaceSettings();
    const [timezone] = useTimezone();
    const [markets, setMarkets] = useHomeMarkets();
    const [editing, setEditing] = useState(false);
    const [recorded] = useRecordedTrades();
    const [imports] = useImports();
    const [reviews] = useTradeReviews();
    const [stored] = useActiveTrade();
    const demoTrade = useDemoTrade();
    const active = demo ? demoTrade : stored;
    const tickers = useTickers();
    const news = useNews("crypto");
    const { rows, now } = useSessions();
    const [range, setRange] = useState<(typeof RANGES)[number][0]>("All");
    const [hour, setHour] = useState<number | null>(null);
    useEffect(() => setHour(hourIn(timezone)), [timezone, now]);

    const all = useMemo(() => (demoTrades ? [...demoTrades] : [...recorded, ...Object.values(imports).flatMap((item) => item.trades)]).sort((a, b) => a.closedAt - b.closedAt), [demoTrades, recorded, imports]);
    const days = RANGES.find(([id]) => id === range)![1];
    const trades = useMemo(() => (days === Infinity ? all : all.filter((trade) => trade.closedAt >= Date.now() - days * 86400000)), [all, days]);
    const stats = useMemo(() => computeJournalStats(trades), [trades]);
    const data = useMemo(() => analyse(all, demo ? {} : reviews), [all, reviews, demo]);
    const months = useMemo(() => {
        const out = new Map<string, number>();
        for (const trade of all) {
            const d = new Date(trade.closedAt);
            const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
            out.set(key, (out.get(key) ?? 0) + trade.profitLoss);
        }
        return [...out.entries()].slice(-4).map(([key, value]) => ({ label: new Date(Date.UTC(Number(key.split("-")[0]), Number(key.split("-")[1]), 1)).toLocaleString("en-US", { month: "short", timeZone: "UTC" }), value }));
    }, [all]);
    const sessions = SESSIONS.map((session) => ({ ...session, list: all.filter((trade) => { const h = new Date(trade.openedAt ?? trade.closedAt).getUTCHours(); return h >= session.from && h < session.to; }) })).map((s) => ({ name: s.name, total: s.list.reduce((sum, t) => sum + t.profitLoss, 0), count: s.list.length }));
    const bestSession = [...sessions].filter((s) => s.count).sort((a, b) => b.total - a.total)[0];
    const bestDay = [...data.weekdays].filter((d) => d.trades).sort((a, b) => b.profitLoss - a.profitLoss)[0];
    const withRules = all.filter((trade) => trade.rulesFollowed !== undefined);
    const kept = withRules.filter((trade) => trade.rulesFollowed).length;
    const todayLosses = all.filter((trade) => trade.profitLoss < 0 && new Date(trade.closedAt).toDateString() === new Date().toDateString()).length;
    const maxLosses = settings.limits?.maxLosses;
    const fees = trades.reduce((sum, trade) => sum + trade.fee, 0);

    // The demo has no profile, so it never shows a name.
    // The local client preview (?as=client) shows the owner's name as a customer would see theirs.
    const asClient = useClientPreview();
    const name = demo && !asClient ? "" : settings.name.trim() || (asClient ? "Diva" : "");
    const part = hour === null ? "Hello" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const greeting = name ? `${part}, ${name}.` : `${part}.`;
    const next = now === null ? null : [...rows].sort((a, b) => a.state.changesAt - b.state.changesAt)[0];
    const minutes = next && now !== null ? Math.round((next.state.changesAt - now) / 60000) : 0;
    const when = minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
    const terminal = demo ? "/alturelock/demo" : "/alturelock/workspace";
    const journal = demo ? "/alturelock/demo/journal" : "/alturelock/journal";
    const vars = { ...THEMES[theme], "--j-radius": "3px", "--font-mono": "var(--font-logo)", ...FIGURE } as unknown as React.CSSProperties;

    // This week and the one before, Monday to Sunday, shaded like the Journal's calendar.
    const today = now === null ? null : dayStart(now);
    const monday = today === null ? null : today - ((new Date(today).getUTCDay() + 6) % 7) * DAY;
    const weeks = monday === null ? [] : [monday, monday - 7 * DAY].map((from, i) => {
        const cells = WEEK.map((_, d) => {
            const at = from + d * DAY;
            const list = all.filter((trade) => trade.closedAt >= at && trade.closedAt < at + DAY);
            return { at, count: list.length, total: list.reduce((sum, trade) => sum + trade.profitLoss, 0) };
        });
        return { label: i ? "Last week" : "This week", cells, count: cells.reduce((sum, c) => sum + c.count, 0), total: cells.reduce((sum, c) => sum + c.total, 0) };
    });
    const heaviest = Math.max(1, ...weeks.flatMap((w) => w.cells.map((c) => Math.abs(c.total))));
    const shade = (total: number) => `color-mix(in srgb, ${total < 0 ? "var(--j-dn)" : "var(--j-up)"} ${(12 + (total < 0 ? 26 : 40) * Math.sqrt(Math.abs(total) / heaviest)).toFixed(1)}%, var(--j-s1))`;
    const none = <span className="text-[var(--j-fa)]">–</span>;
    const figures: [string, React.ReactNode, React.ReactNode?][] = [
        ["Win rate", trades.length ? `${Math.round(stats.winRate)}%` : none, trades.length ? `${stats.wins} won · ${stats.losses} lost` : null],
        ["Profit factor", stats.profitFactor === null ? none : stats.profitFactor.toFixed(2)],
        ["Per trade", trades.length ? whole(stats.expectancy) : none, trades.length ? `${stats.totalTrades} trades` : null],
        ["Max drawdown", trades.length && stats.maxDrawdown >= 0.005 ? <span className="text-[var(--j-dn)]">{HIDE ? `−${MASK}` : `−$${stats.maxDrawdown.toLocaleString("en-US", { maximumFractionDigits: 0 })}`}</span> : none],
        ...(withRules.length ? [["Rules kept", `${kept}/${withRules.length}`] as [string, string]] : []),
        ["Best session", bestSession?.name ?? none, bestSession && bestDay ? `best day ${bestDay.label}` : null],
        ["Losses today", <span key="l" className={maxLosses && todayLosses >= maxLosses ? "text-[var(--j-dn)]" : ""}>{maxLosses ? `${todayLosses} of ${maxLosses}` : todayLosses}</span>],
    ];

    return (
        <WorkspaceShell width="full" demo={demo} themed>
            <div style={vars} className="-mx-4 -mt-6 min-h-[calc(100dvh-49px)] bg-[var(--j-bg)] px-4 pb-24 pt-6 text-[var(--j-ink)] md:-mx-8 md:px-8 xl:-mx-10 xl:px-10">
                <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
                    <div>
                        <h1 style={FIGURE} className="!text-[30px] !font-light !leading-tight !tracking-[-0.02em] !text-[var(--j-ink)] md:!text-[38px]">{greeting}</h1>
                        {next && <p className="mt-1 text-[14px] text-[var(--j-mu)]">{`${next.session.name} ${next.state.open ? "closes" : "opens"} in ${when}.`}</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px]">
                        <PrivacyToggle className={quiet} />
                        <span className="flex gap-3" role="group" aria-label="Theme">
                            {(["light", "dark"] as const).map((t) => (
                                <button key={t} type="button" aria-pressed={theme === t} onClick={() => setTheme(t)} className={`capitalize ${pick(theme === t)}`}>
                                    {t}
                                </button>
                            ))}
                        </span>
                    </div>
                </div>

                {/* The one next action */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-[3px] bg-[var(--j-s1)] px-5 py-5">
                    <div>
                        <p className="text-[19px]">{active ? "A trade is in progress." : "No trade in progress."}</p>
                        <p className="mt-0.5 text-[14px] text-[var(--j-mu)]">{active ? "Manage it by your plan." : "Plan one only when your setup is there."}</p>
                    </div>
                    <div className="flex items-center gap-6 text-[14px]">
                        <Link href={journal} className={quiet}>Open the journal</Link>
                        <Link href={active && !demo ? "/alturelock/rules" : terminal} className="rounded-full bg-[var(--j-active)] px-6 py-2.5 text-[var(--j-activeink)] transition-opacity hover:opacity-90">
                            {active && !demo ? "Resume the trade" : "Open the terminal"}
                        </Link>
                    </div>
                </div>

                {/* Results and curve */}
                <section aria-label="Realised results" className="!bg-transparent !p-0 mt-8 grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-[368px_minmax(0,1fr)]">
                    <div>
                        <p title="Realised result of closed trades, after fees." className={`leading-none tracking-[-0.03em] ${trades.length ? "text-[44px] font-light sm:text-[50px]" : "text-[24px] text-[var(--j-fa)]"}`}>{trades.length ? money(stats.totalPnl) : loading ? "Loading…" : all.length ? "No trade in this period" : "No trades yet"}</p>
                        {trades.length > 0 && <p className="mt-2.5 text-[12.5px] text-[var(--j-mu)]">After {HIDE ? "fees" : `$${fees.toLocaleString("en-US", { maximumFractionDigits: 0 })} of fees`}</p>}
                        <dl className="mt-5 text-[13.5px]">
                            {figures.map(([term, value, more]) => (
                                <div key={term} className="flex items-baseline py-[4.5px]">
                                    <dt className="w-[116px] shrink-0 text-[var(--j-mu)]">{term}</dt>
                                    <dd className="w-[86px] shrink-0">{value}</dd>
                                    <dd className="min-w-0 text-[12px] text-[var(--j-fa)]">{more}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                    <div className="min-w-0">
                        {trades.length ? <Chart trades={trades} mode="equity" height={272} /> : <p className="flex h-[200px] items-center justify-center text-center text-sm text-[var(--j-mu)]">{loading ? "" : all.length ? "No trade closed in this period." : "Your curve appears with your first recorded trade."}</p>}
                        <div className="mt-2 flex flex-wrap justify-between gap-x-8 gap-y-2 text-[13px]">
                            <span className="flex gap-5" role="group" aria-label="Period">
                                {RANGES.map(([id]) => (
                                    <button key={id} type="button" aria-pressed={range === id} onClick={() => setRange(id)} className={pick(range === id)}>
                                        {id}
                                    </button>
                                ))}
                            </span>
                            <span className="flex flex-wrap gap-x-5 gap-y-1 text-[var(--j-mu)]">
                                {months.map((month) => (
                                    <span key={month.label}>
                                        {month.label} <span className={tone(month.value)}>{whole(month.value)}</span>
                                    </span>
                                ))}
                            </span>
                        </div>
                    </div>
                </section>

                {/* The two weeks, as in the Journal */}
                {weeks.length > 0 && (
                    <section aria-label="Your two weeks" className="!bg-transparent !p-0 mt-10">
                        {weeks.map((w) => (
                            <div key={w.label} className="mt-5 first:mt-0">
                                <p className="mb-2 flex items-baseline justify-between text-[16px]">
                                    {w.label}
                                    {w.count > 0 && <span className={`text-[17px] sm:hidden ${tone(w.total)}`}>{whole(w.total)}</span>}
                                </p>
                                <div className="grid grid-cols-7 gap-0.5 sm:grid-cols-[repeat(7,minmax(0,1fr))_minmax(0,1.55fr)]">
                                    {w.cells.map((c, d) => (
                                        <Link
                                            key={c.at}
                                            href={journal}
                                            aria-label={`${WEEK[d]} ${new Date(c.at).getUTCDate()}, ${c.count ? `${c.count} ${c.count === 1 ? "trade" : "trades"}, ${whole(c.total)}` : "no trade"}`}
                                            style={{ background: c.count ? shade(c.total) : "color-mix(in srgb, var(--j-s2) 32%, transparent)" }}
                                            className="flex h-[64px] min-w-0 flex-col justify-between overflow-hidden rounded-[2px] p-1.5 transition-[filter] duration-300 hover:brightness-125 sm:h-[92px] sm:p-2"
                                        >
                                            <span className={`truncate text-[11px] sm:text-[12px] ${c.at === today ? "text-[var(--j-ink)]" : c.count ? "text-[var(--j-ink)] opacity-75" : "text-[var(--j-fa)]"}`}>
                                                <span className="hidden sm:inline">{c.at === today ? "Today" : WEEK[d]} </span>
                                                {new Date(c.at).getUTCDate()}
                                            </span>
                                            {c.count > 0 && (
                                                <span className="block leading-tight">
                                                    <span className="block truncate text-[11px] tracking-tight sm:text-[18px]">{compact(c.total)}</span>
                                                    <span className="hidden text-[11px] opacity-75 sm:block">{c.count} {c.count === 1 ? "trade" : "trades"}</span>
                                                </span>
                                            )}
                                        </Link>
                                    ))}
                                    {w.count > 0 ? (
                                        <span className="hidden h-[92px] items-center gap-2 sm:flex">
                                            <WeekBrace play className="h-[92px] w-[26px] shrink-0" />
                                            <span className="leading-tight">
                                                <span className="block text-[23px] font-light tracking-[-0.02em]">{whole(w.total)}</span>
                                                <span className="mt-1 block text-[11px] text-[var(--j-mu)]">{w.count} {w.count === 1 ? "trade" : "trades"}</span>
                                            </span>
                                        </span>
                                    ) : (
                                        <span className="hidden h-[92px] items-center pl-8 text-[12px] text-[var(--j-fa)] sm:flex">No trade</span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </section>
                )}

                <div className={`mt-10 grid gap-x-12 gap-y-8 ${markets.show ? "lg:grid-cols-2" : ""}`}>
                    <section aria-label="Headlines" className="!bg-transparent !p-0 min-w-0">
                        <div className="flex items-baseline justify-between gap-3">
                            <p className="text-[16px]">News</p>
                            {!markets.show && (
                                <button type="button" onClick={() => { setMarkets({ ...markets, show: true }); setEditing(true); }} className={`text-[13px] ${quiet}`}>
                                    Show the market watch
                                </button>
                            )}
                        </div>
                        {news.status === "live" ? (
                            <ul className="mt-2">
                                {news.items.slice(0, 4).map((item) => (
                                    <li key={item.id}>
                                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="flex items-baseline justify-between gap-6 py-2 text-[14px] transition-opacity hover:opacity-75">
                                            <span className="line-clamp-2 min-w-0">{item.title}</span>
                                            <span className="shrink-0 text-[12px] text-[var(--j-fa)]">{item.source}</span>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="mt-2 text-[14px] text-[var(--j-mu)]">{news.status === "loading" ? "Loading…" : "News is unavailable right now."}</p>
                        )}
                    </section>
                    {markets.show && (
                        <section aria-label="Market watch" className="!bg-transparent !p-0 min-w-0">
                            <div className="flex items-baseline justify-between gap-3">
                                <p className="text-[16px]">Market watch</p>
                                {!editing && (
                                    <button type="button" onClick={() => setEditing(true)} className={`text-[13px] ${quiet}`}>
                                        Edit
                                    </button>
                                )}
                            </div>
                            <div className={`mt-3 flex flex-wrap items-center ${markets.view === "expanded" ? "gap-x-8 gap-y-4" : "gap-x-6 gap-y-2"}`}>
                                {markets.symbols.map((symbol) => {
                                    const ticker = tickers.status === "live" ? tickers.bySymbol[symbol] : undefined;
                                    return <Market key={symbol} symbol={symbol} price={ticker?.price} change={ticker?.change24h} expanded={markets.view === "expanded"} />;
                                })}
                            </div>
                            {editing && <MarketEditor value={markets} onChange={setMarkets} onClose={() => setEditing(false)} />}
                        </section>
                    )}
                </div>
            </div>
        </WorkspaceShell>
    );
};

export default WorkspaceHome;
