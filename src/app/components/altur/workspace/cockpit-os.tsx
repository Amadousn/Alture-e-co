"use client";

import { useClientPreview } from "@/utils/client-preview";
import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import TerminalBar from "./terminal-bar";
import LiveTV from "./os/live-tv";
import RiskCalculator from "./os/risk-calculator";
import { StatePanel, WatchPanel } from "@/app/components/altur/cmd/terminal-panels";
import MiniTrade from "./mini-trade";
import TerminalSidebar, { SIDEBAR_WIDTH } from "./terminal-sidebar";
import TradeRecap from "@/app/components/altur/journal/trade-recap";
import Watchlist, { fmtPct, fmtPrice } from "./os/watchlist";
import { TIMEZONES, useSessions } from "./os/sessions";
import { useFullscreen } from "./os/fullscreen";
import PrivacyToggle from "./os/privacy-toggle";
import { marketFor, marketName } from "@/utils/markets";
import { THEMES } from "./os/design";
import { MASK, usePrivacy } from "@/utils/workspace-store";
import { stopDistance } from "@/utils/alarms";
import { MarketMovers } from "./os/market-movers";
import { AlarmBanner, CriticalAlarm, useRuleAlarms, type AlarmCondition } from "./os/rule-alarms";
import { ReadinessBar, RulesWorkspace, useRulesEngine } from "./os/rules-engine-ui";
import type { Draft, DraftPlan } from "@/utils/rules-engine";
import BrandChart from "./os/brand-chart";
import FlowChart from "./os/flow-chart";
import TerminalChart from "./os/terminal-chart";
import { ENTER_KEY } from "@/utils/enter-flag";
import { useLanguage } from "@/app/i18n/language-context";
import { AdvancedChart, Attribution, CHART_INTERVALS, EconomicCalendar, tradingViewUrl } from "./os/tv";
import type { ClosedTrade, OpenPosition } from "@/utils/bybit";
import { setDemoTrade, useDemoTrade } from "./demo-trade";
import { DEMO_BRIEFING, demoActiveTrade, demoPosition, demoTrades } from "@/utils/demo-cockpit";
import { assetFor, derivePlan } from "@/utils/trade-plan";
import { Briefing, News, useBriefing, useNews, useTickers } from "@/utils/use-market-intel";
import { useSession } from "@/utils/use-session";
import { useTheme } from "@/utils/use-theme";
import { ActiveTrade, normaliseActiveTrade, useActiveTrade, useImports, useRecordedTrades, useWatchlist, useWorkspaceSettings } from "@/utils/workspace-store";

const label = "text-[12px] text-white/45";
// The terminal is written in the same typeface as the journal, figures included.
const FIGURE = { fontFamily: "var(--font-logo), var(--font-sans), sans-serif", fontVariantNumeric: "normal", fontFeatureSettings: "normal" } as const;
const DAY = 24 * 60 * 60 * 1000;
const STAGE = { prepare: "Preparing", execute: "Active", manage: "Active", review: "In review" } as const;

// Set from the shared Hide amounts choice on each render.
let HIDE = false;
const money = (value: number) => HIDE ? MASK : `${value < 0 ? "-" : ""}$${Math.abs(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const signed = (value: number) => HIDE ? `${value < 0 ? "−" : "+"}${MASK}` : `${value >= 0 ? "+" : "-"}$${Math.abs(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const tone = (value: number | null | undefined) => (value == null ? "text-white/45" : value > 0 ? "text-[#4DD0E1]" : value < 0 ? "text-[#E955A8]" : "text-white");
const ago = (time: number, now: number) => {
    const minutes = Math.max(0, Math.round((now - time) / 60000));
    return minutes < 60 ? `${minutes}m ago` : minutes < 1440 ? `${Math.floor(minutes / 60)}h ago` : `${Math.floor(minutes / 1440)}d ago`;
};
const hhmm = (time: number) => new Date(time).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });

const Arrow = () => (
    <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1">
        →
    </span>
);

// The line along the bottom: the four sessions, the time they are read in, and where the data comes from.
const StatusLine = ({ source, demo }: { source: string; demo: boolean }) => {
    const sessions = useSessions();
    return (
        <footer className="hidden lg:flex flex-shrink-0 items-center gap-x-5 overflow-hidden whitespace-nowrap border-t border-white/[0.06] px-4 py-1.5 text-[12px] text-white/45">
            {sessions.ready &&
                sessions.rows.map(({ session, state, next }) => (
                    <span key={session.id} title={next} className="flex items-center gap-1.5">
                        <span className={`h-1.5 w-1.5 rounded-full ${state.open ? "bg-[#4DD0E1] cockpit-pulse" : state.soon ? "bg-[#FACC15]" : "bg-white/25"}`} aria-hidden="true" />
                        <span className={state.open ? "text-white" : "text-white/65"}>{session.name}</span>
                        <span className="tabular-nums">{next.replace(/ in .*, at /, " ").toLowerCase()}</span>
                    </span>
                ))}
            {sessions.ready && (
                <label>
                    <span className="sr-only">Timezone</span>
                    <select value={sessions.stored} onChange={(event) => sessions.setZone(event.target.value)} className="!w-auto !border-0 !bg-transparent !p-0 !pr-5 !text-[12px] !text-white/65">
                        {TIMEZONES.map((item) => (
                            <option key={item.id} value={item.id} className="bg-black">
                                {item.label} time
                            </option>
                        ))}
                    </select>
                </label>
            )}
            <span className="ml-auto">{source}</span>
            <span className="hidden xl:inline">{demo ? "Demo: no account is connected" : "AltureLock places no orders"}</span>
        </footer>
    );
};

// Arriving from "Explore AltureLock": a short curtain with the wordmark, then the terminal's panes rise into place.
// It never plays on a reload, on a direct visit or after logging in.
function useArrival(demo: boolean) {
    const [state, setState] = useState<"none" | "curtain" | "open">("none");
    useLayoutEffect(() => {
        if (!demo) return;
        let asked = false;
        try {
            asked = window.sessionStorage.getItem(ENTER_KEY) === "1";
            window.sessionStorage.removeItem(ENTER_KEY);
        } catch {
            // No storage: open directly.
        }
        if (!asked || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        setState("curtain");
        const skip = () => setState("open");
        window.addEventListener("keydown", skip);
        return () => window.removeEventListener("keydown", skip);
    }, [demo]);
    return [state, () => setState("open")] as const;
}

const EnterCurtain = ({ onDone }: { onDone: () => void }) => {
    const { t } = useLanguage();
    return (
        <button type="button" onClick={onDone} onAnimationEnd={(event) => event.target === event.currentTarget && onDone()} aria-label="Skip" className="al-curtain al-curtain--short">
            <span className="al-curtain__mark flex w-full flex-col items-center">
                <span className="font-logo text-5xl sm:text-6xl text-white leading-none">
                    <span className="font-extralight">Alture</span>
                    <span className="font-normal">Lock</span>
                </span>
                <span className="mt-7 flex flex-wrap justify-center gap-x-5 gap-y-1 px-6 text-[12px] text-white/45" aria-hidden="true">
                    {t.entry.systems.map((name, i) => (
                        <span key={name} className="al-system" style={{ animationDelay: `${0.2 + i * 0.13}s` }}>
                            <span className="al-system__dot" style={{ animationDelay: `${0.2 + i * 0.13}s` }} />
                            {name}
                        </span>
                    ))}
                </span>
            </span>
        </button>
    );
};

// ---------- Left: the trade and the journal ----------

type Account = { active: ActiveTrade | null; positions: OpenPosition[]; positionsAt: number | null; trades: ClosedTrade[]; connected: boolean; ready: boolean };

// ---------- Right: intelligence ----------

const LEAN = { Bullish: "text-[#4DD0E1]", Bearish: "text-[#E955A8]", Mixed: "text-[#FACC15]", Unclear: "text-white/55" } as const;

const BriefingPanel = ({ briefing }: { briefing: Briefing }) => {
    const [open, setOpen] = useState(0);
    return (
        <div>
            <p className={`${label} mb-3 flex items-baseline justify-between`}>
                <span className="text-accent">AI market briefing</span>
                {briefing.status === "ready" && <span className="normal-case tracking-normal">{briefing.sample ? "Example, not generated" : `${hhmm(briefing.generatedAt)} · ${briefing.headlinesRead} headlines read`}</span>}
            </p>

            {briefing.status === "ready" && (
                <ol>
                    {briefing.stories.map((story, i) => {
                        const expanded = open === i;
                        return (
                            <li key={story.headline} className="border-t border-white/[0.06]">
                                <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? -1 : i)} className="block w-full py-3 text-left">
                                    <span className="flex items-baseline gap-2 text-[12px] font-bold">
                                        <span className="text-white/55">{story.scope}</span>
                                        <span className={LEAN[story.lean]}>{story.lean === "Unclear" ? "Direction unclear" : `Leans ${story.lean.toLowerCase()}`}</span>
                                        <span className="font-mono font-normal normal-case tracking-normal text-accent">{story.assets.join(" ")}</span>
                                    </span>
                                    <span className="mt-1 block text-[15px] font-medium leading-snug text-white">{story.headline}</span>
                                </button>
                                {expanded && (
                                    <dl className="cockpit-rise space-y-2.5 pb-4 text-[13px] leading-relaxed">
                                        <div>
                                            <dt className="text-[12px] text-white/40">What happened · reported</dt>
                                            <dd className="text-white/85">{story.whatHappened}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-[12px] text-white/40">Why it may matter · interpretation</dt>
                                            <dd className="text-white/70">{story.whyItMatters}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-[12px] text-white/40">What to watch</dt>
                                            <dd className="text-white/70">{story.watchNext}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-[12px] text-white/40">Sources</dt>
                                            <dd className="space-y-0.5">
                                                {story.sources.map((source) =>
                                                    source.url ? (
                                                        <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" className="block truncate text-white/70 underline decoration-white/25 underline-offset-2 hover:text-white">
                                                            {source.source}: {source.title}
                                                        </a>
                                                    ) : (
                                                        <span key={source.title} className="block text-white/45">
                                                            {source.source}: {source.title}
                                                        </span>
                                                    )
                                                )}
                                            </dd>
                                        </div>
                                    </dl>
                                )}
                            </li>
                        );
                    })}
                    <li className="border-t border-white/[0.06] pt-2 text-[12px] leading-relaxed text-white/35">
                        {briefing.sample ? "A hand-written example of the format. It describes no real event." : `Written by AI (${briefing.model}) from the headlines only. It can be wrong, and it is not trading advice.`}
                    </li>
                </ol>
            )}

            {briefing.status === "not-configured" && (
                <div className="text-[13px] leading-relaxed text-white/55">
                    <p className="text-[15px] font-medium text-white">Not switched on yet.</p>
                    <p className="mt-1.5">The briefing reads the real headlines below and explains what happened, why it may matter and what to watch, with its sources. It needs an AI service key on the server before it can run, so nothing is shown here until then.</p>
                </div>
            )}
            {briefing.status === "loading" && <p className="border-t border-white/[0.06] pt-3 text-sm text-white/45">Preparing the briefing…</p>}
            {briefing.status === "unavailable" && <p className="border-t border-white/[0.06] pt-3 text-sm text-white/55">The briefing could not be produced just now. The headlines below are unaffected.</p>}
        </div>
    );
};

const NewsPanel = ({ crypto, macro }: { crypto: News; macro: News }) => {
    const [desk, setDesk] = useState<"crypto" | "macro">("crypto");
    const [filter, setFilter] = useState("All");
    // A short list by default: the page stays a briefing, not a feed.
    const [more, setMore] = useState(false);
    const news = desk === "crypto" ? crypto : macro;
    const live = news.status === "live" ? news : null;
    const filters = desk === "crypto" ? ["All", "BTC", "ETH", "Altcoins", "Exchanges", "Regulation", "Crypto ETFs"] : ["All", "Central banks", "Inflation", "Jobs", "Tech stocks", "Markets"];
    const items = (live?.items ?? [])
        .filter((item) => (filter === "All" ? true : filter === "BTC" || filter === "ETH" ? item.assets.includes(filter) : filter === "Altcoins" ? item.assets.some((asset) => asset !== "BTC" && asset !== "ETH") : item.topics.includes(filter)))
        .slice(0, 30);
    const visible = more ? items : items.slice(0, 7);

    return (
        <div>
            <div className="mb-3 flex items-baseline gap-5" role="tablist" aria-label="News desk">
                {(
                    [
                        ["crypto", "Crypto news"],
                        ["macro", "Stocks and macro"],
                    ] as const
                ).map(([id, text]) => (
                    <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={desk === id}
                        onClick={() => {
                            setDesk(id);
                            setFilter("All");
                        }}
                        className={`nav-link pb-1 text-xs font-medium ${desk === id ? "is-active" : ""}`}
                    >
                        {text}
                    </button>
                ))}
            </div>
            <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1.5" role="group" aria-label="Filter">
                {filters.map((item) => (
                    <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)} className={`text-xs transition-colors ${filter === item ? "text-white" : "text-white/40 hover:text-white"}`}>
                        {item}
                    </button>
                ))}
            </div>

            <ul>
                {visible.map((item) => (
                    <li key={item.id} className="border-t border-white/[0.06]">
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="group block py-2.5">
                            <span className="block text-sm leading-snug text-white group-hover:underline underline-offset-4 decoration-white/40">{item.title}</span>
                            <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 text-xs text-white/40">
                                <span className="text-white/65">{item.source}</span>
                                <span className="tabular-nums" title={`Published ${new Date(item.publishedAt).toLocaleString()}`}>
                                    published {ago(item.publishedAt, live!.fetchedAt)}
                                </span>
                                {item.official && <span className="font-semibold text-white/65">Official</span>}
                                {item.kind === "Opinion" && <span className="font-semibold text-[#FACC15]">Opinion</span>}
                                {item.assets.map((asset) => (
                                    <span key={asset} className="font-mono text-accent">
                                        {asset}
                                    </span>
                                ))}
                                {desk === "macro" && item.topics.slice(0, 2).map((topic) => <span key={topic}>{topic}</span>)}
                            </span>
                        </a>
                    </li>
                ))}
                {live && items.length === 0 && <li className="border-t border-white/[0.06] py-3 text-sm text-white/55">No headlines match this filter right now.</li>}
                {news.status === "loading" && <li className="border-t border-white/[0.06] py-3 text-sm text-white/45">Loading headlines…</li>}
                {news.status === "unavailable" && <li className="border-t border-white/[0.06] py-3 text-sm text-white/55">This desk is unavailable right now: none of its sources could be reached.</li>}
            </ul>
            {items.length > 7 && (
                <button type="button" onClick={() => setMore((value) => !value)} aria-expanded={more} className="group mt-1 w-full border-t border-white/[0.06] py-3.5 text-left text-sm font-medium text-white/70 hover:text-white transition-colors">
                    {more ? "Show fewer" : `Show ${items.length - 7} more`}
                </button>
            )}
            {live && (
                <p className="mt-2 text-[12px] leading-relaxed text-white/30">
                    {live.sources.filter((source) => source.ok).map((source) => source.name).join(", ")}
                    {live.sources.some((source) => !source.ok) && ` (unreachable: ${live.sources.filter((source) => !source.ok).map((source) => source.name).join(", ")})`}. Checked {hhmm(live.fetchedAt)}. Times are when each piece was published.
                    {desk === "macro" && " Rate, inflation and jobs news often moves crypto as well."}
                </p>
            )}
        </div>
    );
};

// ---------- The cockpit ----------

type Tab = "trade" | "journal" | "news" | "calendar" | "markets";
type Item = { id: "trade" | "journal" | "orient" | "position"; title: string; note: string; action: string; href: string };

const HOUR = 60 * 60 * 1000;
const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;
const since = (ms: number) => (ms < HOUR ? plural(Math.max(1, Math.round(ms / 60000)), "minute") : ms < DAY ? plural(Math.round(ms / HOUR), "hour") : plural(Math.round(ms / DAY), "day"));

const NO_ALARMS: ReturnType<typeof useRulesEngine>["alarmRules"] = [];
const NO_CONDITIONS: AlarmCondition[] = [];

// "rules" is false on the Terminal plan: the checklist, the limits and the alarms come with AltureLock.
const CockpitOS = ({ demo = false, rules = true }: { demo?: boolean; rules?: boolean }) => {
    const asClient = useClientPreview();
    const tag = demo && !asClient;
    const [theme] = useTheme();
    const params = useSearchParams();
    const router = useRouter();
    const tickers = useTickers();
    const cryptoNews = useNews("crypto");
    const macroNews = useNews("macro");
    const liveBriefing = useBriefing(!demo);
    const [list, , listStore] = useWatchlist();
    const [stored, setStored, activeStore] = useActiveTrade();
    // In the demo, a trade started from the Rules workspace replaces the example trade.
    const demoTrade = useDemoTrade();
    const [recorded, , tradesStore] = useRecordedTrades();
    const [imports, , importsStore] = useImports();
    const [settings, , settingsStore] = useWorkspaceSettings();
    const sessions = useSessions();
    const [interval, setIntervalId] = useState("15");
    const [highOnly, setHighOnly] = useState(true);
    // The chart in the centre: the terminal's own candles, live order flow from real trades, the plain line, or TradingView's tools.
    // ?view=flow (or line, tools) opens the terminal on that view, so a view can be linked to.
    const [view, setView] = useState<"candles" | "flow" | "line" | "tools">(() => {
        const asked = params.get("view");
        return asked === "flow" || asked === "line" || asked === "tools" ? asked : "candles";
    });
    const [tabChoice, setTabChoice] = useState<Tab | null>(null);
    const [indicatorOpen, setIndicatorOpen] = useState(false);
    const [desktop, setDesktop] = useState(true);
    // Column widths, kept in this browser: 0 folds the markets column to a thin rail.
    const [layout, setLayout] = useState({ left: 224, right: 320 });
    useEffect(() => {
        try {
            const saved = JSON.parse(window.localStorage.getItem("alturelock:terminal-layout") ?? "null");
            if (saved && typeof saved.left === "number" && typeof saved.right === "number") setLayout(saved);
        } catch {
            // defaults
        }
    }, []);
    // Below 1280px the markets fold to their rail by default, so the chart keeps a useful width.
    const [wide, setWide] = useState(true);
    const [openedNarrow, setOpenedNarrow] = useState(false);
    useEffect(() => {
        const query = window.matchMedia("(min-width: 1280px)");
        const sync = () => setWide(query.matches);
        sync();
        query.addEventListener("change", sync);
        return () => query.removeEventListener("change", sync);
    }, []);
    const shown = { left: wide ? layout.left : openedNarrow ? layout.left || 224 : 0, right: wide ? layout.right : Math.min(layout.right, 280) };
    const saveLayout = (next: { left: number; right: number }) => {
        setLayout(next);
        try {
            window.localStorage.setItem("alturelock:terminal-layout", JSON.stringify(next));
        } catch {
            // lasts for this visit
        }
    };
    // Dragging a column edge: the chart takes whatever the side columns leave.
    const dragEdge = (side: "left" | "right") => (event: React.PointerEvent) => {
        event.preventDefault();
        const startX = event.clientX;
        const start = layout;
        const move = (e: PointerEvent) => {
            const dx = e.clientX - startX;
            const next = side === "left" ? { ...start, left: Math.max(180, Math.min(360, (start.left || 180) + dx)) } : { ...start, right: Math.max(260, Math.min(460, start.right - dx)) };
            setLayout(next);
            try {
                window.localStorage.setItem("alturelock:terminal-layout", JSON.stringify(next));
            } catch {}
        };
        const up = () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
    };
    useEffect(() => {
        const query = window.matchMedia("(min-width: 1024px)");
        const sync = () => setDesktop(query.matches);
        sync();
        query.addEventListener("change", sync);
        return () => query.removeEventListener("change", sync);
    }, []);
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    const screen = useFullscreen<HTMLDivElement>();
    const [hidden] = usePrivacy();
    HIDE = hidden;
    const [arrival, arrived] = useArrival(demo);

    const base = demo ? "/alturelock/demo" : "/alturelock/workspace";
    const requested = (params.get("symbol") ?? "").toUpperCase();
    const symbol = /^[A-Z0-9]{2,20}USDT$/.test(requested) ? requested : listStore.ready && list.length > 0 ? list[0] : "BTCUSDT";
    const live = tickers.status === "live" ? tickers : null;
    const ticker = live?.bySymbol[symbol];
    const btc = live?.bySymbol.BTCUSDT?.price;

    // In the demo the account side is simulated; in the workspace it is whatever is really stored.
    const [demoNow] = useState(() => Date.now());
    // The simulated entry is fixed at the first real price seen, so the levels hold still while the price moves.
    const [demoRef, setDemoRef] = useState<number | null>(null);
    useEffect(() => {
        if (demo && btc && demoRef === null) setDemoRef(btc);
    }, [demo, btc, demoRef]);
    const account: Account = useMemo(() => {
        if (demo) return { active: demoTrade === "sample" ? (demoRef ? demoActiveTrade(demoRef, demoNow) : null) : demoTrade, positions: demoTrade === "sample" && btc && demoRef ? [demoPosition(btc, demoNow, demoRef)] : [], positionsAt: btc ? Date.now() : null, trades: demoTrades(demoNow), connected: true, ready: true };
        const held = Object.values(imports);
        const active = stored ? normaliseActiveTrade(stored) : null;
        return {
            active: active && assetFor(active.plan.instrument) ? active : null,
            positions: held.flatMap((item) => item.positions),
            positionsAt: held.reduce<number | null>((latest, item) => (item.lastSyncAt && (!latest || item.lastSyncAt > latest) ? item.lastSyncAt : latest), null),
            trades: [...recorded, ...held.flatMap((item) => item.trades)],
            connected: held.some((item) => item.lastSyncAt !== null),
            ready: activeStore.ready && tradesStore.ready && importsStore.ready,
        };
    }, [demo, demoTrade, btc, demoRef, demoNow, imports, stored, recorded, activeStore.ready, tradesStore.ready, importsStore.ready]);

    const briefing: Briefing = demo ? { status: "ready", stories: DEMO_BRIEFING, generatedAt: demoNow, model: "", headlinesRead: 0, sample: true } : liveBriefing;

    // The trade in progress draws its levels on the chart of its own instrument.
    const activeAsset = account.active ? assetFor(account.active.plan.instrument) : null;
    const plan = account.active && activeAsset?.feed === symbol ? derivePlan(account.active.plan) : null;
    const levels = plan
        ? [
              ...(plan.target !== null ? [{ label: "Take profit", price: plan.target, color: "#4DD0E1" }] : []),
              ...(plan.entry !== null ? [{ label: "Entry", price: plan.entry, color: "#FFFFFF" }] : []),
              ...(plan.stop !== null ? [{ label: "Stop loss", price: plan.stop, color: "#E955A8" }] : []),
          ]
        : [];

    // What the trader can do from here. The first item is always the one their real situation calls for.
    const closed = useMemo(() => [...account.trades].sort((a, b) => b.closedAt - a.closedAt), [account.trades]);
    const month = closed.filter((trade) => trade.closedAt >= Date.now() - 30 * DAY);
    const net = month.reduce((sum, trade) => sum + trade.profitLoss, 0);
    const rulesHref = demo ? "/alturelock/demo/trade" : "/alturelock/rules";
    const journalHref = demo ? "/alturelock/demo/journal" : "/alturelock/journal";
    const opened = account.active?.openedAt != null;
    const openNow = sessions.rows.filter((row) => row.state.open).map((row) => row.session.name);
    const now = Date.now();
    const stage = account.active?.stage;

    // Today, by the trader's own clock, and their own limits for a day.
    const dayStart = new Date(now).setHours(0, 0, 0, 0);
    const today = closed.filter((trade) => trade.closedAt >= dayStart);
    const lossesToday = today.filter((trade) => trade.profitLoss < 0).length;
    const limits = demo || !rules ? undefined : settings.limits;
    const limitReached = !demo && settingsStore.ready && ((limits?.maxTrades !== undefined && today.length >= limits.maxTrades) || (limits?.maxLosses !== undefined && lossesToday >= limits.maxLosses));
    const limitText = limitReached ? (limits?.maxLosses !== undefined && lossesToday >= limits.maxLosses ? `${lossesToday} losing ${lossesToday === 1 ? "trade" : "trades"} today, your limit` : `${today.length} ${today.length === 1 ? "trade" : "trades"} today, your limit`) : "";

    // A trade recorded as open long ago may have been closed since: ask, never assume.
    const openedAgo = opened ? now - account.active!.openedAt! : 0;
    const stale = openedAgo > DAY;
    const tradeItem: Item | null = !rules || !account.active || !activeAsset
        ? null
        : stage === "review"
          ? { id: "trade", title: "Finish your journal entry", note: `${activeAsset.name} ${account.active.plan.direction.toLowerCase()} is closed but not recorded yet`, action: "Finish the entry", href: rulesHref }
          : opened
            ? { id: "trade", title: stale ? "Check your open trade" : "Open trade", note: stale ? `${activeAsset.name} ${account.active.plan.direction.toLowerCase()}, opened ${since(openedAgo)} ago. Is it still open?` : `${activeAsset.name} ${account.active.plan.direction.toLowerCase()}, open for ${since(openedAgo)}`, action: stale ? "Check the trade" : "Open the trade", href: rulesHref }
            : { id: "trade", title: "Continue your plan", note: `${activeAsset.name} ${account.active.plan.direction.toLowerCase()}, not entered`, action: "Continue the plan", href: rulesHref };
    const prepareItem: Item = { id: "trade", title: "Prepare a setup", note: limitReached ? `${limitText}. Plan a trade reopens tomorrow` : "Only when you see one. No trade is a position too", action: demo ? "Walk through a trade" : "Prepare a setup", href: rulesHref };

    // Positions the exchange itself reported at the last sync. Old readings are flagged, not trusted.
    const syncAge = account.positionsAt ? now - account.positionsAt : 0;
    const positionItem: Item | null = !demo && account.positions.length > 0 && !opened
        ? syncAge > HOUR
            ? { id: "position", title: "Verify your open positions", note: `${account.positions.length} at the exchange when last checked, ${since(syncAge)} ago`, action: "Sync and check", href: "/alturelock/connections" }
            : { id: "position", title: "Open position at your exchange", note: `${account.positions.length} reported ${since(syncAge)} ago, not in your journal yet`, action: "See the connection", href: "/alturelock/connections" }
        : null;

    const reviewItem: Item = limitReached
        ? { id: "journal", title: "Stop here for today", note: `${limitText}. Review instead`, action: "Review today", href: journalHref }
        : { id: "journal", title: today.length > 0 ? "Review today's trades" : closed.length > 0 ? "Review your trades" : "Trading Journal", note: closed.length > 0 ? `${closed.length} ${closed.length === 1 ? "trade" : "trades"}, ${signed(net)} in 30 days` : "Your results and trade recaps", action: "Open the journal", href: journalHref };
    const orientItem: Item = { id: "orient", title: "Read the market", note: sessions.ready ? `${openNow.length > 0 ? `${openNow.join(" and ")} open` : "No session open"}${btc !== undefined ? `, Bitcoin ${fmtPrice(btc)}` : ""}` : "Session, price, news and the calendar", action: "Open the market", href: `${base}?room=markets` };

    // The order follows the trader's real situation. Something unfinished comes first, then a
    // reached limit, then fresh trades to review; with nothing pending, the market comes first.
    const pending = tradeItem ?? positionItem;
    const items: Item[] = pending
        ? [pending, ...(pending.id === "position" ? [] : positionItem ? [positionItem] : []), orientItem, reviewItem, ...(tradeItem || !rules ? [] : [prepareItem])]
        : limitReached || today.length > 0
          ? [reviewItem, orientItem, ...(rules ? [prepareItem] : [])]
          : [orientItem, ...(rules ? [prepareItem] : []), reviewItem];
    const first = items[0];
    const lastTrade = closed.find((trade) => trade.entryPrice > 0 && trade.exitPrice > 0);
    const name = settingsStore.ready ? settings.name.trim() : "";

    // The rail opens on what the situation calls for; after that the trader's own choice stands.
    const defaultTab: Tab = first.id === "journal" ? "journal" : first.id === "orient" ? (closed.length > 0 ? "journal" : "news") : "trade";
    const wanted: Tab = tabChoice === "markets" && desktop ? defaultTab : tabChoice ?? defaultTab;
    // On a phone the journal is one tap away in the bar at the bottom: this panel keeps to the trade.
    const tab: Tab = wanted === "journal" && !desktop ? "trade" : wanted;
    const tabs: [Tab, string][] = [["trade", "Trade"], ["journal", "Journal"], ["news", "News"], ["calendar", "Calendar"], ["markets", "Markets"]];

    const tradePlan = account.active && activeAsset ? derivePlan(account.active.plan) : null;
    const tradePrice = activeAsset?.feed ? live?.bySymbol[activeAsset.feed]?.price : undefined;
    // An estimate from the public price and the recorded entry. Not an account figure.
    const estimate = tradePlan && opened && stage !== "review" && tradePrice !== undefined && tradePlan.entry !== null && tradePlan.quantity !== null ? (tradePrice - tradePlan.entry) * tradePlan.quantity * tradePlan.direction : null;
    const select = (next: string) => router.replace(`${base}?symbol=${next}`, { scroll: false });

    // The rules engine: pre-trade rules, live rules (alarms on the open trade) and alerts.
    const [rulesOpen, setRulesOpen] = useState(false);
    const planContext = useMemo(
        () => (account.active && tradePlan ? { direction: account.active.plan.direction, entry: tradePlan.entry, stop: tradePlan.stop, target: tradePlan.target } : null),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [account.active?.plan.direction, tradePlan?.entry, tradePlan?.stop, tradePlan?.target],
    );
    const engine = useRulesEngine({
        demo,
        symbol,
        price: live?.bySymbol[symbol]?.price ?? null,
        trade: { key: account.active ? `${account.active.plan.instrument}:${account.active.openedAt ?? "plan"}` : "next", instrument: account.active?.plan.instrument ?? symbol, plan: planContext, open: opened && stage !== "review" },
    });

    // A trade started from the pre-trade rules: recorded as open, then watched by the live rules.
    const launch = (d: Draft, p: DraftPlan) => {
        const r = (n: number | null) => (n === null ? "" : String(Number(n.toPrecision(7))));
        const trade: ActiveTrade = {
            stage: "execute",
            checks: { context: true, setup: true, risk: true },
            plan: { instrument: symbol, direction: d.direction, setup: "", plannedEntry: r(p.entry), actualEntry: r(p.entry), stopLoss: r(p.stop), takeProfit: r(p.target), quantity: p.quantity !== null ? String(Number(p.quantity.toPrecision(4))) : "", leverage: "", riskAmount: p.riskAmount !== null ? String(Math.round(p.riskAmount)) : "", sizeMode: "risk" },
            openedAt: Date.now(),
            answers: {},
            manualPrice: "",
            manualPriceAt: null,
            step: 4,
            reached: 4,
            version: 2,
            events: [{ at: Date.now(), text: "Started from the pre-trade rules" }],
        };
        if (demo) setDemoTrade(trade);
        else setStored(trade);
    };

    // Situations the terminal watches by itself. Each is critical and stays until confirmed.
    const conditions: AlarmCondition[] = [];
    const activeSymbol = account.active?.plan.instrument ?? "BTCUSDT";
    const activePrice = account.active ? (live?.bySymbol[activeAsset?.feed ?? ""]?.price ?? null) : null;
    if (opened && stage !== "review" && tradePlan && tradePlan.entry !== null && tradePlan.stop !== null && activePrice !== null) {
        const left = stopDistance(account.active!.plan.direction, tradePlan.entry, tradePlan.stop, activePrice);
        if (left !== null && left > 0 && left <= 0.2) conditions.push({ key: `near-stop:${account.active!.openedAt}`, symbol: activeSymbol, title: "Price is close to your stop loss", detail: `${Math.round(left * 100)}% of the distance to your stop is left. Stop at ${fmtPrice(tradePlan.stop)}.` });
    }
    const dayKey = new Date(now).toDateString();
    if (limitReached) conditions.push({ key: `limit:${dayKey}`, symbol: activeSymbol, title: "Your daily limit is reached", detail: `${limitText}. Your rules say the day is over.` });
    if (limitReached && account.positions.length > 0) conditions.push({ key: `limit-open:${dayKey}`, symbol: account.positions[0].instrument, title: "A position is open past your daily limit", detail: "Your risk rule is broken while a position is still open." });
    if (!demo && account.positions.length > 0 && account.positionsAt && now - account.positionsAt > 10 * 60_000) conditions.push({ key: `stale:${account.positionsAt}`, symbol: account.positions[0].instrument, title: "Exchange connection lost", detail: `A position is open and the last update from your exchange was ${since(now - account.positionsAt)} ago.` });
    const alarms = useRuleAlarms(rules ? engine.alarmRules : NO_ALARMS, (s) => live?.bySymbol[s]?.price ?? null, rules ? conditions : NO_CONDITIONS);

    const big = (value: number) => (value >= 1e9 ? `$${(value / 1e9).toFixed(2)}B` : `$${(value / 1e6).toFixed(1)}M`);
    const facts: [string, string][] = ticker
        ? ([
              ["24h high", fmtPrice(ticker.high24h)],
              ["24h low", fmtPrice(ticker.low24h)],
              ["24h range", ticker.range24h != null ? `${ticker.range24h.toFixed(2)}%` : "—"],
              ["1h change", fmtPct(ticker.change1h)],
              ["24h volume", big(ticker.turnover24h)],
              ["Open interest", ticker.openInterest != null ? big(ticker.openInterest) : "—"],
              ["Mark price", ticker.markPrice != null ? fmtPrice(ticker.markPrice) : "—"],
              ["Funding", ticker.fundingRate != null ? `${ticker.fundingRate.toFixed(4)}%` : "—"],
              ["Next funding", ticker.nextFunding != null && ticker.nextFunding > now ? `in ${Math.floor((ticker.nextFunding - now) / HOUR)}h ${String(Math.floor(((ticker.nextFunding - now) % HOUR) / 60000)).padStart(2, "0")}m` : "—"],
          ] as [string, string][])
        : [];
    const factsList = facts.length > 0 && (
        <dl className="px-4 text-[13px] tabular-nums">
            {facts.map(([term, value]) => (
                <div key={term} className="flex items-baseline justify-between gap-4 py-[5px]">
                    <dt className="text-white/45">{term}</dt>
                    <dd className="text-white">{value}</dd>
                </div>
            ))}
        </dl>
    );
    // The widest moves of the day among the perpetuals that actually trade: over $20M in 24 hours.
    const liquid = live ? live.all.filter((item) => item.turnover24h >= 2e7).sort((a, b) => b.change24h - a.change24h) : [];
    const movers = liquid.length >= 8 ? [...liquid.slice(0, 3), ...liquid.slice(-3)] : [];
    const moversList = movers.length > 0 && (
        <ul>
            {movers.map((item) => (
                <li key={item.symbol}>
                    <button type="button" onClick={() => select(item.symbol)} className={`grid w-full grid-cols-[1fr_auto_4.2rem] items-baseline gap-x-3 px-4 py-[5px] text-left text-[13px] tabular-nums transition-colors hover:bg-white/[0.05] ${item.symbol === symbol ? "bg-white/[0.06]" : ""}`}>
                        <span className="truncate text-white">{item.symbol.replace(/USDT$/, "")}</span>
                        <span className="text-white/55">{fmtPrice(item.price)}</span>
                        <span className={`text-right ${tone(item.change24h)}`}>{fmtPct(item.change24h)}</span>
                    </button>
                </li>
            ))}
        </ul>
    );
    const quiet = "group inline-flex items-center gap-2 text-[13px] font-medium text-white/80 border-b border-white/25 pb-0.5 hover:text-white hover:border-white transition-colors";

    return (
        <div style={{ ...THEMES[theme], ...FIGURE } as unknown as React.CSSProperties} className={`j-term cmd-ground flex min-h-[100dvh] flex-col text-white lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden ${SIDEBAR_WIDTH} ${theme === "light" ? "lumen lumen-term" : ""}`}>
            <TerminalSidebar demo={demo} />
            {arrival === "curtain" && <EnterCurtain onDone={arrived} />}
            <TerminalBar demo={demo} themed />
            <AlarmBanner hits={alarms.shown} onDismiss={alarms.dismiss} onOpen={select} />
            {rules && <RulesWorkspace engine={engine} open={rulesOpen} onClose={() => setRulesOpen(false)} history={alarms.history} sound={alarms.sound} setSound={alarms.setSound} onTest={alarms.test} onTestCritical={alarms.testCritical} simulated={tag} onLaunch={launch} blocked={!demo && opened && stage !== "review" ? "Close or review your current trade in Rules first." : null} />}
            <CriticalAlarm hits={alarms.critical} onConfirm={alarms.confirm} onOpen={select} tradeHref={account.active ? rulesHref : undefined} />

            <div style={desktop ? { gridTemplateColumns: `${shown.left ? `${shown.left}px` : "36px"} minmax(0,1fr) ${shown.right}px` } : { gridTemplateColumns: "minmax(0,1fr)" }} className={`grid min-h-0 flex-1 gap-2 p-0 max-lg:gap-0 max-lg:!grid-cols-[minmax(0,1fr)] max-lg:[&_.cmd-panel]:!rounded-none max-lg:[&_.cmd-panel]:!shadow-none lg:p-2 ${arrival === "curtain" ? "al-reveal" : arrival === "open" ? "al-reveal al-reveal--now" : ""}`}>
                {/* Markets */}
                <aside className="relative hidden min-h-0 lg:flex" aria-label="Markets">
                    {shown.left ? (
                        <>
                            <WatchPanel tickers={tickers} selected={symbol} onSelect={select} levels={levels.map((level) => ({ label: level.label, price: level.price }))} onCollapse={() => (wide ? saveLayout({ ...layout, left: 0 }) : setOpenedNarrow(false))} >
                                <MarketMovers crypto={cryptoNews} macro={macroNews} calendar={mounted} />
                            </WatchPanel>
                            <span onPointerDown={dragEdge("left")} title="Drag to resize" className="absolute inset-y-3 -right-[5px] z-10 w-[6px] cursor-col-resize rounded-full transition-colors hover:bg-[#4DD0E1]/40" />
                        </>
                    ) : (
                        <button type="button" onClick={() => (wide ? saveLayout({ ...layout, left: layout.left || 224 }) : setOpenedNarrow(true))} title="Show markets" aria-label="Show markets" className="cmd-panel flex w-full flex-col items-center gap-3 py-3 text-[12px] text-white/50 hover:text-white">
                            <span aria-hidden="true">›</span>
                            <span className="[writing-mode:vertical-rl]">Markets</span>
                        </button>
                    )}
                </aside>

                {/* The chart */}
                <main ref={screen.ref} className={`cmd-panel flex min-h-0 min-w-0 flex-col px-4 pb-3 pt-3 ${screen.active ? "h-screen !p-5" : ""}`}>
                    {/* On a phone the watchlist is a strip above the chart. */}
                    <div className="lg:hidden -mx-4 mb-2 flex gap-6 overflow-x-auto px-4 [scrollbar-width:none]">
                        {listStore.ready &&
                            list.map((item) => {
                                const quote = live?.bySymbol[item];
                                return (
                                    <button key={item} type="button" aria-pressed={item === symbol} onClick={() => select(item)} className={`flex min-h-[40px] flex-shrink-0 items-center text-left text-[14px] tabular-nums transition-colors ${item === symbol ? "text-white" : "text-white/45"}`}>
                                        <span className="font-medium">{item.replace(/USDT$/, "")}</span>
                                        {quote && <span className={`ml-2 ${tone(quote.change24h)}`}>{fmtPct(quote.change24h)}</span>}
                                    </button>
                                );
                            })}
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
                        <div className="flex items-baseline gap-x-3">
                            <h1 className="!text-xl md:!text-2xl text-white">{marketName(symbol)}</h1>
                            <span className="text-xs text-white/40">{marketFor(symbol)?.tracks ? `${marketFor(symbol)!.tracks} · ` : ""}{symbol} · Bybit USDT perpetual</span>
                        </div>
                        <div className="flex items-baseline gap-x-4">
                            <span className="font-logo text-3xl md:text-4xl font-light leading-none tabular-nums text-white">{ticker ? fmtPrice(ticker.price) : tickers.status === "loading" ? "…" : "Unavailable"}</span>
                            {ticker && <span className={`text-sm tabular-nums ${tone(ticker.change24h)}`}>{fmtPct(ticker.change24h)} <span className="text-white/35">24h</span></span>}
                        </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs font-medium">
                        <div className="flex gap-x-3.5 overflow-x-auto" role="group" aria-label="Timeframe">
                            {CHART_INTERVALS.map((item) => (
                                <button key={item.id} type="button" aria-pressed={interval === item.id} onClick={() => setIntervalId(item.id)} className={`nav-link flex-shrink-0 pb-0.5 tabular-nums ${interval === item.id ? "is-active" : ""}`}>
                                    {item.label}
                                </button>
                            ))}
                        </div>
                        <div className="flex items-center gap-x-4 gap-y-1.5 max-lg:-mx-4 max-lg:w-screen max-lg:overflow-x-auto max-lg:whitespace-nowrap max-lg:px-4 max-lg:py-1 max-lg:text-[13px] max-lg:[scrollbar-width:none] lg:flex-wrap">
                            {/* Four ways to see the same market. The label says so: without it the row reads as one long phrase. */}
                            <div className="flex items-baseline gap-x-3.5" role="group" aria-label="Chart view">
                                <span className="hidden font-normal text-white/40 lg:inline">View</span>
                                {(
                                    [
                                        ["candles", "Candles"],
                                        ["flow", "Order flow"],
                                        ["line", "Line"],
                                        ["tools", "TradingView chart"],
                                    ] as const
                                ).map(([id, text]) => (
                                    <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className={`nav-link pb-0.5 ${view === id ? "is-active" : ""}`}>
                                        {text}
                                    </button>
                                ))}
                                {view === "tools" && <Attribution href={tradingViewUrl(symbol)}>Powered by TradingView</Attribution>}
                            </div>
                            <span className="hidden sm:inline h-3 w-px bg-white/15" aria-hidden="true" />
                            <button type="button" aria-expanded={indicatorOpen} onClick={() => setIndicatorOpen((value) => !value)} className={`nav-link pb-0.5 ${indicatorOpen ? "is-active" : ""}`}>
                                Alture indicators
                            </button>
                            <PrivacyToggle className="nav-link hidden pb-0.5 sm:flex" />
                            {screen.supported && (
                                <button type="button" onClick={screen.toggle} title={screen.active ? "Exit fullscreen (Esc)" : "Fullscreen"} aria-label={screen.active ? "Exit fullscreen" : "Fullscreen"} className="nav-link hidden pb-0.5 sm:block">
                                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                                        {screen.active ? <path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" /> : <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" />}
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>

                    {indicatorOpen && (
                        <div className="cockpit-rise mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-white/[0.04] px-4 py-3 text-[13px] leading-relaxed text-white/70">
                            <p className="max-w-2xl">
                                <span className="text-white">The Alture &amp; Co. indicators are TradingView indicators.</span> They cannot be added to the charts of this terminal, and the TradingView chart embedded here does not load custom indicators either. To use them, open this market on TradingView and add them there from the Indicators menu.
                            </p>
                            <a href={tradingViewUrl(symbol, interval)} target="_blank" rel="noopener noreferrer" className="flex-shrink-0 rounded-lg border border-white/35 px-3 py-1.5 text-xs font-medium text-white hover:border-white transition-colors">
                                Open {symbol.replace(/USDT$/, "")} on TradingView ↗︎
                            </a>
                        </div>
                    )}

                    <div className={`mt-3 min-w-0 ${view === "flow" ? "lg:min-h-0 lg:flex-1 lg:overflow-y-auto" : "h-[46vh] min-h-[300px] lg:h-auto lg:min-h-0 lg:flex-1"}`}>
                        {mounted &&
                            (view === "candles" ? (
                                <TerminalChart symbol={symbol} interval={interval} levels={levels.map((level) => ({ label: level.label, price: level.price, color: level.color }))} trades={demo ? [] : account.trades} />
                            ) : view === "flow" ? (
                                <FlowChart symbol={symbol} interval={interval} fill={desktop || screen.active} />
                            ) : view === "line" ? (
                                <BrandChart symbol={symbol} interval={interval} levels={levels} />
                            ) : (
                                <AdvancedChart symbol={symbol} interval={interval} timezone={sessions.zone} />
                            ))}
                    </div>
                </main>

                {/* What is yours: the next thing to do, the trade, the journal, and what to read */}
                <aside className="relative flex min-h-0 flex-col gap-2 border-t border-white/[0.06] lg:overflow-y-auto lg:border-t-0" aria-label="Your workspace">
                    <span onPointerDown={dragEdge("right")} title="Drag to resize" className="absolute inset-y-3 left-0 z-10 hidden w-[6px] cursor-col-resize rounded-full transition-colors hover:bg-[#4DD0E1]/40 lg:block" />
                    <div className="hidden lg:block">
                        <StatePanel demo={demo} state={first.id === "orient" ? "idle" : account.active?.stage === "prepare" ? "planning" : "active"} detail={first.id === "orient" ? (rules ? "No trade is a position too. Prepare one only when your setup is there." : "No trade is a position too.") : first.note} href={first.id === "orient" ? (rules ? rulesHref : journalHref) : first.href} action={first.id === "orient" ? (rules ? prepareItem.action : "Open the journal") : first.action} rules={!rules ? null : <ReadinessBar engine={engine} critical={alarms.critical.length} live={engine.alarmRules.filter((r) => r.on).length} onOpen={() => setRulesOpen(true)} />} />
                    </div>
                    <div className="cmd-panel flex flex-col lg:min-h-[520px] lg:flex-shrink-0">
                    {/* With a trade open, the Trade tab just below already says it. */}
                    <div className={`flex-shrink-0 px-4 pb-4 pt-4 lg:hidden ${account.active ? "hidden" : ""}`}>
                        <p className={label}>{tag ? "Simulated account" : demo ? "Your workspace" : name ? `Welcome back, ${name}` : "Your workspace"}</p>
                        {first.id === "orient" ? (
                            <>
                                <p className="mt-2 text-[15px] font-medium text-white">{account.ready ? "Nothing pending." : " "}</p>
                                <p className="mt-1 text-[13px] leading-relaxed text-white/50">No trade is a position too.{rules ? " Prepare a setup only when you see one." : ""}</p>
                                <Link href={rules ? rulesHref : journalHref} className={`${quiet} mt-3`}>
                                    {rules ? prepareItem.action : "Open the journal"} <Arrow />
                                </Link>
                            </>
                        ) : (
                            <>
                                <p className="mt-2 text-[15px] font-medium text-white">{first.title}</p>
                                <p className="mt-1 text-[13px] leading-relaxed text-white/50">{first.note}</p>
                                <Link href={first.href} className="group mt-3 inline-flex items-center gap-2.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-[#e4e4e8] transition-colors lit">
                                    {first.action} <Arrow />
                                </Link>
                            </>
                        )}
                    </div>

                    <LiveTV />

                    <div className="flex flex-shrink-0 gap-x-5 overflow-x-auto border-b border-white/[0.06] px-4 max-lg:pb-1 max-lg:pt-3 max-lg:[&_button]:text-[14px]" role="tablist" aria-label="Workspace">
                        {tabs.map(([id, text]) => (
                            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTabChoice(id)} className={`nav-link flex-shrink-0 pb-2 text-xs font-medium ${id === "markets" ? "lg:hidden" : id === "journal" ? "max-lg:hidden" : ""} ${tab === id ? "is-active" : ""}`}>
                                {text}
                            </button>
                        ))}
                    </div>

                    <div className="min-h-0 flex-1 px-4 pb-8 pt-4 lg:overflow-y-auto">
                        {tab === "trade" && (
                            <div className="space-y-6">
                                {account.active && activeAsset && tradePlan ? (
                                    <div>
                                        <p className="flex items-baseline justify-between gap-3">
                                            <span className="text-lg font-medium tracking-tight text-white">
                                                {activeAsset.name} <span className={account.active.plan.direction === "Long" ? "text-[#4DD0E1]" : "text-[#E955A8]"}>{account.active.plan.direction.toLowerCase()}</span>
                                            </span>
                                            <span className="text-[12px] font-semibold text-white/55">{stage === "review" ? "Closed, not recorded" : STAGE[account.active.stage]}{tag ? " · simulated" : ""}</span>
                                        </p>
                                        <dl className="mt-4 grid grid-cols-3 gap-x-3 gap-y-4 text-[13px] tabular-nums">
                                            {(
                                                [
                                                    [opened ? "Entry" : "Planned entry", tradePlan.entry !== null ? fmtPrice(tradePlan.entry) : "—", "text-white"],
                                                    ["Stop loss", tradePlan.stop !== null ? fmtPrice(tradePlan.stop) : "—", "text-[#E955A8]"],
                                                    ["Take profit", tradePlan.target !== null ? fmtPrice(tradePlan.target) : "—", "text-[#4DD0E1]"],
                                                    ["Size", tradePlan.quantity !== null ? `${tradePlan.quantity} ${activeAsset.unit}` : "—", "text-white"],
                                                    ["Planned risk", tradePlan.risk !== null ? money(tradePlan.risk) : "—", "text-white"],
                                                    ["Exposure", tradePlan.notional !== null ? money(tradePlan.notional) : "—", "text-white"],
                                                ] as const
                                            ).map(([term, value, color]) => (
                                                <div key={term} className="min-w-0">
                                                    <dt className="text-[12px] text-white/40">{term}</dt>
                                                    <dd className={`truncate ${color}`}>{value}</dd>
                                                </div>
                                            ))}
                                        </dl>
                                        {estimate !== null && (
                                            <p className="mt-4 text-[13px] leading-relaxed text-white/45">
                                                <span className={`mr-2 text-[15px] font-medium tabular-nums ${tone(estimate)}`}>{signed(estimate)}</span>
                                                unrealised, estimated from the Bybit price. Not an account figure.
                                            </p>
                                        )}
                                        {/* The real trade is closed and reviewed on its own page; the simulated one simply ends. */}
                                        {demo ? (
                                            <button type="button" onClick={() => setDemoTrade(null)} className="mt-5 text-[14px] text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
                                                Close the simulated trade
                                            </button>
                                        ) : (
                                            <Link href={rulesHref} className="mt-5 inline-block text-[14px] text-white underline decoration-white/30 underline-offset-4 lg:hidden">
                                                Manage or close this trade
                                            </Link>
                                        )}
                                        {activeAsset.feed && activeAsset.feed !== symbol && (
                                            <button type="button" onClick={() => select(activeAsset.feed!)} className={`${quiet} mt-4`}>
                                                Show it on the chart
                                            </button>
                                        )}
                                    </div>
                                ) : (
                                    <p className="text-[13px] leading-relaxed text-white/55">{account.ready ? "No trade in progress." : " "}</p>
                                )}

                                {/* Never offered once the day limit is reached, nor over a real open trade. */}
                                {rules && !limitReached && (demo || !opened) && (
                                    <button type="button" onClick={() => setRulesOpen(true)} className="w-full rounded-full bg-[var(--j-active)] py-3.5 text-[15px] font-medium text-[var(--j-activeink)] lg:hidden">
                                        Plan a trade
                                    </button>
                                )}
                                {rules ? (
                                <button type="button" onClick={() => setRulesOpen(true)} className="flex w-full items-center justify-between border-y border-[var(--j-line)] py-3 text-left text-[13px]">
                                    <span>
                                        <span className="block">Live rules</span>
                                        <span className="text-[11.5px] text-[var(--j-mu)]">{engine.alarmRules.length ? `${engine.alarmRules.filter((r) => r.on).length} watching this trade` : "Nothing to watch without an open trade"} · {alarms.history.length} alerts logged</span>
                                    </span>
                                    <span className="text-[var(--j-mu)]">Open rules →</span>
                                </button>
                                ) : (
                                    <p className="border-y border-[var(--j-line)] py-3 text-[13px] text-[var(--j-mu)]">Rules and alarms come with AltureLock. <Link href="/alturelock#pricing" className="border-b border-white/30 text-white hover:border-white">See the plans</Link></p>
                                )}

                                {!limitReached && <RiskCalculator asset={symbol.replace(/USDT$/, "")} price={ticker ? ticker.price : null} />}

                                {!demo && (today.length > 0 || limits?.maxTrades !== undefined || limits?.maxLosses !== undefined) && (
                                    <div>
                                        <p className={`${label} mb-2`}>Today</p>
                                        <p className="text-[13px] tabular-nums text-white/75">
                                            {today.length} {today.length === 1 ? "trade" : "trades"}
                                            {today.length > 0 && <span className={`ml-2 ${tone(today.reduce((sum, trade) => sum + trade.profitLoss, 0))}`}>{signed(today.reduce((sum, trade) => sum + trade.profitLoss, 0))}</span>}
                                        </p>
                                        {(limits?.maxTrades !== undefined || limits?.maxLosses !== undefined) && (
                                            <p className={`mt-1 text-[13px] ${limitReached ? "text-[#FACC15]" : "text-white/45"}`}>
                                                {limitReached ? `${limitText[0].toUpperCase()}${limitText.slice(1)}. This is where you said you would stop.` : `Your limits: ${[limits?.maxTrades !== undefined ? `${limits.maxTrades} trades` : "", limits?.maxLosses !== undefined ? `${limits.maxLosses} losses` : ""].filter(Boolean).join(", ")} a day.`}
                                            </p>
                                        )}
                                    </div>
                                )}

                                <div>
                                    <p className={`${label} mb-2 flex items-baseline justify-between`}>
                                        <span>Exchange positions{tag ? " · simulated" : ""}</span>
                                        {account.positionsAt && !demo && <span className="normal-case tracking-normal">{since(now - account.positionsAt)} ago</span>}
                                    </p>
                                    {account.positions.length > 0 ? (
                                        <ul className="space-y-2">
                                            {account.positions.map((position) => (
                                                <li key={`${position.instrument}-${position.direction}`} className="flex items-baseline justify-between gap-3 text-[13px] tabular-nums">
                                                    <span className="text-white">
                                                        {position.instrument.replace(/USDT$/, "")} <span className={position.direction === "Long" ? "text-[#4DD0E1]" : "text-[#E955A8]"}>{position.direction.toLowerCase()}</span>
                                                        <span className="ml-2 text-white/40">
                                                            {position.quantity} at {fmtPrice(position.entryPrice)}
                                                        </span>
                                                    </span>
                                                    <span className={tone(position.unrealisedPnl)}>{signed(position.unrealisedPnl)}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : account.connected ? (
                                        <p className="text-[13px] text-white/55">None at the last sync.</p>
                                    ) : (
                                        <p className="text-[13px] leading-relaxed text-white/55">
                                            No exchange account is connected, so positions, balance and account risk are not shown.{" "}
                                            <Link href="/alturelock/connections" className="text-white border-b border-white/30 hover:border-white">
                                                Connect one
                                            </Link>
                                        </p>
                                    )}
                                </div>

                                {/* At the trader's own limit for the day, the terminal does not offer another setup. */}
                                {rules && (account.active || !limitReached) && (
                                    <Link href={rulesHref} className={quiet}>
                                        {account.active ? "Open the trade" : prepareItem.action} <Arrow />
                                    </Link>
                                )}
                            </div>
                        )}

                        {tab === "journal" && (
                            <div>
                                <p className={`${label} mb-2`}>{tag ? "Simulated results" : "Net result"} · last 30 days</p>
                                {month.length > 0 ? (
                                    <>
                                        <p className={`font-logo text-4xl font-light leading-none tabular-nums ${tone(net)}`}>{signed(net)}</p>
                                        <p className="mt-2 text-[13px] tabular-nums text-white/50">
                                            {month.length} {month.length === 1 ? "trade" : "trades"} · {Math.round((month.filter((trade) => trade.profitLoss > 0).length / month.length) * 100)}% won
                                        </p>
                                    </>
                                ) : (
                                    <p className="text-[13px] leading-relaxed text-white/55">{account.ready ? (closed.length > 0 ? "No trades closed in the last 30 days." : "No trades yet. A trade appears here once it is reviewed in Rules or imported from a connection.") : " "}</p>
                                )}

                                {lastTrade && !demo && (
                                    <div className="mt-6">
                                        <p className={`${label} mb-1`}>
                                            Last trade · {assetFor(lastTrade.instrument)?.name ?? lastTrade.instrument} {lastTrade.direction.toLowerCase()} <span className={`normal-case tracking-normal ${tone(lastTrade.profitLoss)}`}>{signed(lastTrade.profitLoss)}</span>
                                        </p>
                                        <TradeRecap trade={lastTrade} bare />
                                    </div>
                                )}

                                {closed.length > 0 && (
                                    <ul className="mt-6">
                                        {closed.slice(0, 6).map((trade) => (
                                            <li key={trade.id}>
                                                <Link href={journalHref} className="grid grid-cols-[3.2rem_1fr_auto] items-baseline gap-x-3 py-1.5 text-[13px] hover:bg-white/[0.04] transition-colors">
                                                    <span className="text-[12px] tabular-nums text-white/40">{new Date(trade.closedAt).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span>
                                                    <span className="truncate text-white">
                                                        {assetFor(trade.instrument)?.name ?? trade.instrument} <span className={`text-xs ${trade.direction === "Long" ? "text-[#4DD0E1]" : "text-[#E955A8]"}`}>{trade.direction.toLowerCase()}</span>
                                                    </span>
                                                    <span className={`tabular-nums ${tone(trade.profitLoss)}`}>{signed(trade.profitLoss)}</span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                <Link href={journalHref} className={`${quiet} mt-6`}>
                                    Open the journal <Arrow />
                                </Link>
                            </div>
                        )}

                        {tab === "news" && (
                            <div className="space-y-8">
                                <BriefingPanel briefing={briefing} />
                                <NewsPanel crypto={cryptoNews} macro={macroNews} />
                            </div>
                        )}

                        {tab === "calendar" && (
                            <div>
                                <div className="mb-3 flex items-baseline justify-between gap-4">
                                    <div className="flex gap-x-4" role="group" aria-label="Importance">
                                        {(
                                            [
                                                [true, "High importance"],
                                                [false, "All events"],
                                            ] as const
                                        ).map(([value, text]) => (
                                            <button key={text} type="button" aria-pressed={highOnly === value} onClick={() => setHighOnly(value)} className={`nav-link pb-0.5 text-xs font-medium ${highOnly === value ? "is-active" : ""}`}>
                                                {text}
                                            </button>
                                        ))}
                                    </div>
                                    <a href="https://www.tradingview.com/economic-calendar/" target="_blank" rel="noopener noreferrer nofollow" className="text-[12px] text-white/35 hover:text-white transition-colors">
                                        by TradingView ↗︎
                                    </a>
                                </div>
                                <div className="-mx-2 h-[64vh] min-h-[420px]">{mounted && <EconomicCalendar highOnly={highOnly} />}</div>
                                <ul className="mt-5 space-y-1.5 lg:hidden">
                                    {sessions.rows.map(({ session, state, next }) => (
                                        <li key={session.id} className="flex items-baseline justify-between gap-4 text-[13px]">
                                            <span className={state.open ? "text-white" : "text-white/60"}>{session.name}</span>
                                            <span className="tabular-nums text-white/45">{next}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {tab === "markets" && (
                            <div className="-mx-4 space-y-6">
                                <Watchlist tickers={tickers} compact selected={symbol} onSelect={select} />
                                {factsList}
                                {moversList && (
                                    <div>
                                        <p className={`${label} mb-2 px-4`}>Movers · 24h</p>
                                        {moversList}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    </div>
                </aside>
            </div>

            {mounted && opened && stage !== "review" && account.active && activeAsset?.feed && tradePlan && (
                <MiniTrade symbol={activeAsset.feed} name={activeAsset.name} direction={account.active.plan.direction} entry={tradePlan.entry} stop={tradePlan.stop} target={tradePlan.target} price={tradePrice ?? null} estimate={estimate} openedAgo={since(openedAgo)} demo={demo} href={base} />
            )}
            <StatusLine source={live ? `Bybit public data · ${hhmm(live.fetchedAt)}` : tickers.status === "loading" ? "Connecting to the market…" : "Market data unavailable"} demo={tag} />
        </div>
    );
};

export default CockpitOS;
