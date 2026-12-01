"use client";

// The calculators and small simulations used inside the modules. Every figure
// they show comes from what the learner enters; the defaults are examples.

import { useEffect, useState } from "react";
import type { Tool } from "./content";

const UP = "#4DD0E1";
const DOWN = "#E955A8";
const usd = (v: number, d = 2) => `${v < 0 ? "−" : ""}$${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })}`;
const box = "rounded-[10px] border border-white/10 bg-white/[0.02] p-5 md:p-6";
const out = "font-mono tabular-nums text-white";

const Num = ({ label, value, onChange, step = 1, min, suffix }: { label: string; value: number; onChange: (v: number) => void; step?: number; min?: number; suffix?: string }) => (
    <label className="block">
        <span className="text-[12px] text-white/50">{label}</span>
        <span className="mt-1 flex items-center rounded-md border border-white/15 bg-black px-3 focus-within:border-white/40">
            <input type="number" inputMode="decimal" value={Number.isFinite(value) ? value : ""} step={step} min={min} onChange={(e) => onChange(Number(e.target.value))} className="w-full !border-0 !bg-transparent !rounded-none py-2 font-mono text-[14px] tabular-nums text-white outline-none" />
            {suffix && <span className="text-[12px] text-white/40">{suffix}</span>}
        </span>
    </label>
);
const Row = ({ k, v, tone }: { k: string; v: string; tone?: "up" | "down" }) => (
    <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.06] py-2.5 last:border-0">
        <span className="text-[13.5px] text-white/60">{k}</span>
        <span className={out} style={tone ? { color: tone === "up" ? UP : DOWN } : undefined}>{v}</span>
    </div>
);
const Seg = <T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) => (
    <div className="inline-flex rounded-md border border-white/15 p-0.5">
        {options.map(([id, name]) => (
            <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)} className={`rounded px-3 py-1.5 text-[12.5px] transition-colors ${value === id ? "bg-white text-black" : "text-white/60 hover:text-white"}`}>{name}</button>
        ))}
    </div>
);

// ---------- position size
const Size = () => {
    const [account, setAccount] = useState(10000);
    const [risk, setRisk] = useState(1);
    const [entry, setEntry] = useState(100000);
    const [stop, setStop] = useState(99000);
    const atRisk = (account * risk) / 100;
    const dist = Math.abs(entry - stop);
    const qty = dist ? atRisk / dist : 0;
    return (
        <div className={`${box} grid gap-6 md:grid-cols-2`}>
            <div className="grid grid-cols-2 gap-3">
                <Num label="Account" value={account} onChange={setAccount} step={500} suffix="$" />
                <Num label="Risk per trade" value={risk} onChange={setRisk} step={0.25} suffix="%" />
                <Num label="Entry" value={entry} onChange={setEntry} step={50} />
                <Num label="Stop loss" value={stop} onChange={setStop} step={50} />
            </div>
            <div>
                <Row k="Amount at risk" v={usd(atRisk)} />
                <Row k="Distance to the stop" v={`${usd(dist)} · ${entry ? ((dist / entry) * 100).toFixed(2) : 0}%`} />
                <Row k="Position size" v={`${qty.toLocaleString("en-US", { maximumFractionDigits: 4 })} BTC`} />
                <Row k="Position value" v={usd(qty * entry, 0)} />
                <p className="mt-3 text-[12.5px] text-white/45">If the stop is hit, the loss is {usd(atRisk)} before fees, whatever the leverage.</p>
            </div>
        </div>
    );
};

// ---------- leverage
const Leverage = () => {
    const [size, setSize] = useState(10000);
    const [lev, setLev] = useState(10);
    const [side, setSide] = useState<"long" | "short">("long");
    const entry = 100000;
    // Simplified: liquidation when the loss reaches the margin, ignoring maintenance margin and fees.
    const liq = side === "long" ? entry * (1 - 1 / lev) : entry * (1 + 1 / lev);
    return (
        <div className={`${box} grid gap-6 md:grid-cols-2`}>
            <div className="space-y-4">
                <Seg value={side} options={[["long", "Long"], ["short", "Short"]]} onChange={setSide} />
                <Num label="Position size" value={size} onChange={setSize} step={1000} suffix="$" />
                <label className="block">
                    <span className="text-[12px] text-white/50">Leverage · {lev}x</span>
                    <input type="range" min={1} max={50} value={lev} onChange={(e) => setLev(Number(e.target.value))} className="mt-2 w-full accent-[#4DD0E1]" />
                </label>
            </div>
            <div>
                <Row k="Example entry" v={usd(entry, 0)} />
                <Row k="Margin locked" v={usd(size / lev)} />
                <Row k="A 1% move is worth" v={usd(size / 100)} />
                <Row k="Liquidation, about" v={`${usd(liq, 0)} · ${(100 / lev).toFixed(1)}% away`} tone="down" />
                <p className="mt-3 text-[12.5px] text-white/45">Simplified: real exchanges liquidate a little earlier, because of maintenance margin and fees.</p>
            </div>
        </div>
    );
};

// ---------- fees
const Fees = () => {
    const [size, setSize] = useState(20000);
    const [entryType, setEntryType] = useState<"maker" | "taker">("maker");
    const [exitType, setExitType] = useState<"maker" | "taker">("taker");
    const [funding, setFunding] = useState(0.01);
    const [hours, setHours] = useState(16);
    const rate = { maker: 0.02, taker: 0.055 };
    const fee = (size * (rate[entryType] + rate[exitType])) / 100;
    const fund = (size * funding * Math.floor(hours / 8)) / 100;
    return (
        <div className={`${box} grid gap-6 md:grid-cols-2`}>
            <div className="space-y-4">
                <Num label="Position size" value={size} onChange={setSize} step={1000} suffix="$" />
                <div className="flex flex-wrap items-center gap-3"><span className="w-12 text-[12px] text-white/50">Entry</span><Seg value={entryType} options={[["maker", "Limit · maker"], ["taker", "Market · taker"]]} onChange={setEntryType} /></div>
                <div className="flex flex-wrap items-center gap-3"><span className="w-12 text-[12px] text-white/50">Exit</span><Seg value={exitType} options={[["maker", "Limit · maker"], ["taker", "Market · taker"]]} onChange={setExitType} /></div>
                <div className="grid grid-cols-2 gap-3">
                    <Num label="Funding per 8 h (example)" value={funding} onChange={setFunding} step={0.005} suffix="%" />
                    <Num label="Hours held" value={hours} onChange={setHours} step={1} />
                </div>
            </div>
            <div>
                <Row k="Trading fees" v={usd(fee)} />
                <Row k="Funding (paid by a long when positive)" v={usd(fund)} />
                <Row k="Total cost" v={usd(fee + fund)} tone="down" />
                <Row k="Move needed just to cover it" v={`${size ? (((fee + fund) / size) * 100).toFixed(3) : 0}%`} />
                <p className="mt-3 text-[12.5px] text-white/45">Example rates: 0.02% maker, 0.055% taker. Rates depend on the exchange and your tier.</p>
            </div>
        </div>
    );
};

// ---------- reward to risk
const RR = () => {
    const [entry, setEntry] = useState(100000);
    const [stop, setStop] = useState(99000);
    const [target, setTarget] = useState(102000);
    const [win, setWin] = useState(40);
    const risk = Math.abs(entry - stop);
    const reward = Math.abs(target - entry);
    const r = risk ? reward / risk : 0;
    const exp = (win / 100) * r - (1 - win / 100);
    const even = r ? 100 / (1 + r) : 100;
    return (
        <div className={`${box} grid gap-6 md:grid-cols-2`}>
            <div className="grid grid-cols-2 gap-3">
                <Num label="Entry" value={entry} onChange={setEntry} step={50} />
                <Num label="Stop loss" value={stop} onChange={setStop} step={50} />
                <Num label="Take profit" value={target} onChange={setTarget} step={50} />
                <Num label="Win rate" value={win} onChange={setWin} step={5} suffix="%" />
            </div>
            <div>
                <Row k="Reward to risk" v={`1 : ${r.toFixed(2)}`} />
                <Row k="Break-even win rate" v={`${even.toFixed(1)}%`} />
                <Row k="Expectancy per trade" v={`${exp >= 0 ? "+" : ""}${exp.toFixed(2)} R`} tone={exp >= 0 ? "up" : "down"} />
                <Row k="Over 100 trades, about" v={`${exp >= 0 ? "+" : ""}${(exp * 100).toFixed(0)} R`} tone={exp >= 0 ? "up" : "down"} />
                <p className="mt-3 text-[12.5px] text-white/45">Before fees. A win rate is only known after many recorded trades.</p>
            </div>
        </div>
    );
};

// ---------- drawdown
const Drawdown = () => {
    const [loss, setLoss] = useState(20);
    const need = loss < 100 ? (loss / (100 - loss)) * 100 : Infinity;
    return (
        <div className={box}>
            <label className="block">
                <span className="text-[12px] text-white/50">Account down · {loss}%</span>
                <input type="range" min={1} max={90} value={loss} onChange={(e) => setLoss(Number(e.target.value))} className="mt-2 w-full accent-[#E955A8]" />
            </label>
            <div className="mt-5 flex items-end gap-6">
                <div className="flex-1"><div className="h-2 rounded-full" style={{ width: `${loss}%`, background: DOWN }} /><p className="mt-2 text-[13px] text-white/60">Loss <span className={out}>{loss}%</span></p></div>
                <div className="flex-1"><div className="h-2 rounded-full" style={{ width: `${Math.min(100, need / 9)}%`, background: UP }} /><p className="mt-2 text-[13px] text-white/60">Gain to recover <span className={out}>{Number.isFinite(need) ? `${need.toFixed(0)}%` : "∞"}</span></p></div>
            </div>
            <p className="mt-4 text-[12.5px] text-white/45">A 50% loss needs a 100% gain to get back. Small losses are recovered; large ones rarely are.</p>
        </div>
    );
};

// ---------- sessions (UTC)
const SESSIONS: [string, number, number][] = [["Asia", 0, 9], ["London", 7, 16], ["New York", 13, 22]];
const Sessions = () => {
    const [now, setNow] = useState<number | null>(null);
    useEffect(() => {
        const tick = () => { const d = new Date(); setNow(d.getUTCHours() + d.getUTCMinutes() / 60); };
        tick();
        const id = setInterval(tick, 60000);
        return () => clearInterval(id);
    }, []);
    return (
        <div className={box}>
            <div className="relative">
                {SESSIONS.map(([name, a, b]) => (
                    <div key={name} className="mb-3 flex items-center gap-3">
                        <span className="w-20 text-[13px] text-white/70">{name}</span>
                        <div className="relative h-6 flex-1 rounded bg-white/[0.04]">
                            <div className="absolute inset-y-0 rounded" style={{ left: `${(a / 24) * 100}%`, width: `${((b - a) / 24) * 100}%`, background: "rgba(77,208,225,0.25)", border: "1px solid rgba(77,208,225,0.5)" }} />
                        </div>
                    </div>
                ))}
                {now !== null && <div className="pointer-events-none absolute -top-1 bottom-0 w-px bg-white" style={{ left: `calc(5.75rem + (100% - 5.75rem) * ${now / 24})` }} aria-hidden="true" />}
                <div className="ml-[5.75rem] flex justify-between font-mono text-[11px] text-white/35">{[0, 6, 12, 18, 24].map((h) => <span key={h}>{String(h).padStart(2, "0")}:00</span>)}</div>
            </div>
            <p className="mt-4 text-[12.5px] text-white/45">Times in UTC, approximate, without daylight saving shifts. The white line is now. The US stock market opens at 13:30 or 14:30 UTC depending on the season.</p>
        </div>
    );
};

// ---------- orders
const Orders = () => {
    const [type, setType] = useState<"market" | "limit" | "stop">("limit");
    const [price, setPrice] = useState(100000);
    const level = type === "limit" ? 99000 : type === "stop" ? 101000 : price;
    const filled = type === "market" ? true : type === "limit" ? price <= level : price >= level;
    return (
        <div className={box}>
            <Seg value={type} options={[["market", "Market buy"], ["limit", "Limit buy 99,000"], ["stop", "Stop buy 101,000"]]} onChange={setType} />
            <label className="mt-5 block">
                <span className="text-[12px] text-white/50">Move the price · {price.toLocaleString("en-US")}</span>
                <input type="range" min={97500} max={102500} step={100} value={price} onChange={(e) => setPrice(Number(e.target.value))} className="mt-2 w-full accent-[#4DD0E1]" />
            </label>
            <p className="mt-4 text-[15px]" style={{ color: filled ? UP : "rgba(255,255,255,0.6)" }}>
                {type === "market" ? `Filled now, at about ${price.toLocaleString("en-US")}, plus any slippage.` : filled ? `Filled${type === "limit" ? " at 99,000 or better" : " at the next price above 101,000"}.` : `Waiting. It fills when price ${type === "limit" ? "comes down to 99,000" : "rises to 101,000"}.`}
            </p>
            <p className="mt-2 text-[12.5px] text-white/45">Example prices. {type === "limit" ? "A limit buy sits below the price." : type === "stop" ? "A stop buy sits above the price, for breakouts." : "A market order takes what is available."}</p>
        </div>
    );
};

// ---------- footprint (illustration)
const FP: Record<string, { rows: [number, number, number][]; read: string }> = {
    absorption: { rows: [[100040, 12, 9], [100030, 18, 14], [100020, 22, 31], [100010, 30, 210], [100000, 26, 240]], read: "Heavy selling at the bottom of the candle (210 and 240 sold at the bid), yet price did not go lower: passive buyers absorbed it." },
    imbalance: { rows: [[100040, 8, 95], [100030, 10, 88], [100020, 12, 70], [100010, 25, 30], [100000, 28, 22]], read: "At the top, buying at the ask is many times the selling one level below: stacked buy imbalances, aggressive buyers pushing." },
    balanced: { rows: [[100040, 20, 22], [100030, 35, 33], [100020, 41, 44], [100010, 30, 28], [100000, 18, 19]], read: "Buying and selling are close at every price: neither side dominated this candle." },
};
const Footprint = () => {
    const [k, setK] = useState<keyof typeof FP>("absorption");
    const fp = FP[k];
    const delta = fp.rows.reduce((s, [, bid, ask]) => s + ask - bid, 0);
    return (
        <div className={box}>
            <Seg value={k} options={[["absorption", "Absorption"], ["imbalance", "Imbalance"], ["balanced", "Balanced"]]} onChange={setK} />
            <table className="mt-5 w-full max-w-sm font-mono text-[13px] tabular-nums">
                <thead className="text-[11px] text-white/40"><tr><th className="py-1 text-left font-normal">Price</th><th className="text-right font-normal">Sold at bid</th><th className="text-right font-normal">Bought at ask</th></tr></thead>
                <tbody>
                    {fp.rows.map(([p, bid, ask]) => (
                        <tr key={p} className="border-t border-white/[0.06]">
                            <td className="py-1.5 text-white/60">{p.toLocaleString("en-US")}</td>
                            <td className="text-right" style={{ color: bid > ask * 2.5 ? DOWN : "rgba(255,255,255,0.8)" }}>{bid}</td>
                            <td className="text-right" style={{ color: ask > bid * 2.5 ? UP : "rgba(255,255,255,0.8)" }}>{ask}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <p className="mt-3 font-mono text-[13px]">Delta <span style={{ color: delta >= 0 ? UP : DOWN }}>{delta >= 0 ? "+" : ""}{delta}</span></p>
            <p className="mt-3 text-[14px] leading-relaxed text-white/70">{fp.read}</p>
            <p className="mt-2 text-[12px] text-white/40">Illustration with example numbers, not market data.</p>
        </div>
    );
};

// ---------- checklist
const CHECKS = ["The higher timeframe direction is clear", "Price is at a level I marked before the session", "My trigger has happened on a candle close", "The stop is where the idea is wrong", "Risk is within my limit per trade", "I am under my trades-per-day and daily loss limits", "No major news release in the next 30 minutes"];
const Checklist = () => {
    const [on, setOn] = useState<boolean[]>(CHECKS.map(() => false));
    const all = on.every(Boolean);
    return (
        <div className={box}>
            <ul className="space-y-2">
                {CHECKS.map((c, i) => (
                    <li key={c}>
                        <label className="flex cursor-pointer items-start gap-3 text-[14px] text-white/80">
                            <input type="checkbox" checked={on[i]} onChange={() => setOn((s) => s.map((v, j) => (j === i ? !v : v)))} className="mt-1 accent-[#4DD0E1]" />
                            {c}
                        </label>
                    </li>
                ))}
            </ul>
            <p className="mt-5 text-[15px]" style={{ color: all ? UP : DOWN }}>{all ? "Every rule passes. The trade is allowed." : `${on.filter((v) => !v).length} rule${on.filter((v) => !v).length === 1 ? "" : "s"} not met. No trade.`}</p>
        </div>
    );
};

// ---------- plan
const PLAN = ["Market and timeframe", "Context (higher timeframe)", "Level", "Trigger", "Entry", "Stop loss, and why there", "Take profit, and why there", "Risk in % and in $", "What would make me exit early"];
const Plan = () => {
    const [v, setV] = useState<string[]>(PLAN.map(() => ""));
    const done = v.filter((x) => x.trim()).length;
    return (
        <div className={box}>
            <div className="grid gap-3 md:grid-cols-2">
                {PLAN.map((p, i) => (
                    <label key={p} className="block">
                        <span className="text-[12px] text-white/50">{p}</span>
                        <input value={v[i]} onChange={(e) => setV((s) => s.map((x, j) => (j === i ? e.target.value : x)))} className="mt-1 w-full !rounded-md !border !border-white/15 !bg-black px-3 py-2 !text-[14px] text-white outline-none focus:border-white/40" />
                    </label>
                ))}
            </div>
            <p className="mt-4 text-[14px]" style={{ color: done === PLAN.length ? UP : "rgba(255,255,255,0.6)" }}>{done === PLAN.length ? "The plan is complete. Only now is the entry placed." : `${done} of ${PLAN.length} lines answered.`}</p>
            <p className="mt-1 text-[12px] text-white/40">Kept on this page only; nothing is saved or sent.</p>
        </div>
    );
};


// ---------- order book
const ASKS: [number, number][] = [[100000, 0.4], [100010, 0.6], [100025, 1.1], [100050, 1.8], [100100, 3.0]];
const BIDS: [number, number][] = [[99990, 0.5], [99980, 0.7], [99960, 1.2], [99930, 2.0], [99880, 3.2]];
const Book = () => {
    const [side, setSide] = useState<"buy" | "sell">("buy");
    const [qty, setQty] = useState(1);
    const levels = side === "buy" ? ASKS : BIDS;
    let left = qty, cost = 0;
    const taken: number[] = [];
    for (const [p, q] of levels) { if (left <= 0) break; const t = Math.min(q, left); cost += t * p; left -= t; taken.push(p); }
    const filled = qty - Math.max(0, left);
    const avg = filled ? cost / filled : 0;
    const best = levels[0][0];
    const slip = Math.abs(avg - best);
    const Side = ({ rows, tone, label }: { rows: [number, number][]; tone: string; label: string }) => (
        <div>
            <p className="mb-1 text-[11px] uppercase tracking-[0.12em] text-white/40">{label}</p>
            {rows.map(([p, q]) => (
                <div key={p} className="relative flex justify-between px-2 py-1 font-mono text-[13px] tabular-nums" style={{ background: taken.includes(p) ? `${tone}22` : undefined }}>
                    <span style={{ color: tone }}>{p.toLocaleString("en-US")}</span><span className="text-white/70">{q}</span>
                </div>
            ))}
        </div>
    );
    return (
        <div className={`${box} grid gap-6 md:grid-cols-2`}>
            <div className="grid grid-cols-2 gap-4">
                <Side rows={[...ASKS].reverse() as [number, number][]} tone={DOWN} label="Sellers · ask" />
                <Side rows={BIDS} tone={UP} label="Buyers · bid" />
            </div>
            <div className="space-y-4">
                <Seg value={side} options={[["buy", "Market buy"], ["sell", "Market sell"]]} onChange={setSide} />
                <Num label="Quantity (BTC)" value={qty} onChange={setQty} step={0.1} min={0.1} />
                <div>
                    <Row k="Spread" v={`$${ASKS[0][0] - BIDS[0][0]}`} />
                    <Row k={side === "buy" ? "Best ask" : "Best bid"} v={usd(best, 0)} />
                    <Row k="Your average price" v={filled ? usd(avg, 2) : "–"} />
                    <Row k="Slippage" v={`${usd(slip, 2)} a coin`} tone={slip > 0 ? "down" : undefined} />
                    {left > 0 && <p className="mt-2 text-[12.5px]" style={{ color: DOWN }}>Not enough orders in this example book for {qty} BTC.</p>}
                </div>
                <p className="text-[12.5px] text-white/45">A large market order eats through several price levels. The deeper the book, the less it moves the price.</p>
            </div>
        </div>
    );
};

// ---------- long and short
const LongShort = () => {
    const [move, setMove] = useState(2);
    const entry = 100000, size = 0.1;
    const exit = entry * (1 + move / 100);
    const long = (exit - entry) * size, short = (entry - exit) * size;
    return (
        <div className={box}>
            <label className="block">
                <span className="text-[12px] text-white/50">Price after entry · {move > 0 ? "+" : ""}{move}% · {usd(exit, 0)}</span>
                <input type="range" min={-10} max={10} step={0.5} value={move} onChange={(e) => setMove(Number(e.target.value))} className="mt-2 w-full accent-[#4DD0E1]" />
            </label>
            <div className="mt-5 grid grid-cols-2 gap-4">
                {[["Long 0.1 BTC", long, "Bought at 100,000"], ["Short 0.1 BTC", short, "Sold at 100,000"]].map(([n, v, d]) => (
                    <div key={n as string} className="rounded-md border border-white/10 p-4">
                        <p className="text-[13px] text-white/60">{n}</p>
                        <p className="mt-1 font-mono text-2xl tabular-nums" style={{ color: (v as number) >= 0 ? UP : DOWN }}>{usd(v as number, 0)}</p>
                        <p className="mt-1 text-[12px] text-white/40">{d}</p>
                    </div>
                ))}
            </div>
            <p className="mt-4 text-[12.5px] text-white/45">The same move, opposite results. Before fees.</p>
        </div>
    );
};

// ---------- isolated vs cross
const Margin = () => {
    const [move, setMove] = useState(5);
    const balance = 5000, margin = 500, size = 5000; // 10x on a $5,000 position
    const loss = (size * move) / 100;
    const iso = Math.min(loss, margin);
    const cross = Math.min(loss, balance);
    return (
        <div className={box}>
            <p className="text-[13.5px] text-white/60">Account $5,000. One long: $5,000 position at 10x, $500 margin. No stop loss.</p>
            <label className="mt-4 block">
                <span className="text-[12px] text-white/50">Price falls · {move}%</span>
                <input type="range" min={1} max={60} value={move} onChange={(e) => setMove(Number(e.target.value))} className="mt-2 w-full accent-[#E955A8]" />
            </label>
            <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-md border border-white/10 p-4"><p className="text-[13px] text-white/60">Isolated</p><p className="mt-1 font-mono text-xl tabular-nums" style={{ color: DOWN }}>{usd(-iso, 0)}</p><p className="mt-1 text-[12px] text-white/40">{loss >= margin ? "Liquidated. The other $4,500 is safe." : `Account left: ${usd(balance - iso, 0)}`}</p></div>
                <div className="rounded-md border border-white/10 p-4"><p className="text-[13px] text-white/60">Cross</p><p className="mt-1 font-mono text-xl tabular-nums" style={{ color: DOWN }}>{usd(-cross, 0)}</p><p className="mt-1 text-[12px] text-white/40">{loss >= balance ? "The whole account is gone." : `Account left: ${usd(balance - cross, 0)}`}</p></div>
            </div>
            <p className="mt-4 text-[12.5px] text-white/45">Simplified: fees and maintenance margin ignored. With a stop loss, neither would happen.</p>
        </div>
    );
};

// ---------- losing streak
const Streak = () => {
    const [risk, setRisk] = useState(1);
    const left = 10000 * Math.pow(1 - risk / 100, 10);
    return (
        <div className={box}>
            <Seg value={String(risk) as "0.5" | "1" | "2" | "5" | "10"} options={[["0.5", "0.5%"], ["1", "1%"], ["2", "2%"], ["5", "5%"], ["10", "10%"]]} onChange={(v) => setRisk(Number(v))} />
            <div className="mt-5 flex h-28 items-end gap-1.5">
                {Array.from({ length: 11 }, (_, i) => 10000 * Math.pow(1 - risk / 100, i)).map((v, i) => (
                    <div key={i} className="flex-1 rounded-sm" style={{ height: `${(v / 10000) * 100}%`, background: i === 0 ? "rgba(255,255,255,0.5)" : DOWN, opacity: i === 0 ? 1 : 0.4 + (0.6 * (10 - i)) / 10 }} />
                ))}
            </div>
            <Row k="Account after ten losses in a row" v={usd(left, 0)} tone="down" />
            <Row k="Drawdown" v={`${(100 - left / 100).toFixed(1)}%`} />
            <p className="mt-3 text-[12.5px] text-white/45">Starting from $10,000, each loss taken on what is left. At 1%, ten losses cost under 10%; at 10%, they cost about two thirds of the account.</p>
        </div>
    );
};

// ---------- order ticket
const Ticket = () => {
    const [side, setSide] = useState<"long" | "short">("long");
    const [account, setAccount] = useState(5000);
    const [risk, setRisk] = useState(1);
    const [entry, setEntry] = useState(100000);
    const [stop, setStop] = useState(99000);
    const [target, setTarget] = useState(102000);
    const [lev, setLev] = useState(10);
    const dir = side === "long" ? 1 : -1;
    const dist = (entry - stop) * dir;
    const gain = (target - entry) * dir;
    const qty = dist > 0 ? (account * risk) / 100 / dist : 0;
    const liq = entry * (1 - dir / lev);
    const checks: [boolean, string][] = [
        [dist > 0, side === "long" ? "Stop is below the entry" : "Stop is above the entry"],
        [gain > 0, side === "long" ? "Target is above the entry" : "Target is below the entry"],
        [risk > 0 && risk <= 2, "Risk is 2% of the account or less"],
        [dist > 0 && gain / dist >= 1.5, "Reward to risk is at least 1 : 1.5"],
        [dist > 0 && (side === "long" ? liq < stop : liq > stop), "Liquidation is beyond the stop"],
        [qty * entry / lev <= account, "Margin needed fits in the account"],
    ];
    const ok = checks.every(([c]) => c);
    return (
        <div className={`${box} grid gap-6 md:grid-cols-2`}>
            <div className="space-y-3">
                <Seg value={side} options={[["long", "Long"], ["short", "Short"]]} onChange={setSide} />
                <div className="grid grid-cols-2 gap-3">
                    <Num label="Account" value={account} onChange={setAccount} step={500} suffix="$" />
                    <Num label="Risk" value={risk} onChange={setRisk} step={0.25} suffix="%" />
                    <Num label="Entry" value={entry} onChange={setEntry} step={50} />
                    <Num label="Stop loss" value={stop} onChange={setStop} step={50} />
                    <Num label="Take profit" value={target} onChange={setTarget} step={50} />
                    <Num label="Leverage" value={lev} onChange={setLev} step={1} min={1} suffix="x" />
                </div>
            </div>
            <div>
                <Row k="Size" v={`${qty.toLocaleString("en-US", { maximumFractionDigits: 4 })} BTC`} />
                <Row k="Loss at the stop" v={usd(-(account * risk) / 100)} tone="down" />
                <Row k="Gain at the target" v={usd(qty * gain)} tone="up" />
                <Row k="Reward to risk" v={dist > 0 ? `1 : ${(gain / dist).toFixed(2)}` : "–"} />
                <Row k="Liquidation, about" v={usd(liq, 0)} />
                <ul className="mt-4 space-y-1.5">
                    {checks.map(([c, t]) => <li key={t} className="flex gap-2 text-[13.5px]" style={{ color: c ? "rgba(255,255,255,0.8)" : DOWN }}><span style={{ color: c ? UP : DOWN }}>{c ? "✓" : "✕"}</span>{t}</li>)}
                </ul>
                <p className="mt-4 text-[15px]" style={{ color: ok ? UP : DOWN }}>{ok ? "This order is complete. It can be placed, with the stop and the take profit attached." : "Fix the lines in pink before placing anything."}</p>
            </div>
        </div>
    );
};

const TOOLS: Record<Tool, () => React.ReactElement> = { size: Size, leverage: Leverage, fees: Fees, rr: RR, sessions: Sessions, drawdown: Drawdown, checklist: Checklist, orders: Orders, footprint: Footprint, plan: Plan, book: Book, margin: Margin, longshort: LongShort, streak: Streak, ticket: Ticket };

export const ToolView = ({ tool }: { tool: Tool }) => {
    const C = TOOLS[tool];
    return <C />;
};
