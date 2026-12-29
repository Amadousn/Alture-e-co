"use client";

import { useEffect, useState } from "react";
import type { ClosedTrade, OpenPosition } from "@/utils/bybit";
import JournalStudio from "./journal-studio";
import { INDEX_CLOSES } from "./index-levels";

// Invented trades for the public demo. Each row is
// [months ago, day of month, instrument, direction, entry, exit, quantity, setup].
// Weekdays only, and deliberately uneven: some weeks have two trades, some five.
// Entries and exits sit inside each instrument's real Bybit range for that
// day (taken 2026-10-10), on its real tick and lot size.
const SAMPLE: [number, number, string, "Long" | "Short", number, number, number, "Continuation" | "Reversal"][] = [
    [0, 13, "BTCUSDT", "Short", 83596.0, 83328.7, 3.0, "Continuation"],
    [0, 14, "ETHUSDT", "Short", 2506.45, 2451.01, 100.0, "Continuation"],
    [0, 15, "SOLUSDT", "Short", 101.51, 105.55, 300.0, "Reversal"],
    [0, 16, "BTCUSDT", "Long", 82207.4, 82597.7, 3.0, "Continuation"],
    [0, 20, "BTCUSDT", "Short", 83232.0, 82784.5, 3.0, "Continuation"],
    [0, 21, "ETHUSDT", "Short", 2455.56, 2467.94, 100.0, "Reversal"],
    [0, 22, "SOLUSDT", "Long", 104.4, 104.67, 2300.0, "Continuation"],
    [0, 23, "BTCUSDT", "Short", 81961.7, 81688.4, 3.0, "Continuation"],
    [0, 27, "ETHUSDT", "Long", 2312.58, 2314.92, 100.0, "Reversal"],
    [0, 27, "BTCUSDT", "Short", 80338.8, 80537.2, 3.0, "Reversal"],
    [0, 1, "BTCUSDT", "Short", 83971, 83333.3, 2.977, "Continuation"],
    [0, 2, "ETHUSDT", "Short", 2722.08, 2708.4, 91.84, "Continuation"],
    [0, 2, "HYPEUSDT", "Long", 88.215, 88.13, 2833.99, "Reversal"],
    [0, 6, "XRPUSDT", "Long", 1.4997, 1.4985, 166700, "Continuation"],
    [0, 7, "BTCUSDT", "Long", 84066.4, 84745.4, 2.974, "Continuation"],
    [0, 7, "SOLUSDT", "Short", 118.24, 117.57, 2114.3, "Continuation"],
    [0, 9, "BTCUSDT", "Long", 82024.3, 82722.6, 3.048, "Reversal"],
    [1, 1, "BTCUSDT", "Long", 76913.1, 77461.1, 3.25, "Continuation"],
    [1, 2, "ETHUSDT", "Short", 2404.24, 2392.88, 103.98, "Continuation"],
    [1, 2, "HYPEUSDT", "Long", 81.923, 81.87, 3051.65, "Continuation"],
    [1, 4, "BTCUSDT", "Short", 80070.8, 79319.1, 3.122, "Reversal"],
    [1, 8, "SOLUSDT", "Long", 102.4, 102.3, 2441.4, "Continuation"],
    [1, 10, "BTCUSDT", "Long", 77285.4, 77917.3, 3.235, "Continuation"],
    [1, 14, "XRPUSDT", "Short", 1.4106, 1.4021, 177230, "Continuation"],
    [1, 15, "BTCUSDT", "Short", 75976.7, 76079.9, 3.29, "Reversal"],
    [1, 15, "ETHUSDT", "Long", 2385.01, 2402.78, 104.82, "Continuation"],
    [1, 15, "SOLUSDT", "Long", 99.54, 99.9, 2511.6, "Continuation"],
    [1, 17, "HYPEUSDT", "Long", 80.846, 81.681, 3092.3, "Continuation"],
    [1, 18, "BTCUSDT", "Long", 77626.3, 78309.8, 3.221, "Reversal"],
    [1, 22, "SOLUSDT", "Short", 116.19, 116.25, 2151.6, "Continuation"],
    [1, 24, "BTCUSDT", "Long", 83475.3, 84377, 2.995, "Continuation"],
    [1, 24, "ETHUSDT", "Short", 2658.49, 2661.79, 94.04, "Continuation"],
    [1, 24, "XRPUSDT", "Long", 1.4801, 1.4785, 168908, "Reversal"],
    [1, 24, "HYPEUSDT", "Short", 90.64, 90.576, 2758.16, "Continuation"],
    [1, 29, "BTCUSDT", "Short", 83993.4, 83356.4, 2.976, "Continuation"],
    [1, 30, "HYPEUSDT", "Long", 87.219, 87.881, 2866.35, "Continuation"],
    [2, 4, "BTCUSDT", "Long", 63468.8, 64006.8, 3.939, "Reversal"],
    [2, 6, "ETHUSDT", "Short", 1908.51, 1910.91, 130.99, "Continuation"],
    [2, 11, "BTCUSDT", "Short", 64096.5, 63588.8, 3.9, "Continuation"],
    [2, 13, "HYPEUSDT", "Long", 56.797, 57.167, 4401.64, "Continuation"],
    [2, 18, "BTCUSDT", "Long", 64349.4, 64238.4, 3.885, "Reversal"],
    [2, 20, "ETHUSDT", "Long", 2296.05, 2312.51, 108.88, "Continuation"],
    [2, 25, "BTCUSDT", "Short", 79849.3, 79155.4, 3.131, "Continuation"],
    [2, 27, "XRPUSDT", "Long", 1.4217, 1.4206, 175846, "Continuation"],
    [2, 28, "BTCUSDT", "Long", 77734.9, 78451.5, 3.216, "Reversal"],
];

// Bybit's base perpetual fees: the demo trader enters with a limit order (maker)
// and exits at market (taker), as most planned trades do.
const MAKER_FEE = 0.0002;
const TAKER_FEE = 0.00055;
const LEVERAGE = 20;
// Position sizes are scaled down so the demo shows a modest, believable account.
const DEMO_SCALE = 0.35;

const cents = (value: number) => Math.round(value * 100) / 100;
// Quantities rounded to each instrument's lot size on Bybit.
const LOT: Record<string, number> = { BTCUSDT: 0.001, ETHUSDT: 0.01, SOLUSDT: 0.1, XRPUSDT: 1, HYPEUSDT: 0.01 };
const sized = (instrument: string, quantity: number) => {
    const lot = LOT[instrument] ?? 0.001;
    return Number((Math.round(quantity / lot) * lot).toFixed(6));
};

// The demo trader has two accounts on the same exchange; every third trade is on the second one.
export const SAMPLE_ACCOUNTS = [
    { id: "main", name: "Bybit · Main" },
    { id: "sub", name: "Bybit · Account 02" },
    { id: "prop", name: "Prop firm · 150K" },
] as const;
export type SampleAccount = (typeof SAMPLE_ACCOUNTS)[number]["id"];
export const accountOf = (i: number): SampleAccount => (i % 3 === 2 ? "sub" : "main");

// A funded futures account, as it arrives from a Tradovate Performance file.
// Invented trades, moved onto a real session at the real index level when built.
// [months ago, day, contract, direction, entry, stop, target, exit, contracts, setup].
// Micro E-mini Nasdaq-100 is $2 a point, Micro E-mini S&P 500 $5 a point; fees are a flat round-trip per contract.
const POINT: Record<string, number> = { MNQ: 2, MES: 5 };
const PROP_FEE = 1.5;
const PROP: [number, number, "MNQ" | "MES", "Long" | "Short", number, number, number, number, number, "Continuation" | "Reversal"][] = [
    [0, 3, "MNQ", "Long", 21012.25, 20987.25, 21062.25, 21062.25, 4, "Continuation"],
    [0, 4, "MES", "Short", 6031.5, 6039.5, 6015.5, 6039.5, 3, "Reversal"],
    [0, 6, "MNQ", "Short", 21140.5, 21165.5, 21090.5, 21101.75, 4, "Continuation"],
    [0, 10, "MNQ", "Long", 20955.0, 20930.0, 21005.0, 20930.0, 4, "Reversal"],
    [0, 11, "MES", "Long", 6002.25, 5994.25, 6018.25, 6018.25, 3, "Continuation"],
    [0, 12, "MNQ", "Long", 21030.75, 21005.75, 21080.75, 21071.0, 4, "Continuation"],
    [1, 6, "MNQ", "Short", 20880.5, 20905.5, 20830.5, 20830.5, 4, "Continuation"],
    [1, 8, "MES", "Long", 5961.0, 5953.0, 5977.0, 5953.0, 3, "Reversal"],
    [1, 13, "MNQ", "Long", 20790.25, 20765.25, 20840.25, 20840.25, 4, "Continuation"],
    [1, 15, "MNQ", "Short", 20912.0, 20937.0, 20862.0, 20937.0, 4, "Reversal"],
    [1, 20, "MES", "Short", 5988.75, 5996.75, 5972.75, 5972.75, 3, "Continuation"],
    [1, 22, "MNQ", "Long", 20844.5, 20819.5, 20894.5, 20879.25, 4, "Continuation"],
    [1, 27, "MNQ", "Long", 20968.0, 20943.0, 21018.0, 21018.0, 4, "Continuation"],
    [2, 9, "MES", "Long", 5902.5, 5894.5, 5918.5, 5918.5, 3, "Continuation"],
    [2, 14, "MNQ", "Short", 20610.75, 20635.75, 20560.75, 20635.75, 4, "Reversal"],
    [2, 21, "MNQ", "Long", 20705.0, 20680.0, 20755.0, 20755.0, 4, "Continuation"],
];
const CLOSE_DAYS = Object.keys(INDEX_CLOSES).sort();
const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
// Futures do not trade on Saturday, and these trades are taken in the US session,
// so only weekdays count; inside the known history, only real sessions.
const isSession = (ms: number) => {
    const d = isoDay(ms);
    if (d >= CLOSE_DAYS[0] && d <= CLOSE_DAYS[CLOSE_DAYS.length - 1]) return d in INDEX_CLOSES;
    const w = new Date(ms).getUTCDay();
    return w !== 0 && w !== 6 && !/-(12-25|01-01)$/.test(d);
};
// The index before that session and the way it moved during it.
const levelOn = (ms: number, contract: "MNQ" | "MES") => {
    const i = contract === "MNQ" ? 0 : 1;
    const before = CLOSE_DAYS.filter((d) => d < isoDay(ms));
    const prev = INDEX_CLOSES[before[before.length - 1] ?? CLOSE_DAYS[0]][i];
    const close = INDEX_CLOSES[isoDay(ms)]?.[i] ?? prev;
    return { prev, move: close - prev };
};
// Stops wide enough for today's index levels: 75 points on MNQ, 16 on MES.
const WIDEN = { MNQ: 3, MES: 2 };
const tick = (v: number) => Math.round(v * 4) / 4;
const buildProp = (now: Date): ClosedTrade[] => {
    const DAY = 86_400_000;
    const used = new Set<string>();
    return PROP.flatMap(([monthsAgo, written, contract, direction, entry, stop, target, exit, quantity, setup], i) => {
        const dir = direction === "Long" ? 1 : -1;
        const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - monthsAgo, 1)).getUTCMonth();
        const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - monthsAgo, written);
        // The nearest free session of that month; first choice, one that moved the way the trade did.
        const near = [0, -1, 1, -2, 2, -3, 3, -4, 4].map((k) => start + k * DAY).filter((ms) => new Date(ms).getUTCMonth() === month && isSession(ms) && !used.has(isoDay(ms)));
        const way = Math.sign(exit - entry);
        const day = near.find((ms) => Math.sign(levelOn(ms, contract).move) === way) ?? near[0];
        if (day === undefined) return [];
        used.add(isoDay(day));
        const level = levelOn(day, contract);
        const entryPrice = tick(level.prev + level.move * 0.35);
        const at = (price: number) => tick(entryPrice + (price - entry) * WIDEN[contract]);
        const exitPrice = at(exit);
        const fee = cents(PROP_FEE * quantity);
        // US session, from 15:35 UTC.
        const openedAt = day + (15 * 60 + 35 + ((i * 11) % 50)) * 60_000;
        return [{
            id: `prop-${i}`,
            instrument: contract,
            direction,
            setup,
            entryPrice,
            exitPrice,
            stopLoss: at(stop),
            takeProfit: at(target),
            quantity,
            leverage: 1,
            positionSize: cents(entryPrice * POINT[contract] * quantity),
            fee,
            profitLoss: cents((exitPrice - entryPrice) * dir * POINT[contract] * quantity - fee),
            openedAt,
            closedAt: openedAt + (20 + ((i * 37) % 140)) * 60 * 1000,
        } as ClosedTrade];
    });
};

export function buildSample(only?: SampleAccount): { trades: ClosedTrade[]; positions: OpenPosition[] } {
    const now = new Date();
    const year = now.getUTCFullYear();
    const month = now.getUTCMonth();
    const trades = SAMPLE.map(([monthsAgo, day, instrument, direction, entryPrice, exitPrice, written, setup], i) => {
        const quantity = sized(instrument, written * DEMO_SCALE);
        // Fees and P&L are worked out from the prices and the quantity, never
        // the other way round, so every figure on a trade agrees with the rest.
        const fee = cents(entryPrice * quantity * MAKER_FEE + exitPrice * quantity * TAKER_FEE);
        const gross = (exitPrice - entryPrice) * quantity * (direction === "Long" ? 1 : -1);
        // Spread across the trading day so same-day trades stay in order.
        const closedAt = Date.UTC(year, month - monthsAgo, day, 8 + (i % 6) * 2, 15 + ((i * 7) % 40), (i * 13) % 60);
        // Held anywhere from about half an hour to nine hours.
        const heldMinutes = 35 + ((i * 97) % 510);
        return {
            id: `sample-${i}`,
            instrument,
            direction,
            setup,
            entryPrice,
            exitPrice,
            quantity,
            leverage: LEVERAGE,
            positionSize: cents(entryPrice * quantity),
            fee,
            profitLoss: cents(gross - fee),
            openedAt: closedAt - heldMinutes * 60 * 1000,
            closedAt,
        };
    })
        .filter((trade) => only !== "prop" && (!only || accountOf(Number(trade.id.slice(7))) === only) as boolean)
        .map((trade) => trade as ClosedTrade)
        .concat(!only || only === "prop" ? buildProp(now) : [])
        // The current month only shows days that have already happened.
        .filter((trade) => trade.closedAt <= now.getTime())
        .sort((a, b) => b.closedAt - a.closedAt);
    const positions: OpenPosition[] = [
        { instrument: "BTCUSDT", direction: "Long", entryPrice: 82560, markPrice: 82790, quantity: sized("BTCUSDT", 3.028 * DEMO_SCALE), leverage: LEVERAGE, positionSize: cents(82560 * sized("BTCUSDT", 3.028 * DEMO_SCALE)), unrealisedPnl: cents((82790 - 82560) * sized("BTCUSDT", 3.028 * DEMO_SCALE)), openedAt: now.getTime() - 3 * 60 * 60 * 1000 },
    ];
    return { trades, positions: only === "sub" || only === "prop" ? [] : positions };
}

// The sample trades are dated relative to today, so their written prices would not
// match the market on those days. Each trade is moved onto the real Bybit price at
// its entry time; its move in percent and its position size in dollars are kept,
// so every result, fee and statistic stays the same while the chart agrees with it.
type Row = { t: number; o: number; h: number; l: number; c: number };
const history = new Map<string, Promise<Row[]>>();
const candles = (symbol: string, interval: string) => {
    const key = `${symbol}|${interval}`;
    if (!history.has(key)) history.set(key, fetch(`/api/market/klines?symbol=${symbol}&interval=${interval}&limit=1000`).then((r) => (r.ok ? r.json() : { candles: [] })).then((j) => j.candles ?? []).catch(() => []));
    return history.get(key)!;
};
export async function anchorSample(data: { trades: ClosedTrade[]; positions: OpenPosition[] }) {
    const symbols = [...new Set([...data.trades.filter((t) => !t.id.startsWith("prop-")).map((t) => t.instrument), ...data.positions.map((p) => p.instrument)])];
    const series = Object.fromEntries(await Promise.all(symbols.map(async (s) => [s, { h1: await candles(s, "60"), h4: await candles(s, "240") }] as const)));
    const round = (value: number, like: number) => Number(value.toPrecision(like >= 1000 ? 7 : like >= 1 ? 6 : 5));
    // On the trade's day, an entry whose stop and target hold on the real candles: a winner
    // reaches its 2R target before its stop, a loser is stopped before its target. The exit
    // is a price the market touched for the first time in the closing candle.
    const DAY = 86_400_000;
    const trades = data.trades.map((t) => {
        if (t.id.startsWith("prop-")) return t;
        const opened = t.openedAt ?? t.closedAt;
        const recent = Date.now() - opened < 40 * DAY;
        const rows = recent ? series[t.instrument].h1 : series[t.instrument].h4;
        const size = recent ? 3_600_000 : 14_400_000;
        const day = Math.floor(t.closedAt / DAY) * DAY;
        const wanted = t.direction === "Long" ? 1 : -1;
        const won = (t.exitPrice - t.entryPrice) * wanted > 0;
        const want = Math.max(Math.abs(t.exitPrice - t.entryPrice) / t.entryPrice, 0.002);
        const search = (dir: number) => {
            let best: { i: number; j: number; reach: number; score: number } | null = null;
            for (let i = 0; i < rows.length; i++) {
                if (rows[i].t < day || rows[i].t >= day + DAY) continue;
                const entry = rows[i].o;
                let up = 0;
                let down = 0;
                for (let j = i; j < rows.length && rows[j].t + size <= Math.min(day + DAY, Date.now()); j++) {
                    const row = rows[j];
                    const nowUp = Math.max(up, dir > 0 ? row.h - entry : entry - row.l);
                    const nowDown = Math.max(down, dir > 0 ? entry - row.l : row.h - entry);
                    // Just inside the candle's extreme, so the level is really traded.
                    const reach = (won ? nowUp : nowDown) * 0.97;
                    const fresh = reach > (won ? up : down);
                    const holds = won ? nowDown < reach / 2 : nowUp < reach * 2;
                    if (fresh && holds && reach / entry > 0.0015) {
                        const level = entry + (won ? dir : -dir) * reach;
                        const score = Math.abs(reach / entry - want) / want + (2 * Math.abs(row.c - level)) / reach;
                        if (!best || score < best.score) best = { i, j, reach, score };
                    }
                    up = nowUp;
                    down = nowDown;
                }
            }
            return best as { i: number; j: number; reach: number; score: number } | null;
        };
        const same = search(wanted);
        const found = same ?? search(-wanted);
        if (!found) return t;
        const dir = same ? wanted : -wanted;
        const start = rows[found.i];
        const end = rows[found.j];
        const tick = start.o >= 1000 ? 10 : start.o >= 1 ? 1000 : 10000;
        const at = (value: number) => Math.round(value * tick) / tick;
        const entryPrice = start.o;
        const risk = won ? found.reach / 2 : found.reach;
        const stopLoss = at(entryPrice - dir * risk);
        const takeProfit = at(entryPrice + dir * risk * 2);
        const exitPrice = won ? takeProfit : stopLoss;
        const quantity = Number((t.positionSize / entryPrice).toPrecision(4));
        const fee = cents(entryPrice * quantity * MAKER_FEE + exitPrice * quantity * TAKER_FEE);
        const gross = (exitPrice - entryPrice) * quantity * dir;
        return { ...t, direction: (dir > 0 ? "Long" : "Short") as ClosedTrade["direction"], entryPrice, exitPrice, quantity, positionSize: cents(entryPrice * quantity), fee, profitLoss: cents(gross - fee), openedAt: start.t + 60_000, closedAt: end.t + size - 60_000, takeProfit, stopLoss };
    });
    const now = Date.now();
    const positions = data.positions.map((p) => {
        const rows = series[p.instrument].h1;
        const mark = rows.length ? rows[rows.length - 1].c : null;
        if (!mark) return p;
        const f = mark / p.markPrice;
        const quantity = Number((p.quantity / f).toPrecision(4));
        return { ...p, entryPrice: round(p.entryPrice * f, mark), markPrice: mark, quantity, positionSize: cents(p.entryPrice * f * quantity), unrealisedPnl: p.unrealisedPnl, openedAt: p.openedAt ?? now };
    });
    return { trades: trades.sort((a, b) => b.closedAt - a.closedAt), positions };
}


// Each account lands near a set net result per month, uneven from month to month
// (from about $11K to $23K in all, never two months alike). Sizes are scaled, prices
// are kept, so every fee and result on a trade still agrees with its prices.
const MONTH_TARGET: Record<SampleAccount, number[]> = { main: [9842, 6317, 12618, 8186, 11240], sub: [1883, 961, 2368, 1274, 1540], prop: [6461, 4293, 8138, 5347, 7020] };
const accountOfTrade = (t: ClosedTrade): SampleAccount => (t.id.startsWith("prop-") ? "prop" : accountOf(Number(t.id.slice(7))));
export function toMonthTargets<T extends { trades: ClosedTrade[]; positions: OpenPosition[] }>(data: T): T {
    const groups = new Map<string, ClosedTrade[]>();
    for (const t of data.trades) {
        const d = new Date(t.closedAt);
        const key = `${accountOfTrade(t)}|${d.getUTCFullYear()}-${d.getUTCMonth()}`;
        groups.set(key, [...(groups.get(key) ?? []), t]);
    }
    const factor = new Map<string, number>();
    // The demo trader sizes a trade by its risk: no loss is larger than an average win.
    const trim = new Map<string, number>();
    for (const [key, list] of groups) {
        const wins = list.filter((t) => t.profitLoss > 0);
        const cap = wins.length ? wins.reduce((sum, t) => sum + t.profitLoss, 0) / wins.length : 0;
        if (cap && !key.startsWith("prop")) for (const t of list) if (-t.profitLoss > cap) trim.set(t.id, cap / -t.profitLoss);
        const net = list.reduce((sum, t) => sum + t.profitLoss * (trim.get(t.id) ?? 1), 0);
        const [acc, ym] = key.split("|");
        const [y, m] = ym.split("-").map(Number);
        const list4 = MONTH_TARGET[acc as SampleAccount];
        const target = list4[(y * 12 + m) % list4.length];
        factor.set(key, net > 0 ? Math.min(40, Math.max(0.5, target / net)) : 1);
    }
    const trades = data.trades.map((t) => {
        const d = new Date(t.closedAt);
        const f = (factor.get(`${accountOfTrade(t)}|${d.getUTCFullYear()}-${d.getUTCMonth()}`) ?? 1) * (trim.get(t.id) ?? 1);
        if (f === 1) return t;
        const prop = t.id.startsWith("prop-");
        const quantity = prop ? Math.max(1, Math.round(t.quantity * f)) : Number((t.quantity * f).toPrecision(4));
        const k = quantity / t.quantity;
        return { ...t, quantity, positionSize: cents(t.positionSize * k), fee: cents((t.fee ?? 0) * k), profitLoss: cents(t.profitLoss * k) } as ClosedTrade;
    });
    return { ...data, trades };
}

export function useSample(account?: SampleAccount) {
    const [data, setData] = useState<{ trades: ClosedTrade[]; positions: OpenPosition[] } | null>(null);
    useEffect(() => {
        let cancelled = false;
        const base = buildSample(account);
        // Market prices make the sample match real candles. If they take longer than
        // 10 seconds, the sample shows as built, so the page is never left empty.
        let settled = false;
        const settle = (value: typeof base) => {
            if (cancelled || (settled && value === base)) return;
            // Real prices that arrive late still replace the stand-in: a trade never sits off its own chart.
            settled = true;
            setData(toMonthTargets(value));
        };
        const timer = setTimeout(() => settle(base), 10000);
        anchorSample(base).then(settle).catch(() => settle(base));
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [account]);
    return data;
}

// Built after mount: the dates depend on the visitor's clock, so rendering
// them on the server would not match what the browser draws.
const JournalDemo = ({ look, account, framed, lead }: { look?: Record<string, string>; account?: SampleAccount; framed?: boolean; lead?: React.ReactNode }) => {
    const data = useSample(account);

    if (!data)
        return (
            <p className="min-h-[70vh] px-1 pt-10 text-[15px] text-white/45" role="status">Opening the journal…</p>
        );

    return <JournalStudio sample trades={data.trades} positions={data.positions} look={look} framed={framed} lead={lead} />;
};

export default JournalDemo;
