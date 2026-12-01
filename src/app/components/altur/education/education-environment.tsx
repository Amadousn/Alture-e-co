"use client";

// Only exercises from the free lessons (Introduction, Module 1 lessons 1–5) are shown here.
// The learning environment itself, on the public page: the real exercises from the
// lessons, playable here, on the same frozen historical Bitcoin candles. Nothing is a mock-up.

import { useState } from "react";
import Link from "next/link";
import { OrderLab, ReadLab, ShortStopLab } from "./modules/labs";
import { ToolView } from "./modules/tools";
import type { Tool } from "./modules/content";

const UP = "#4DD0E1";

type Room = { id: string; verb: string; where: string; learn: string; render: () => React.ReactElement };
const tool = (t: Tool) => () => <ToolView tool={t} />;
const lab = (L: (p: { onDone: (n: number) => void }) => React.ReactElement) => () => <L onDone={() => {}} />;

const ROOMS: Room[] = [
    { id: "read", verb: "Read a real chart", where: "Module 1 · Lesson 1", learn: "Find the price, the high and the low on a real Bitcoin chart, then watch the hours that really followed.", render: lab(ReadLab) },
    { id: "book", verb: "Fill an order", where: "Module 1 · Lesson 1", learn: "Buy or sell into an order book. See which orders you take, the price you really get, the spread and the slippage.", render: tool("book") },
    { id: "orders", verb: "Place your orders", where: "Module 1 · Lesson 3", learn: "Choose limit, stop or market, place it on the chart, then see whether and where it would have filled.", render: lab(OrderLab) },
    { id: "short", verb: "Protect a short", where: "Module 1 · Lesson 4", learn: "Put the stop where the idea is wrong: above the entry and the last swing high. Then the real outcome is replayed.", render: lab(ShortStopLab) },
    { id: "longshort", verb: "Long and short", where: "Module 1 · Lesson 4", learn: "Move the price after entry and see how the same move affects a long and a short. Example figures.", render: tool("longshort") },
    { id: "margin", verb: "Isolated or cross", where: "Module 1 · Lesson 5", learn: "Same account, same trade, same move against you. See what each margin mode puts at stake. Simplified example.", render: tool("margin") },
];

const EducationEnvironment = () => {
    const [pick, setPick] = useState(0);
    const room = ROOMS[pick];
    return (
        <div className="overflow-hidden rounded-[12px] border border-white/15 bg-[#07090a] shadow-[0_40px_120px_-40px_rgba(77,208,225,0.25)]">
            {/* Window bar: where you are in the programme */}
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 text-[12px] text-white/45 md:px-5">
                <span className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: UP }} />
                    Alture Education · {room.where}
                </span>
                <span className="hidden sm:inline">Real Bybit candles · historical · nothing simulated is shown as real</span>
            </div>
            <div className="grid lg:grid-cols-[260px_1fr]">
                {/* What you do */}
                <div role="tablist" aria-label="Exercises" className="flex gap-1 overflow-x-auto border-b border-white/10 p-2 lg:flex-col lg:border-b-0 lg:border-r lg:p-3">
                    {ROOMS.map((r, i) => (
                        <button key={r.id} type="button" role="tab" aria-selected={i === pick} onClick={() => setPick(i)} className={`flex-shrink-0 rounded-md px-3 py-2.5 text-left transition-colors lg:py-3 ${i === pick ? "bg-white/[0.07]" : "hover:bg-white/[0.03]"}`}>
                            <span className={`block text-[14px] ${i === pick ? "text-white" : "text-white/60"}`}>{r.verb}</span>
                            <span className="hidden text-[11.5px] text-white/35 lg:block">{r.where}</span>
                        </button>
                    ))}
                    <Link href="/education/introduction" className="mt-auto hidden rounded-md px-3 py-3 text-[13px] lg:block" style={{ color: UP }}>
                        Open the full Introduction →
                    </Link>
                </div>
                {/* The exercise, live */}
                <div key={room.id} className="min-w-0 p-4 md:p-6">
                    <p className="mb-5 max-w-2xl text-[14.5px] leading-relaxed text-white/65">{room.learn}</p>
                    {room.render()}
                </div>
            </div>
        </div>
    );
};

export default EducationEnvironment;
