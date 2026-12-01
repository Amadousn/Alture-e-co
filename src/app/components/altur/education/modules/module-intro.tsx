"use client";

// The opening card of every module: the same layout for all seven, with one visual that
// shows what the module teaches. Charts are drawn from the historical candles the lessons use;
// the other visuals are diagrams and are labelled as such.

import { SCENES, type Candle, type SceneId } from "@/utils/education-chart-data";

const UP = "#4DD0E1", DN = "#E955A8";
const W = 420, H = 220;

const candlesOf = (id: SceneId) => SCENES[id].views[SCENES[id].timeframe]!.candles;

// Real candles, scaled into the box.
function Candles({ list, c, children, pad = 14 }: { list: Candle[]; c: string; children?: (y: (v: number) => number, x: (i: number) => number) => React.ReactNode; pad?: number }) {
    const lo = Math.min(...list.map((k) => k.l)), hi = Math.max(...list.map((k) => k.h));
    const y = (v: number) => pad + (1 - (v - lo) / (hi - lo || 1)) * (H - 2 * pad);
    const step = (W - 40) / list.length;
    const x = (i: number) => 10 + i * step + step / 2;
    return (
        <>
            {list.map((k, i) => {
                const up = k.c >= k.o;
                return (
                    <g key={k.t} opacity={0.9}>
                        <line x1={x(i)} x2={x(i)} y1={y(k.h)} y2={y(k.l)} stroke={up ? UP : DN} strokeWidth={1} />
                        <rect x={x(i) - step * 0.32} width={step * 0.64} y={Math.min(y(k.o), y(k.c))} height={Math.max(1, Math.abs(y(k.o) - y(k.c)))} fill={up ? UP : DN} rx={0.6} />
                    </g>
                );
            })}
            {children?.(y, x)}
        </>
    );
}

const Structure = ({ c }: { c: string }) => {
    const list = candlesOf("uptrend");
    const piv = SCENES.uptrend.pivots;
    return (
        <Candles list={list} c={c}>
            {(y, x) => {
                const pts = piv.map((p) => [x(p.i), y(p.kind === "high" ? list[p.i].h : list[p.i].l)] as const);
                return (
                    <>
                        <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#fff" strokeWidth={1.2} strokeDasharray="4 3" opacity={0.7} />
                        {pts.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={5} fill="none" stroke="#fff" strokeWidth={1.2} />)}
                    </>
                );
            }}
        </Candles>
    );
};

const Levels = ({ c }: { c: string }) => {
    const list = candlesOf("levels");
    const z = SCENES.levels.zones.find((k) => k.kind === "support");
    return (
        <Candles list={list} c={c}>
            {(y) => z && (
                <>
                    <rect x={0} width={W} y={y(z.to)} height={Math.max(4, y(z.from) - y(z.to))} fill="#fff" opacity={0.1} />
                    <line x1={0} x2={W} y1={y(z.from)} y2={y(z.from)} stroke="#fff" strokeDasharray="5 4" opacity={0.7} />
                    <g transform={`translate(${W - 34} ${y(z.from) - 26})`}><circle r={11} cx={11} cy={11} fill="#0a0b0e" stroke={DN} /><path d="M7 15h8M8 14v-4a3 3 0 0 1 6 0v4M10 17h2" stroke={DN} strokeWidth={1.3} fill="none" /></g>
                </>
            )}
        </Candles>
    );
};

// Diagrams: no prices, no results.
const Orders = ({ c }: { c: string }) => (
    <>
        {Array.from({ length: 6 }, (_, i) => <g key={`a${i}`}><rect x={150} y={18 + i * 15} width={40 + (5 - i) * 18} height={11} rx={2} fill={DN} opacity={0.25 + i * 0.1} /></g>)}
        <line x1={120} x2={330} y1={110} y2={110} stroke="#fff" strokeDasharray="3 3" opacity={0.5} />
        {Array.from({ length: 6 }, (_, i) => <g key={`b${i}`}><rect x={150} y={118 + i * 15} width={40 + i * 18} height={11} rx={2} fill={c} opacity={0.85 - i * 0.1} /></g>)}
        <path d="M60 110 C 90 110, 110 90, 146 84" stroke="#fff" strokeWidth={1.5} fill="none" markerEnd="url(#mi-arrow)" />
        <text x={24} y={128} fill="#fff" opacity={0.6} fontSize={11}>market buy</text>
        <text x={344} y={60} fill={DN} fontSize={11}>sellers</text>
        <text x={344} y={170} fill={c} fontSize={11}>buyers</text>
    </>
);

const Profile = ({ c }: { c: string }) => {
    const bars = [6, 10, 16, 24, 38, 52, 60, 44, 30, 22, 26, 18, 10, 6];
    return (
        <>
            {bars.map((b, i) => <rect key={i} x={W - 20 - b * 2.6} y={12 + i * 14.4} width={b * 2.6} height={11} rx={2} fill={i === 6 ? c : "#fff"} opacity={i === 6 ? 0.9 : 0.18 + b / 160} />)}
            <line x1={20} x2={W - 20} y1={12 + 6 * 14.4 + 5.5} y2={12 + 6 * 14.4 + 5.5} stroke={c} strokeDasharray="4 3" />
            <text x={20} y={12 + 6 * 14.4 + 1} fill={c} fontSize={11}>most traded price</text>
            {[40, 70, 52, 90, 64, 30, 76, 48].map((h, i) => <rect key={`v${i}`} x={24 + i * 20} y={H - 14 - h * 0.6} width={12} height={h * 0.6} rx={1.5} fill={i % 3 === 1 ? DN : UP} opacity={0.55} />)}
        </>
    );
};

const Setup = ({ c }: { c: string }) => (
    <>
        <rect x={190} y={30} width={210} height={70} fill={UP} opacity={0.14} />
        <rect x={190} y={100} width={210} height={36} fill={DN} opacity={0.16} />
        <path d="M20 170 L60 150 L90 160 L130 120 L160 132 L190 100 L230 90 L270 70 L320 54 L370 40" fill="none" stroke="#fff" strokeWidth={1.6} />
        <line x1={190} x2={400} y1={100} y2={100} stroke="#fff" strokeDasharray="3 3" />
        <text x={330} y={48} fill={UP} fontSize={11}>target</text><text x={330} y={95} fill="#fff" fontSize={11}>entry</text><text x={330} y={130} fill={DN} fontSize={11}>stop</text>
        <text x={24} y={30} fill="#fff" opacity={0.6} fontSize={11}>context → level → trigger</text>
    </>
);

const Loop = ({ c }: { c: string }) => {
    const nodes = [["Plan", 210, 34], ["Practise", 350, 110], ["Review", 210, 186], ["Adjust", 70, 110]] as const;
    return (
        <>
            <ellipse cx={210} cy={110} rx={140} ry={76} fill="none" stroke={c} strokeOpacity={0.35} strokeDasharray="5 5" />
            {nodes.map(([t, x, y], i) => <g key={t}><circle cx={x} cy={y} r={24} fill="#0a0b0e" stroke={i === 2 ? DN : c} strokeWidth={1.3} /><text x={x} y={y + 4} textAnchor="middle" fill="#fff" fontSize={11}>{t}</text></g>)}
        </>
    );
};

const Drawdown = ({ c }: { c: string }) => (
    <>
        <path d="M20 160 L60 140 L90 146 L130 110 L160 120 L200 84 L230 100 L260 92 L300 120 L330 104 L370 70 L400 60" fill="none" stroke={c} strokeWidth={1.8} />
        <path d="M20 190 L130 160 L200 134 L370 120 L400 110" fill="none" stroke={DN} strokeWidth={1.3} strokeDasharray="5 4" />
        <path d="M200 84 L300 84" stroke="#fff" opacity={0.4} strokeDasharray="2 3" /><path d="M300 84 L300 120" stroke={DN} strokeWidth={1.4} />
        <text x={306} y={106} fill={DN} fontSize={11}>drawdown</text>
        <text x={24} y={30} fill="#fff" opacity={0.6} fontSize={11}>account curve and its loss limit</text>
    </>
);

const VISUAL: Record<number, { draw: (c: string) => React.ReactNode; note: string }> = {
    1: { draw: (c) => <Orders c={c} />, note: "Diagram · how a market order meets the order book" },
    2: { draw: (c) => <Structure c={c} />, note: `Real chart · ${SCENES.uptrend.timeframe} BTCUSDT candles with their swing points` },
    3: { draw: (c) => <Profile c={c} />, note: "Diagram · volume on the price axis, and volume per candle" },
    4: { draw: (c) => <Levels c={c} />, note: "Real chart · a support zone and the alarm that watches it" },
    5: { draw: (c) => <Setup c={c} />, note: "Diagram · a setup, planned before the entry" },
    6: { draw: (c) => <Loop c={c} />, note: "Diagram · the practice loop" },
    7: { draw: (c) => <Drawdown c={c} />, note: "Diagram · risk across a whole account" },
};

export default function ModuleIntro({ n, title, line, color, finished, total, back }: { n: number; title: string; line: string; color: string; finished: number; total: number; back: React.ReactNode }) {
    const v = VISUAL[n];
    return (
        <div className="relative overflow-hidden rounded-2xl border border-white/10 p-6 md:p-10" style={{ background: `radial-gradient(90% 120% at 100% 0%, ${color}38 0%, transparent 55%), radial-gradient(70% 110% at 0% 100%, #5B8CFF22 0%, transparent 60%), #08090c` }}>
            <div className="relative grid gap-8 lg:grid-cols-[1fr_440px] lg:items-center">
                <div>
                    {back}
                    <p className="mt-8 flex items-center gap-2 text-[12px] font-medium tabular-nums" style={{ color }}><span className="h-2 w-2 rounded-full" style={{ background: color, boxShadow: `0 0 10px ${color}` }} />Module {String(n).padStart(2, "0")}</p>
                    <p role="heading" aria-level={1} className="mt-3 font-logo text-4xl font-extralight leading-[1.05] tracking-[-0.02em] text-white md:text-[52px]">{title}</p>
                    <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-white/60">{line}</p>
                    <div className="mt-6 flex items-center gap-3 text-xs text-white/50">
                        <span className="h-[4px] w-40 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full transition-all duration-700" style={{ width: `${total ? (finished / total) * 100 : 0}%`, background: color, boxShadow: `0 0 10px ${color}` }} /></span>
                        {finished} of {total} steps
                    </div>
                </div>
                {v && (
                    <figure className="rounded-xl border border-white/10 bg-black/40 p-3 backdrop-blur">
                        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={v.note}>
                            <defs><marker id="mi-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#fff" /></marker></defs>
                            {v.draw(color)}
                        </svg>
                        <figcaption className="mt-2 px-1 text-[11px] text-white/40">{v.note}</figcaption>
                    </figure>
                )}
            </div>
        </div>
    );
}
