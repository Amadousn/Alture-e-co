"use client";

// Hands-on labs for Module 1, on real historical candles (the same frozen Bybit data as the
// Introduction's simulator). The learner places orders and stops on the chart, then the
// hours that really followed are played, and the result is explained. Nothing is altered.

import { useMemo, useState } from "react";
import LessonChart from "../intro/lesson-chart";
import { STAGE } from "../intro/shared";
import { SCENARIOS, suggestion, type Scenario } from "@/utils/education-chart-data";

const UP = "#4DD0E1";
const DOWN = "#E955A8";
const btn = "rounded-sm bg-white px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-[#e4e4e8] disabled:opacity-30";
const seg = (on: boolean) => `rounded px-3 py-1.5 text-[13px] transition-colors ${on ? "bg-white text-black" : "text-white/65 hover:text-white"}`;
const fmt = (s: Scenario, v: number) => v.toLocaleString("en-US", { minimumFractionDigits: s.asset.digits, maximumFractionDigits: s.asset.digits });
const note = (s: Scenario) => `${s.asset.pair} perpetual · Bybit · 15-minute candles · ${s.when} · historical`;

// ---------------------------------------------------------------- orders

type OrderType = "market" | "limit" | "stop";
type Mission = { ask: string; type: OrderType; side: "below" | "above" | "none"; why: string };
const MISSIONS: Mission[] = [
    { ask: "You want to buy, but only if price pulls back lower first. Choose the order, then click the price on the chart where you would buy.", type: "limit", side: "below", why: "A limit buy waits below the price. It fills only if the market comes down to it, and pays the maker fee." },
    { ask: "You want to buy only if price breaks above the recent highs. Choose the order, then click the price above the market.", type: "stop", side: "above", why: "A stop buy waits above the price and becomes a market order once it is touched: that is how breakouts are entered." },
    { ask: "You need to be in the trade now, whatever the exact price. Choose the order.", type: "market", side: "none", why: "A market order fills at once at the best price available. Certain to fill, not certain of the price." },
];

export const OrderLab = ({ onDone }: { onDone: (tries: number) => void }) => {
    const s = SCENARIOS[0];
    const last = s.seen[s.seen.length - 1].c;
    const [m, setM] = useState(0);
    const [type, setType] = useState<OrderType | null>(null);
    const [price, setPrice] = useState<number | null>(null);
    const [played, setPlayed] = useState(false);
    const [misses, setMisses] = useState(0);
    const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
    const mission = MISSIONS[m];
    const all = useMemo(() => [...s.seen, ...s.next], [s]);

    const fill = useMemo(() => {
        if (!played || !type) return null;
        for (const c of s.next) {
            if (type === "market") return { at: c.o, t: c.t };
            if (type === "limit" && price !== null && c.l <= price) return { at: Math.min(price, c.o), t: c.t };
            if (type === "stop" && price !== null && c.h >= price) return { at: Math.max(price, c.o), t: c.t };
        }
        return null;
    }, [played, type, price, s]);

    const check = () => {
        if (type !== mission.type) {
            setMisses((x) => x + 1);
            setMsg({ ok: false, text: `Not this order. ${mission.why} Try again.` });
            return;
        }
        if (mission.side === "below" && (price === null || price >= last)) return setMsg({ ok: false, text: "Click a price below the current price: a limit buy waits underneath." });
        if (mission.side === "above" && (price === null || price <= last)) return setMsg({ ok: false, text: "Click a price above the current price: a stop buy waits overhead." });
        setMsg({ ok: true, text: mission.why });
        setPlayed(true);
    };
    const next = () => {
        if (m + 1 < MISSIONS.length) {
            setM(m + 1); setType(null); setPrice(null); setPlayed(false); setMsg(null);
        } else onDone(misses ? 2 : 1);
    };
    const levels = [
        { price: last, label: "Now", tone: "entry" as const },
        ...(price !== null && type !== "market" ? [{ price, label: type === "stop" ? "Stop buy" : "Limit buy", tone: "target" as const }] : []),
    ];
    return (
        <div>
            <p className="text-xs tabular-nums text-white/40">Mission {m + 1} of {MISSIONS.length}</p>
            <p className="mt-2 text-[16.5px] leading-relaxed text-white">{mission.ask}</p>
            <div className="mt-4 inline-flex rounded-md border border-white/15 p-0.5">
                {(["market", "limit", "stop"] as OrderType[]).map((t) => (
                    <button key={t} type="button" disabled={played} onClick={() => { setType(t); setMsg(null); }} className={seg(type === t)}>{t === "market" ? "Market" : t === "limit" ? "Limit" : "Stop"}</button>
                ))}
            </div>
            <div className="mt-4">
                <LessonChart className={STAGE} view={{ candles: all, minutes: 15, shown: played ? all.length : s.seen.length, start: s.seen.length, levels }} onPrice={played || type === "market" ? undefined : (p) => { setPrice(Number(p.toFixed(s.asset.digits))); setMsg(null); }} note={note(s)} />
            </div>
            <p className="mt-2 text-[13px] text-white/50">{type && type !== "market" && !played ? (price === null ? "Click on the chart to set the price." : `Your ${type} buy: ${fmt(s, price)}`) : `Price now: ${fmt(s, last)}`}</p>
            {!played && <button type="button" disabled={!type} onClick={check} className={`${btn} mt-4`}>Place the order</button>}
            {msg && <p className="mt-4 text-[14.5px] leading-relaxed" style={{ color: msg.ok ? UP : DOWN }}>{msg.text}</p>}
            {played && (
                <div className="mt-4 rounded-md border border-white/10 p-4 text-[14.5px] leading-relaxed text-white/80">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-white/40">What really happened next</p>
                    <p className="mt-2">{fill ? `Filled at ${fmt(s, fill.at)}${type === "market" ? ", the open of the next candle." : type === "stop" && fill.at > (price ?? 0) ? `, above your ${fmt(s, price!)}: that difference is slippage.` : "."}` : "Not filled: price never reached your order in the six hours that followed. A limit or stop order can wait and never fill, and that is often the right outcome."}</p>
                    <button type="button" onClick={next} className={`${btn} mt-4`}>{m + 1 < MISSIONS.length ? "Next mission" : "Finish the lab"}</button>
                </div>
            )}
        </div>
    );
};

// ---------------------------------------------------------------- risk

export const RiskLab = ({ onDone }: { onDone: (tries: number) => void }) => {
    const s = SCENARIOS[0];
    const plan = suggestion(s);
    const entry = s.seen[s.seen.length - 1].c;
    const [stop, setStop] = useState<number | null>(null);
    const [lev, setLev] = useState(10);
    const [played, setPlayed] = useState(false);
    const [tries, setTries] = useState(0);
    const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
    const account = 10000, riskPct = 1;
    const risk = (account * riskPct) / 100;
    const dist = stop !== null ? entry - stop : 0;
    const qty = dist > 0 ? risk / dist : 0;
    const liq = entry * (1 - 1 / lev);
    const swing = plan?.swing ?? Math.min(...s.seen.slice(-20).map((c) => c.l));
    const target = stop !== null ? entry + 2 * dist : null;
    const all = useMemo(() => [...s.seen, ...s.next], [s]);
    const lows = s.pivots.filter((p) => p.kind === "low").map((p) => ({ i: p.i, kind: "low" as const }));

    const result = useMemo(() => {
        if (!played || stop === null || target === null) return null;
        for (const c of s.next) {
            if (c.l <= stop) return { r: -1, text: "The stop was hit. You lost exactly what you planned: 1R, $100, 1% of the account. The plan did its job." };
            if (c.h >= target) return { r: 2, text: "The target at 2R was reached: +$200, twice what you risked." };
        }
        const close = s.next[s.next.length - 1].c;
        const r = (close - entry) / dist;
        return { r, text: `Neither the stop nor the target was reached in six hours. The trade is ${r >= 0 ? "up" : "down"} ${Math.abs(r).toFixed(2)}R at the last candle.` };
    }, [played, stop, target, s, entry, dist]);

    const check = () => {
        setTries((x) => x + 1);
        if (stop === null || stop >= entry) return setMsg({ ok: false, text: "For a long, the stop goes below the entry. Click below the current price." });
        if (stop > swing) return setMsg({ ok: false, text: `Your stop sits above the last swing low (${fmt(s, swing)}). Normal pullbacks would hit it before the idea is wrong. Place it just below that low.` });
        if (liq >= stop) return setMsg({ ok: false, text: `At ${lev}x, liquidation (about ${fmt(s, liq)}) comes before your stop. Lower the leverage until liquidation sits below the stop.` });
        setMsg({ ok: true, text: "The plan is complete: stop where the idea is wrong, size from 1% risk, liquidation beyond the stop, target at 2R." });
        setPlayed(true);
    };
    const levels = [
        { price: entry, label: "Entry", tone: "entry" as const },
        ...(stop !== null ? [{ price: stop, label: "Stop", tone: "stop" as const }] : []),
        ...(target !== null && stop !== null && stop < entry ? [{ price: target, label: "Target 2R", tone: "target" as const }] : []),
        ...(liq > entry * 0.97 ? [{ price: liq, label: `Liquidation ${lev}x`, tone: "stop" as const }] : []),
    ];
    return (
        <div>
            <p className="text-[16.5px] leading-relaxed text-white">You go long at the current price. Account $10,000, risk 1%. Click on the chart where your stop loss belongs. The swing lows are marked.</p>
            <div className="mt-4">
                <LessonChart className={STAGE} view={{ candles: all, minutes: 15, shown: played ? all.length : s.seen.length, start: s.seen.length, levels, marks: lows }} onPrice={played ? undefined : (p) => { setStop(Number(p.toFixed(s.asset.digits))); setMsg(null); }} note={note(s)} />
            </div>
            <div className="mt-4 grid gap-6 md:grid-cols-2">
                <label className="block">
                    <span className="text-[12px] text-white/50">Leverage · {lev}x</span>
                    <input type="range" min={1} max={100} value={lev} disabled={played} onChange={(e) => { setLev(Number(e.target.value)); setMsg(null); }} className="mt-2 w-full accent-[#4DD0E1]" />
                </label>
                <div className="font-mono text-[13px] tabular-nums text-white/75">
                    <p>Entry {fmt(s, entry)} · Stop {stop !== null ? fmt(s, stop) : "–"}</p>
                    <p>Size {qty ? qty.toFixed(4) : "–"} {s.asset.ticker} · Value ${qty ? Math.round(qty * entry).toLocaleString("en-US") : "–"}</p>
                    <p>Margin ${qty ? Math.round((qty * entry) / lev).toLocaleString("en-US") : "–"} · Loss at stop <span style={{ color: DOWN }}>−$100</span></p>
                    <p>Liquidation about {fmt(s, liq)}</p>
                </div>
            </div>
            {!played && <button type="button" disabled={stop === null} onClick={check} className={`${btn} mt-5`}>Check my plan</button>}
            {msg && <p className="mt-4 text-[14.5px] leading-relaxed" style={{ color: msg.ok ? UP : DOWN }}>{msg.text}</p>}
            {result && (
                <div className="mt-4 rounded-md border border-white/10 p-4 text-[14.5px] leading-relaxed text-white/80">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-white/40">What really happened next</p>
                    <p className="mt-2" style={{ color: result.r >= 0 ? UP : DOWN }}>{result.r >= 0 ? "+" : ""}{result.r.toFixed(2)}R</p>
                    <p className="mt-1">{result.text} Notice that leverage changed only the margin and the liquidation price: the loss at the stop was $100 at every leverage that left room for the stop.</p>
                    <button type="button" onClick={() => onDone(tries > 1 ? 2 : 1)} className={`${btn} mt-4`}>Finish the lab</button>
                </div>
            )}
        </div>
    );
};

// ---------------------------------------------------------------- first chart

// The very first thing a learner does: read a real chart by touching it.
type Spot = { ask: string; target: (s: Scenario) => number; why: (s: Scenario, v: number) => string };
const SPOTS: Spot[] = [
    { ask: "This is real Bitcoin, in 15-minute candles. Click on the chart at the price Bitcoin is trading at right now.", target: (s) => s.seen[s.seen.length - 1].c, why: (s, v) => `Right: ${fmt(s, v)}. That number is not set by anyone. It is simply the last price at which one buyer and one seller agreed.` },
    { ask: "Now click the highest price reached on this chart.", target: (s) => Math.max(...s.seen.map((c) => c.h)), why: (s, v) => `${fmt(s, v)}. At that moment, no buyer was willing to pay more, and the sellers took over.` },
    { ask: "And the lowest price.", target: (s) => Math.min(...s.seen.map((c) => c.l)), why: (s, v) => `${fmt(s, v)}. There, sellers ran out and buyers stepped in. Every high and every low you will ever trade is a place where one side gave up.` },
];

export const ReadLab = ({ onDone }: { onDone: (tries: number) => void }) => {
    const s = SCENARIOS[0];
    const [m, setM] = useState(0);
    const [misses, setMisses] = useState(0);
    const [hit, setHit] = useState<number | null>(null);
    const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
    const [played, setPlayed] = useState(false);
    const all = useMemo(() => [...s.seen, ...s.next], [s]);
    const range = Math.max(...s.seen.map((c) => c.h)) - Math.min(...s.seen.map((c) => c.l));
    const done = m >= SPOTS.length;
    const click = (p: number) => {
        if (done || hit !== null) return;
        const goal = SPOTS[m].target(s);
        if (Math.abs(p - goal) <= range * 0.07) { setHit(goal); setMsg({ ok: true, text: SPOTS[m].why(s, goal) }); }
        else { setMisses((x) => x + 1); setMsg({ ok: false, text: p > goal ? "A little lower. Look again." : "A little higher. Look again." }); }
    };
    const advance = () => { setM(m + 1); setHit(null); setMsg(null); };
    const levels = hit !== null ? [{ price: hit, label: fmt(s, hit), tone: "target" as const }] : [];
    return (
        <div>
            {!done && <p className="text-xs tabular-nums text-white/40">{m + 1} of {SPOTS.length}</p>}
            <p className="mt-2 text-[16.5px] leading-relaxed text-white">{done ? (played ? "These are the six hours that really followed. Nobody knew them in advance, and nobody does now: every candle was built by people agreeing on a price, one trade at a time." : "You just read your first chart. Now see what happened next.") : SPOTS[m].ask}</p>
            <div className="mt-4">
                <LessonChart className={STAGE} view={{ candles: all, minutes: 15, shown: played ? all.length : s.seen.length, start: s.seen.length, levels }} onPrice={done ? undefined : click} note={note(s)} />
            </div>
            {msg && <p className="mt-4 text-[14.5px] leading-relaxed" style={{ color: msg.ok ? UP : DOWN }}>{msg.text}</p>}
            {hit !== null && !done && <button type="button" onClick={advance} className={`${btn} mt-4`}>{m + 1 < SPOTS.length ? "Next" : "Done"}</button>}
            {done && !played && <button type="button" onClick={() => setPlayed(true)} className={`${btn} mt-4`}>Play the next six hours</button>}
            {done && played && <button type="button" onClick={() => onDone(misses > 1 ? 2 : 1)} className={`${btn} mt-4`}>Continue the lesson</button>}
        </div>
    );
};

// ---------------------------------------------------------------- stop on a short

export const ShortStopLab = ({ onDone }: { onDone: (tries: number) => void }) => {
    const s = SCENARIOS[0];
    const entry = s.seen[s.seen.length - 1].c;
    const highs = s.pivots.filter((p) => p.kind === "high");
    const swing = highs.length ? s.seen[highs[highs.length - 1].i].h : Math.max(...s.seen.slice(-20).map((c) => c.h));
    const [stop, setStop] = useState<number | null>(null);
    const [tries, setTries] = useState(0);
    const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
    const [played, setPlayed] = useState(false);
    const all = useMemo(() => [...s.seen, ...s.next], [s]);
    const marks = highs.map((p) => ({ i: p.i, kind: "high" as const }));
    const outcome = useMemo(() => {
        if (!played || stop === null) return null;
        for (const c of s.next) if (c.h >= stop) return { hit: true, text: `Price rose to ${fmt(s, stop)} and the stop closed the short. A planned, limited loss: exactly the stop's job.` };
        const close = s.next[s.next.length - 1].c;
        return { hit: false, text: `The stop was never touched. Six hours later price was ${fmt(s, close)}, so the short was ${close < entry ? "in profit" : "at a small loss, still protected"}.` };
    }, [played, stop, s, entry]);
    const check = () => {
        setTries((x) => x + 1);
        if (stop === null) return;
        if (stop <= entry) return setMsg({ ok: false, text: "Below the entry is where a short makes money. A short loses when price rises: the stop goes above." });
        if (stop < swing) return setMsg({ ok: false, text: `Above the entry, good, but under the last swing high (${fmt(s, swing)}). An ordinary bounce would close you before the idea is wrong. Place it just above that high.` });
        setMsg({ ok: true, text: "Above the entry and beyond the last swing high: if price gets there, the idea really was wrong." });
        setPlayed(true);
    };
    const levels = [{ price: entry, label: "Short entry", tone: "entry" as const }, ...(stop !== null ? [{ price: stop, label: "Stop", tone: "stop" as const }] : [])];
    return (
        <div>
            <p className="text-[16.5px] leading-relaxed text-white">You open a short at the current price. Click on the chart where the stop loss belongs. The swing highs are marked.</p>
            <div className="mt-4">
                <LessonChart className={STAGE} view={{ candles: all, minutes: 15, shown: played ? all.length : s.seen.length, start: s.seen.length, levels, marks }} onPrice={played ? undefined : (p) => { setStop(Number(p.toFixed(s.asset.digits))); setMsg(null); }} note={note(s)} />
            </div>
            <p className="mt-2 text-[13px] text-white/50">Entry {fmt(s, entry)} · Stop {stop !== null ? fmt(s, stop) : "click the chart"}</p>
            {!played && <button type="button" disabled={stop === null} onClick={check} className={`${btn} mt-4`}>Check my stop</button>}
            {msg && <p className="mt-4 text-[14.5px] leading-relaxed" style={{ color: msg.ok ? UP : DOWN }}>{msg.text}</p>}
            {outcome && (
                <div className="mt-4 rounded-md border border-white/10 p-4 text-[14.5px] leading-relaxed text-white/80">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-white/40">What really happened next</p>
                    <p className="mt-2">{outcome.text}</p>
                    <button type="button" onClick={() => onDone(tries > 1 ? 2 : 1)} className={`${btn} mt-4`}>Finish</button>
                </div>
            )}
        </div>
    );
};
