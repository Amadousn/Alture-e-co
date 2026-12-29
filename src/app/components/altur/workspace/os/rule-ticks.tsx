"use client";

import { useRef, useState } from "react";

// The pre-trade rules. Each one is locked by sliding it shut, like a bolt; a plain touch does the same.
export type TickItem = { id: string; title: string; value: string; ok: boolean; bad: boolean; auto: boolean; off: boolean; expanded: boolean; tick: () => void; open: () => void; details: React.ReactNode };

const H = 50;

const More = ({ item }: { item: TickItem }) => (
    <button type="button" aria-label={`Details of ${item.title}`} aria-expanded={item.expanded} onClick={item.open} className="w-[74px] flex-shrink-0 text-right text-[13px] sm:w-[88px] sm:text-[14px] tabular-nums text-[var(--j-mu)] hover:text-[var(--j-ink)]">
        {item.expanded ? "Close" : item.auto ? (item.bad ? "Not met" : item.ok ? "Met" : "…") : item.value || "Details"}
    </button>
);

const Bolt = ({ item }: { item: TickItem }) => {
    const track = useRef<HTMLDivElement>(null);
    const from = useRef<{ x: number; moved: boolean } | null>(null);
    const [pull, setPull] = useState<number | null>(null);
    // The end of a slide can also arrive as a click: it must not undo the slide.
    const slid = useRef(0);
    const touch = () => { if (Date.now() - slid.current > 350) item.tick(); };
    const at = pull ?? (item.ok ? 1 : 0);
    return (
        <div ref={track} onClick={touch} className="relative min-w-0 flex-1 cursor-pointer touch-manipulation overflow-hidden rounded-[8px] bg-[var(--j-s2)]" style={{ height: H }}>
            {/* The same soft tint as a day of the journal, never a solid block of colour. */}
            <span aria-hidden="true" className="absolute inset-y-0 left-0 bg-[var(--j-upbg)]" style={{ width: `calc(${at * 100}% + ${(1 - at) * H}px)`, opacity: at ? 1 : 0, transition: pull === null ? "width 260ms, opacity 260ms" : "none" }} />
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[16px] text-[var(--j-ink)] transition-[left] duration-200" style={{ left: item.ok && pull === null ? 14 : H + 14 }}>
                <span className="line-clamp-2 text-[15px] leading-tight sm:text-[16px]">{item.title}</span>
            </span>
            <button
                type="button"
                role="checkbox"
                aria-checked={item.ok}
                aria-label={item.title}
                onPointerDown={(e) => { from.current = { x: e.clientX, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); }}
                onPointerMove={(e) => {
                    const d = from.current;
                    if (!d) return;
                    const by = e.clientX - d.x;
                    if (Math.abs(by) < 4 && !d.moved) return;
                    d.moved = true;
                    setPull(Math.min(1, Math.max(0, (item.ok ? 1 : 0) + by / Math.max(1, (track.current?.clientWidth ?? 0) - H))));
                }}
                onPointerUp={() => {
                    const moved = from.current?.moved;
                    from.current = null;
                    if (moved && pull !== null && pull > 0.55 !== item.ok) item.tick();
                    setPull(null);
                    if (moved) slid.current = Date.now();
                }}
                onPointerCancel={() => { from.current = null; setPull(null); }}
                onClick={(e) => { e.stopPropagation(); touch(); }}
                className={`absolute inset-y-0 z-10 grid touch-pan-y cursor-grab place-items-center rounded-[8px] active:cursor-grabbing ${item.ok ? "text-[var(--j-up)]" : "bg-[var(--j-s3)] text-[var(--j-ink)]"}`}
                style={{ width: H, left: `calc(${at * 100}% - ${at * H}px)`, transition: pull === null ? "left 260ms" : "none" }}
            >
                <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x={5} y={10.5} width={14} height={9.5} rx={1.5} />
                    <path d={item.ok ? "M8 10.5V8a4 4 0 0 1 8 0v2.5" : "M8 10.5V6.5a4 4 0 0 1 7.6-1.7"} />
                </svg>
            </button>
        </div>
    );
};

export const RuleTicks = ({ items, ready }: { items: TickItem[]; ready: boolean }) => (
    <>
        <p className="mt-8 text-[18px]" aria-live="polite">{ready ? "Every mandatory rule is locked." : "Lock each rule once you have checked it."}</p>
        <ul className="mt-3 space-y-1.5">
            {items.map((item) => (
                <li key={item.id} className={item.off ? "opacity-40" : ""}>
                    <div className="flex items-center" style={{ minHeight: H }}>
                        {item.auto ? <p className={`min-w-0 flex-1 truncate pl-3.5 text-[16px] ${item.bad ? "text-[var(--j-dn)]" : item.ok ? "text-[var(--j-up)]" : "text-[var(--j-ink)]"}`}>{item.title}</p> : <Bolt item={item} />}
                        <More item={item} />
                    </div>
                    {item.expanded && <div className="pb-5 pt-2">{item.details}</div>}
                </li>
            ))}
        </ul>
    </>
);
