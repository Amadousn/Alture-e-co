"use client";

import { useState } from "react";
import type { ClosedTrade } from "@/utils/bybit";
import TradeRecap from "./trade-recap";

const day = (at: number) => new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const held = (ms: number) => {
    const min = Math.max(1, Math.round(ms / 60000));
    return min < 60 ? `${min}m` : min < 2880 ? `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, "0")}m` : `${Math.round(min / 1440)}d`;
};
const price = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: v >= 100 ? 2 : 4 });

// The month's trades beside the chart of the one chosen: click a trade, see it on its real candles.
const TradeDesk = ({ trades, current, sample, onPick, onOpen, money, tone, strategyOf }: { trades: ClosedTrade[]; current: ClosedTrade; sample: boolean; onPick: (t: ClosedTrade) => void; onOpen: (t: ClosedTrade) => void; money: (n: number) => string; tone: (n: number) => string; strategyOf: (t: ClosedTrade) => string | null | undefined }) => {
    const risk = current.stopLoss ? Math.abs(current.entryPrice - current.stopLoss) : 0;
    const r = risk ? ((current.exitPrice - current.entryPrice) * (current.direction === "Long" ? 1 : -1)) / risk : null;
    // While the trade replays, the header shows its result at that moment, before fees.
    const [live, setLive] = useState<number | null>(null);
    const [exit, setExit] = useState<{ id: string; at: number } | null>(null);
    const closedAt = exit?.id === current.id ? exit.at : current.closedAt;
    const setup = strategyOf(current);
    return (
        <div className="mt-1 grid grid-cols-1 gap-1 lg:grid-cols-[minmax(0,1fr)_330px]">
            <div role="group" aria-label="Chart" className="min-w-0 bg-[var(--j-s1)]">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-4 py-3 text-[13px] text-[var(--j-mu)]">
                    <span className="text-[17px] font-medium text-[var(--j-ink)]">{current.instrument}</span>
                    <span>{current.direction}</span>
                    {setup && <span>{setup}</span>}
                    <span>{day(current.closedAt)}</span>
                    {current.openedAt && <span>{held(closedAt - current.openedAt)}</span>}
                    <span className="whitespace-nowrap">
                        {price(current.entryPrice)} → {price(current.exitPrice)}
                    </span>
                    <span className={`ml-auto ${live === 0 ? "text-[14px] text-[var(--j-mu)]" : `text-[24px] font-light leading-none ${tone(live ?? current.profitLoss)}`}`}>{live === 0 ? "Waiting for the entry" : money(live ?? current.profitLoss)}</span>
                    {r !== null && live === null && <span className={tone(current.profitLoss)}>{`${r < 0 ? "−" : "+"}${Math.abs(r).toFixed(1)}R`}</span>}
                    <button type="button" onClick={() => onOpen(current)} className="text-[var(--j-ink)] hover:text-[var(--j-mu)]">
                        Open the trade
                    </button>
                </div>
                <div className="aspect-[720/268] bg-[#0a0b0d] px-1 pb-1 pt-2">
                    <TradeRecap trade={current} sample={sample} bare live onLive={setLive} onExit={(at) => setExit({ id: current.id, at })} />
                </div>
            </div>
            <div role="group" aria-label="Trades of the month" className="relative min-h-[260px] bg-[var(--j-s1)]">
                <ul className="absolute inset-0 overflow-y-auto py-1 text-[13px]">
                    {trades.map((t) => (
                        <li key={t.id}>
                            <button type="button" aria-pressed={t.id === current.id} onClick={() => onPick(t)} className={`grid w-full grid-cols-[52px_minmax(0,1fr)_auto] items-baseline gap-2 px-4 py-[7px] text-left ${t.id === current.id ? "bg-[var(--j-s3)]" : "hover:bg-[var(--j-s2)]"}`}>
                                <span className="text-[var(--j-fa)]">{day(t.closedAt)}</span>
                                <span className="truncate">
                                    {t.instrument.replace(/USDT$/, "")} <span className="text-[var(--j-mu)]">{t.direction.toLowerCase()}</span>
                                </span>
                                <span className={tone(t.profitLoss)}>{money(t.profitLoss)}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default TradeDesk;
