"use client";

import type { ClosedTrade } from "@/utils/bybit";

const HOUR = 3_600_000;
const SESSIONS = [
    { name: "Asia", from: 0, to: 7 },
    { name: "London", from: 7, to: 13 },
    { name: "New York", from: 13, to: 21 },
];

// The chosen day, hour by hour: each trade moves the balance from where it stood to where it left it.
export function DayCurve({ trades, current, onPick, label }: { trades: ClosedTrade[]; current: string | null; onPick: (t: ClosedTrade) => void; label: (n: number) => string }) {
    const W = 360;
    const H = 210;
    const sorted = [...trades].sort((a, b) => a.closedAt - b.closedAt);
    if (!sorted.length) return null;
    const dayStart = Math.floor(sorted[0].closedAt / (24 * HOUR)) * 24 * HOUR;
    const first = Math.min(...sorted.map((t) => t.openedAt ?? t.closedAt));
    const last = Math.max(...sorted.map((t) => t.closedAt));
    let from = Math.floor(first / HOUR) * HOUR - HOUR;
    let to = Math.ceil(last / HOUR) * HOUR + HOUR;
    if (to - from < 6 * HOUR) {
        const extra = Math.ceil((6 * HOUR - (to - from)) / (2 * HOUR)) * HOUR;
        from -= extra;
        to += extra;
    }
    // Trades one after the other build a staircase. When two were open at once, each starts from zero instead,
    // so no trade seems to begin with money another had not closed yet.
    const overlap = sorted.some((t, i) => i > 0 && (t.openedAt ?? t.closedAt) < sorted[i - 1].closedAt);
    let total = 0;
    const legs = sorted.map((t) => {
        const before = overlap ? 0 : total;
        total += t.profitLoss;
        return { t, before, after: before + t.profitLoss, open: t.openedAt ?? t.closedAt };
    });
    const values = [0, ...legs.flatMap((l) => [l.before, l.after])];
    const hi = Math.max(...values);
    const lo = Math.min(...values);
    const range = hi - lo || 1;
    const x = (at: number) => ((at - from) / (to - from)) * W;
    const y = (v: number) => 40 + ((hi - v) / range) * (H - 84);
    const hours = Array.from({ length: Math.round((to - from) / HOUR) + 1 }, (_, i) => from + i * HOUR);
    const every = Math.ceil(hours.length / 6);
    const bands = [-1, 0, 1].flatMap((d) => SESSIONS.map((s, i) => ({ ...s, i, a: Math.max(from, dayStart + (d * 24 + s.from) * HOUR), b: Math.min(to, dayStart + (d * 24 + s.to) * HOUR) }))).filter((s) => s.b > s.a);
    return (
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="group" aria-label="The day hour by hour, UTC">
            {bands.map((s) => (
                <g key={s.name + s.a}>
                    <rect x={x(s.a)} width={x(s.b) - x(s.a)} y={0} height={H - 22} style={{ fill: "var(--j-s2)" }} opacity={s.i % 2 ? 0.85 : 0.4} />
                    {x(s.b) - x(s.a) > 52 && (
                        <text x={x(s.a) + 8} y={17} fontSize="10.5" style={{ fill: "var(--j-mu)" }}>
                            {s.name}
                        </text>
                    )}
                </g>
            ))}
            <line x1={0} x2={W} y1={y(0)} y2={y(0)} style={{ stroke: "var(--j-fa)" }} strokeOpacity={0.6} />
            {!overlap && legs.map((l, i) => {
                const start = i ? legs[i - 1].t.closedAt : from;
                const x0 = x(Math.max(start, from));
                const x1 = x(Math.max(l.open, start));
                return <line key={`rest-${l.t.id}`} x1={x0} x2={Math.max(x0, x1)} y1={y(l.before)} y2={y(l.before)} style={{ stroke: "var(--j-mu)" }} strokeWidth={1.5} />;
            })}
            {!overlap && <line x1={x(last)} x2={W} y1={y(total)} y2={y(total)} style={{ stroke: "var(--j-mu)" }} strokeWidth={1.5} strokeDasharray="2 4" />}
            {legs.map((l) => {
                const a = x(l.open);
                const b = Math.max(a + 2, x(l.t.closedAt));
                const color = l.t.profitLoss < 0 ? "var(--j-dn)" : "var(--j-up)";
                const on = current === l.t.id;
                const mid = Math.min(W - 34, Math.max(34, b));
                const up = l.after >= l.before;
                return (
                    <g key={l.t.id} role="button" tabIndex={0} aria-pressed={on} aria-label={`${l.t.instrument}, ${label(l.t.profitLoss)}`} onClick={() => onPick(l.t)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onPick(l.t))} className="cursor-pointer outline-none">
                        <rect x={a - 6} width={b - a + 12} y={24} height={H - 46} fill="transparent" />
                        <path className="j-leg" d={`M${a},${y(l.before)} L${b},${y(l.after)} L${b},${y(l.before)} Z`} style={{ fill: color }} opacity={on ? 0.38 : 0.16} />
                        <path className="j-brace" pathLength={1} d={`M${a},${y(l.before)} L${b},${y(l.after)}`} style={{ stroke: color }} strokeWidth={on ? 3 : 2} strokeLinecap="round" />
                        <circle cx={b} cy={y(l.after)} r={on ? 4.5 : 3} style={{ fill: color }} />
                        <text x={mid} y={y(l.after) + (up ? -10 : 18)} textAnchor="middle" fontSize="11.5" style={{ fill: on ? "var(--j-ink)" : "var(--j-mu)" }}>
                            {l.t.instrument.replace(/USDT$/, "")}
                        </text>
                    </g>
                );
            })}
            {hours.map((h, i) => i % every === 0 && x(h) < W - 32 && (
                <text key={h} x={Math.max(2, x(h))} y={H - 5} fontSize="10.5" style={{ fill: "var(--j-fa)" }}>
                    {String(new Date(h).getUTCHours()).padStart(2, "0")}:00
                </text>
            ))}
        </svg>
    );
}

// Where a trade ended between its stop and its target. Only for trades that recorded a stop.
export function PlanTrack({ trade }: { trade: ClosedTrade }) {
    const dir = trade.direction === "Long" ? 1 : -1;
    const risk = trade.stopLoss ? (trade.entryPrice - trade.stopLoss) * dir : 0;
    if (risk <= 0) return null;
    const plan = trade.takeProfit ? ((trade.takeProfit - trade.entryPrice) * dir) / risk : null;
    const got = ((trade.exitPrice - trade.entryPrice) * dir) / risk;
    const min = Math.min(-1, got);
    const max = Math.max(plan ?? 1, got, 0.5);
    const at = (r: number) => ((r - min) / (max - min)) * 100;
    const color = got < 0 ? "var(--j-dn)" : "var(--j-up)";
    return (
        <span className="mt-2 block">
            <span className="relative block h-[6px]">
                <span className="absolute inset-x-0 top-[2.5px] h-px bg-[var(--j-fa)] opacity-50" />
                <span className="absolute top-[1.5px] h-[3px]" style={{ left: `${at(Math.min(0, got))}%`, width: `${at(Math.max(0, got)) - at(Math.min(0, got))}%`, background: color }} />
                <span className="absolute top-[-2px] h-[10px] w-px bg-[var(--j-ink)]" style={{ left: `${at(0)}%` }} />
            </span>
            <span className="relative mt-1 block h-[14px] text-[10.5px] text-[var(--j-fa)]">
                <span className="absolute left-0">Stop</span>
                <span className="absolute -translate-x-1/2" style={{ left: `${at(0)}%` }}>Entry</span>
                {plan !== null && <span className="absolute right-0">Target</span>}
            </span>
        </span>
    );
}
