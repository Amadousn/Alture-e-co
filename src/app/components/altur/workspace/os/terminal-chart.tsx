"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { ClosedTrade } from "@/utils/bybit";
import { INTERVAL_MS } from "@/utils/order-flow";

export type Candle = { t: number; o: number; h: number; l: number; c: number; v: number };
export type ChartLevel = { label: string; price: number; color: string };

const ACCENT = "#FFFFFF";
// The trade structure takes the borders of the Alture & Co. indicator candles.
const ALT_UP = "#4DD0E1";
const ALT_DOWN = "#E955A8";
const AXIS_W = 74;
const AXIS_H = 24;
const TOP = 30;
const GAP = 5;
const DEFAULT_COUNT = 110;
const MIN_COUNT = 20;

// A "nice" step for the price scale: 1, 2 or 5 times a power of ten.
function niceStep(range: number, target: number) {
    const raw = range / target;
    const power = Math.pow(10, Math.floor(Math.log10(raw)));
    const unit = raw / power;
    return (unit < 1.5 ? 1 : unit < 3.5 ? 2 : unit < 7.5 ? 5 : 10) * power;
}

type PlotProps = { candles: Candle[]; size: { w: number; h: number }; count: number; offset: number; setCount: (next: number) => void; setOffset: (next: number) => void; symbol: string; interval: string; levels: ChartLevel[]; trades: ClosedTrade[]; openedAt?: number };

export const Plot = ({ candles, size, count, offset, setCount, setOffset, symbol, interval, levels, trades, openedAt }: PlotProps) => {
    const clip = useId();
    const [hover, setHover] = useState<{ x: number; y: number } | null>(null);
    const drag = useRef<{ x: number; y: number; offset: number; count: number; zoom: number; zone: "plot" | "price" | "time" } | null>(null);
    // Dragging the price scale stretches the candles: below 1 tall, above 1 flat.
    const [priceZoom, setPriceZoom] = useState(1);
    const [zone, setZone] = useState<"plot" | "price" | "time">("plot");

    const total = candles.length;
    const shownCount = Math.min(count, total);
    const maxOffset = Math.max(0, total - shownCount);
    const shift = Math.min(offset, maxOffset);
    const rows = useMemo(() => candles.slice(total - shift - shownCount, total - shift), [candles, total, shift, shownCount]);

    const { w, h } = size;
    const plotW = Math.max(0, w - AXIS_W);
    const plotH = Math.max(0, h - TOP - AXIS_H);
    const volH = plotH * 0.14;
    const priceH = plotH - volH - 6;
    const slot = plotW / (rows.length + (shift === 0 ? GAP : 0));
    const step = INTERVAL_MS[interval] ?? 900000;

    const lo = Math.min(...rows.map((c) => c.l));
    const hi = Math.max(...rows.map((c) => c.h));
    const span = hi - lo || hi * 0.001;
    // Levels are drawn when they sit near the price in view; a far level would flatten the candles.
    const near = levels.filter((level) => level.price > lo - span * 0.8 && level.price < hi + span * 0.8);
    // The others are named at the edge they lie beyond, so the plan is never out of sight.
    const above = levels.filter((level) => level.price >= hi + span * 0.8).sort((a, b) => a.price - b.price);
    const below = levels.filter((level) => level.price <= lo - span * 0.8).sort((a, b) => b.price - a.price);
    const fitMin = Math.min(lo, ...near.map((level) => level.price)) - span * 0.06;
    const fitMax = Math.max(hi, ...near.map((level) => level.price)) + span * 0.06;
    const min = (fitMin + fitMax) / 2 - ((fitMax - fitMin) / 2) * priceZoom;
    const max = (fitMin + fitMax) / 2 + ((fitMax - fitMin) / 2) * priceZoom;
    const y = (price: number) => TOP + ((max - price) / (max - min)) * priceH;
    const priceAt = (py: number) => max - ((py - TOP) / priceH) * (max - min);
    const x = (i: number) => (i + 0.5) * slot;
    const xAt = (time: number) => ((time - rows[0].t) / step + 0.5) * slot;
    const maxVol = Math.max(...rows.map((c) => c.v), 1);
    const body = Math.max(1, Math.min(14, slot * 0.66));

    const tickStep = niceStep(max - min, 6);
    const decimals = Math.max(0, Math.min(6, -Math.floor(Math.log10(tickStep)) + (tickStep < 1 ? 0 : 0)));
    const fmt = (value: number) => value.toLocaleString(undefined, { minimumFractionDigits: Math.max(decimals, value >= 100 ? 1 : value >= 1 ? 2 : 4), maximumFractionDigits: Math.max(decimals, value >= 100 ? 1 : value >= 1 ? 3 : 5) });
    const ticks: number[] = [];
    for (let value = Math.ceil(min / tickStep) * tickStep; value < max; value += tickStep) ticks.push(value);

    // A scale label gives way to a price tag drawn over the same spot.
    const tagged = [...near.map((level) => y(level.price)), ...(shift === 0 ? [y(rows[rows.length - 1].c)] : [])];
    const clear = (value: number) => tagged.every((py) => Math.abs(py - y(value)) > 18);
    // Edge notes step away from a level line drawn at the same height.
    const edge = (start: number, dir: 1 | -1, list: ChartLevel[]) => {
        let py = start;
        return list.map((level) => {
            while (near.some((item) => y(item.price) > py - 22 && y(item.price) < py + 9)) py += dir * 16;
            const at = py;
            py += dir * 16;
            return { level, py: at, arrow: dir === 1 ? "↑" : "↓" };
        });
    };

    const daily = interval === "D";
    const timeLabel = (time: number, withDate: boolean) =>
        daily || withDate ? new Date(time).toLocaleDateString(undefined, { day: "numeric", month: "short" }) : new Date(time).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
    const every = Math.max(1, Math.round(rows.length / Math.max(2, Math.floor(plotW / 110))));
    const timeTicks = rows.map((candle, i) => ({ candle, i })).filter(({ i }) => i % every === Math.floor(every / 2));

    const last = rows[rows.length - 1];
    const rising = last.c >= last.o;
    const hoverIndex = hover ? Math.max(0, Math.min(rows.length - 1, Math.floor(hover.x / slot))) : null;
    const read = hoverIndex !== null ? rows[hoverIndex] : last;
    const readChange = ((read.c - read.o) / read.o) * 100;

    // The trader's own entries and exits on this instrument, where they fall inside the view.
    const from = rows[0].t;
    const to = last.t + step;
    const marks = trades
        .filter((trade) => trade.instrument === symbol && trade.entryPrice > 0 && trade.exitPrice > 0)
        .flatMap((trade) => {
            const fills = trade.executions?.length ? trade.executions : [...(trade.openedAt ? [{ kind: "entry" as const, price: trade.entryPrice, at: trade.openedAt }] : []), { kind: "exit" as const, price: trade.exitPrice, at: trade.closedAt }];
            return fills.filter((fill) => fill.at >= from && fill.at <= to && fill.price > min && fill.price < max).map((fill) => ({ ...fill, long: trade.direction === "Long", id: `${trade.id}-${fill.kind}-${fill.at}` }));
        });

    const zoneAt = (px: number, py: number) => (px > plotW ? "price" : py > h - AXIS_H ? "time" : "plot");
    const reset = () => {
        setOffset(0);
        setCount(DEFAULT_COUNT);
        setPriceZoom(1);
    };

    const move = (event: React.PointerEvent<HTMLDivElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const px = event.clientX - rect.left;
        const py = event.clientY - rect.top;
        if (drag.current?.zone === "price") setPriceZoom(Math.max(0.15, Math.min(6, drag.current.zoom * Math.exp((py - drag.current.y) / 180))));
        else if (drag.current?.zone === "time") setCount(Math.round(Math.max(MIN_COUNT, Math.min(total, drag.current.count * Math.exp((px - drag.current.x) / 220)))));
        else if (drag.current) {
            const moved = Math.round((px - drag.current.x) / Math.max(slot, 1));
            setOffset(Math.max(0, Math.min(maxOffset, drag.current.offset + moved)));
        }
        if (!drag.current) setZone(zoneAt(px, py));
        setHover(px >= 0 && px <= plotW && py >= TOP && py <= TOP + plotH ? { x: px, y: py } : null);
    };

    return (
        <div
            className={`relative h-full select-none ${zone === "price" ? "cursor-ns-resize" : zone === "time" ? "cursor-ew-resize" : "cursor-crosshair"}`}
            style={{ touchAction: "pan-y" }}
            onPointerMove={move}
            // Safari would otherwise select the text around the chart during a drag.
            onMouseDown={(event) => event.preventDefault()}
            onPointerDown={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                const px = event.clientX - rect.left;
                const py = event.clientY - rect.top;
                drag.current = { x: px, y: py, offset: shift, count: shownCount, zoom: priceZoom, zone: zoneAt(px, py) };
                event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
            onPointerLeave={() => {
                drag.current = null;
                setHover(null);
            }}
            onDoubleClick={reset}
        >
            <svg width={w} height={h} className="block" role="img" aria-label={`${symbol} candle chart`}>
                {/* Scale */}
                {ticks.map((value) => (
                    <g key={value}>
                        <line x1={0} x2={plotW} y1={y(value)} y2={y(value)} stroke="#FFFFFF" strokeOpacity={0.045} />
                        {clear(value) && (
                            <text x={plotW + 10} y={y(value) + 4} fontSize={11} fill="#8a8a94" className="tabular-nums">
                                {fmt(value)}
                            </text>
                        )}
                    </g>
                ))}
                {timeTicks.map(({ candle, i }, n) => (
                    <text key={candle.t} x={x(i)} y={h - 7} fontSize={11} fill="#8a8a94" textAnchor="middle" className="tabular-nums">
                        {timeLabel(candle.t, n > 0 && new Date(candle.t).getDate() !== new Date(timeTicks[n - 1].candle.t).getDate())}
                    </text>
                ))}

                {/* Volume, then candles */}
                {rows.map((candle, i) => {
                    const vh = (candle.v / maxVol) * volH;
                    return <rect key={`v${candle.t}`} x={x(i) - body / 2} y={TOP + plotH - vh} width={body} height={vh} fill={candle.c >= candle.o ? ALT_UP : ALT_DOWN} opacity={0.22} />;
                })}
                <clipPath id={clip}>
                    <rect x={0} y={TOP} width={plotW} height={priceH} />
                </clipPath>
                <g clipPath={`url(#${clip})`}>
                {rows.map((candle, i) => {
                    // The Alture & Co. candle: grey rising body with a cyan border, white falling body with a soft pink border.
                    const rising = candle.c >= candle.o;
                    return (
                        <g key={candle.t}>
                            <line x1={x(i)} x2={x(i)} y1={y(candle.h)} y2={y(candle.l)} stroke="#d8d8dc" strokeOpacity={0.55} strokeWidth={1} />
                            <rect x={x(i) - body / 2} y={Math.min(y(candle.o), y(candle.c))} width={body} height={Math.max(1, Math.abs(y(candle.o) - y(candle.c)))} fill={rising ? "#9C9C9C" : "#FFFFFF"} stroke={rising ? ALT_UP : ALT_DOWN} strokeOpacity={rising ? 1 : 0.7} strokeWidth={body > 3 ? 1 : 0.6} />
                        </g>
                    );
                })}
                </g>

                {/* The trade in progress, drawn as an Alture structure: soft risk and
                    reward zones that fade in from the entry spine, hairline levels, and
                    monogram tags on the scale instead of three loud horizontal lines. */}
                {(() => {
                    const find = (name: string) => near.find((level) => level.label === name);
                    const entry = find("Entry");
                    const stop = find("Stop loss");
                    const target = find("Take profit");
                    const others = near.filter((level) => level !== entry && level !== stop && level !== target);
                    // From the candle of the entry when its time is given, so nothing before the trade sits inside it.
                    const x0 = openedAt ? Math.max(0, xAt(openedAt)) : Math.max(0, plotW * 0.58);
                    const zone = (from: number, to: number, color: string, id: string) => (
                        <>
                            <defs>
                                <linearGradient id={`${clip}-${id}`} x1="0" x2="1" y1="0" y2="0">
                                    <stop offset="0" stopColor={color} stopOpacity={0.02} />
                                    <stop offset="1" stopColor={color} stopOpacity={0.16} />
                                </linearGradient>
                            </defs>
                            <rect x={x0} width={plotW - x0} y={Math.min(y(from), y(to))} height={Math.abs(y(from) - y(to))} fill={`url(#${clip}-${id})`} />
                        </>
                    );
                    // On the scale: the price alone, marked by the level's colour. Its name sits in the
                    // chart on a compact chip beside the structure, so neither covers the scale.
                    // Price tags never sit on each other: they stack away from the live price, 20 px apart.
                    const placed = new Map<number, number>();
                    const spots = [...new Set(near.map((level) => level.price))].map((price) => ({ price, at: y(price) }));
                    const live = shift === 0 ? y(last.c) : -Infinity;
                    let edge = live;
                    for (const spot of spots.filter((sp) => sp.at >= live).sort((a, b) => a.at - b.at)) placed.set(spot.price, (edge = Math.max(spot.at, edge + 20)));
                    edge = live;
                    for (const spot of spots.filter((sp) => sp.at < live).sort((a, b) => b.at - a.at)) placed.set(spot.price, (edge = Math.min(spot.at, edge - 20)));
                    const tagY = (price: number) => placed.get(price) ?? y(price);
                    const tag = (level: ChartLevel, color: string) => (
                        <g key={`tag-${level.label}`}>
                            <rect x={plotW + 1} y={tagY(level.price) - 9} width={AXIS_W - 2} height={18} rx={3} fill="#07080a" />
                            <rect x={plotW + 1} y={tagY(level.price) - 9} width={2} height={18} fill={color} />
                            <text x={plotW + AXIS_W - 6} y={tagY(level.price) + 4} fontSize={10.5} fill="#e9e9ec" textAnchor="end" className="tabular-nums">
                                {fmt(level.price)}
                            </text>
                        </g>
                    );
                    const name = (level: ChartLevel, text: string, color: string, place: "above" | "below" | "left") => {
                        const width = text.length * 6.2 + 14;
                        const cx = place === "left" ? Math.max(4, x0 - 12 - width) : Math.min(x0 + 10, plotW - width - 4);
                        const cy = place === "above" ? y(level.price) - 21 : place === "below" ? y(level.price) + 4 : y(level.price) - 8.5;
                        return (
                            <g key={`name-${level.label}`}>
                                <rect x={cx} y={cy} width={width} height={17} rx={3} fill="#07080a" fillOpacity={0.88} stroke={color} strokeOpacity={0.35} />
                                <text x={cx + 7} y={cy + 11.8} fontSize={9.5} fontWeight={600} fill={color} letterSpacing="0.09em">
                                    {text}
                                </text>
                            </g>
                        );
                    };
                    const risk = entry && stop ? Math.abs(entry.price - stop.price) : 0;
                    const reward = entry && target ? Math.abs(target.price - entry.price) : 0;
                    return (
                        <g aria-label="Trade plan">
                            {entry && stop && zone(entry.price, stop.price, ALT_DOWN, "risk")}
                            {entry && target && zone(entry.price, target.price, ALT_UP, "reward")}
                            {stop && <line x1={x0} x2={plotW} y1={y(stop.price)} y2={y(stop.price)} stroke={ALT_DOWN} strokeOpacity={0.55} strokeDasharray="1 3" />}
                            {target && (
                                <>
                                    <line x1={x0} x2={plotW} y1={y(target.price)} y2={y(target.price)} stroke={ALT_UP} strokeOpacity={0.7} />
                                    <path d={`M ${plotW - 14} ${y(target.price)} l 5 -5 l 5 5 l -5 5 Z`} fill="none" stroke={ALT_UP} strokeWidth={1.2} />
                                </>
                            )}
                            {entry && (
                                <>
                                    <line x1={0} x2={plotW} y1={y(entry.price)} y2={y(entry.price)} stroke="#FFFFFF" strokeOpacity={0.14} />
                                    <line x1={x0} x2={plotW} y1={y(entry.price)} y2={y(entry.price)} stroke="#FFFFFF" strokeOpacity={0.75} />
                                    {(stop || target) && <line x1={x0} x2={x0} y1={y(target?.price ?? entry.price)} y2={y(stop?.price ?? entry.price)} stroke="#FFFFFF" strokeOpacity={0.35} />}
                                    <path d={`M ${x0} ${y(entry.price) - 6} l 6 6 l -6 6 l -6 -6 Z`} fill="#07080a" stroke="#FFFFFF" strokeWidth={1.4} />
                                </>
                            )}
                            {risk > 0 && reward > 0 && (
                                <text x={plotW - 22} y={y(target!.price) + (y(entry!.price) > y(target!.price) ? 16 : -8)} textAnchor="end" fontSize={11} fill={ALT_UP} letterSpacing="0.04em" className="tabular-nums">
                                    {(reward / risk).toFixed(1)}R
                                </text>
                            )}
                            {stop && name(stop, "STOP LOSS", ALT_DOWN, (target?.price ?? Infinity) > stop.price ? "below" : "above")}
                            {target && name(target, "TAKE PROFIT", ALT_UP, (stop?.price ?? -Infinity) < target.price ? "above" : "below")}
                            {entry && name(entry, "ENTRY", "#FFFFFF", "left")}
                            {stop && tag(stop, ALT_DOWN)}
                            {target && tag(target, ALT_UP)}
                            {entry && tag(entry, "#FFFFFF")}
                            {others.map((level) => tag(level, level.color))}
                        </g>
                    );
                })()}

                {[...edge(TOP + 12, 1, above), ...edge(TOP + priceH - 6, -1, below)].map(({ level, py, arrow }) => (
                    <text key={level.label} x={plotW - 8} y={py} fontSize={10} fontWeight={600} fill={level.color} textAnchor="end" letterSpacing="0.06em" className="tabular-nums">
                        {level.label.toUpperCase()} {fmt(level.price)} {arrow}
                    </text>
                ))}

                {/* Past entries and exits from the journal */}
                {marks.map((mark) => {
                    const entry = mark.kind === "entry";
                    const below = entry ? mark.long : !mark.long;
                    const mx = xAt(mark.at);
                    const my = y(mark.price);
                    return <path key={mark.id} d={below ? `M ${mx} ${my + 4} l -6 10 h 12 Z` : `M ${mx} ${my - 4} l -6 -10 h 12 Z`} fill={entry ? "#FFFFFF" : ACCENT} stroke="#000" strokeWidth={1} />;
                })}

                {/* Last price */}
                {shift === 0 && (
                    <g>
                        <line x1={0} x2={plotW} y1={y(last.c)} y2={y(last.c)} stroke={rising ? ALT_UP : ALT_DOWN} strokeOpacity={0.5} strokeDasharray="2 4" />
                        <rect x={plotW + 1} y={y(last.c) - 10} width={AXIS_W - 2} height={20} fill={rising ? ALT_UP : ALT_DOWN} />
                        <text x={plotW + 10} y={y(last.c) + 4} fontSize={11} fontWeight={600} fill="#000000" className="tabular-nums">
                            {fmt(last.c)}
                        </text>
                    </g>
                )}

                {/* Crosshair */}
                {hover && hoverIndex !== null && !drag.current && (
                    <g>
                        <line x1={x(hoverIndex)} x2={x(hoverIndex)} y1={TOP} y2={TOP + plotH} stroke="#FFFFFF" strokeOpacity={0.22} />
                        {hover.y <= TOP + priceH && (
                            <>
                                <line x1={0} x2={plotW} y1={hover.y} y2={hover.y} stroke="#FFFFFF" strokeOpacity={0.22} />
                                <rect x={plotW + 1} y={hover.y - 10} width={AXIS_W - 2} height={20} fill="#1c1c20" />
                                <text x={plotW + 10} y={hover.y + 4} fontSize={11} fill="#FFFFFF" className="tabular-nums">
                                    {fmt(priceAt(hover.y))}
                                </text>
                            </>
                        )}
                        <rect x={Math.max(0, Math.min(plotW - 96, x(hoverIndex) - 48))} y={h - AXIS_H + 2} width={96} height={AXIS_H - 4} fill="#1c1c20" />
                        <text x={Math.max(48, Math.min(plotW - 48, x(hoverIndex)))} y={h - 7} fontSize={11} fill="#FFFFFF" textAnchor="middle" className="tabular-nums">
                            {new Date(read.t).toLocaleString(undefined, daily ? { day: "numeric", month: "short", year: "numeric" } : { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                        </text>
                    </g>
                )}
            </svg>

            {/* The candle being read */}
            <p className="pointer-events-none absolute left-0 top-0 flex flex-wrap gap-x-4 text-xs tabular-nums text-white/45">
                {(
                    [
                        ["O", read.o],
                        ["H", read.h],
                        ["L", read.l],
                        ["C", read.c],
                    ] as const
                ).map(([name, value]) => (
                    <span key={name}>
                        {name} <span className="text-white/85">{fmt(value)}</span>
                    </span>
                ))}
                <span className={readChange >= 0 ? "text-[#4DD0E1]" : "text-[#E955A8]"}>
                    {readChange >= 0 ? "+" : ""}
                    {readChange.toFixed(2)}%
                </span>
                {marks.length > 0 && <span className="text-white/35">▲ your entries and exits</span>}
            </p>

            {(shift > 0 || priceZoom !== 1 || shownCount !== Math.min(DEFAULT_COUNT, total)) && (
                <button
                    type="button"
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={reset}
                    className="absolute bottom-8 rounded-lg bg-[#1c1c20] px-2.5 py-1 text-[11px] text-white hover:bg-[#2a2a30]"
                    style={{ right: AXIS_W + 8 }}
                >
                    Latest →
                </button>
            )}
        </div>
    );
};

// The terminal's own chart: real candles and volume, a readable scale, a
// crosshair, the levels of the trade in progress and the trader's past entries
// and exits on this instrument. Scroll to zoom, drag to move through history.
const TerminalChart = ({ symbol, interval, levels = [], trades = [] }: { symbol: string; interval: string; levels?: ChartLevel[]; trades?: ClosedTrade[] }) => {
    const wrap = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState({ w: 0, h: 0 });
    const [data, setData] = useState<{ key: string; candles: Candle[] } | null>(null);
    const [failed, setFailed] = useState(false);
    const [count, setCount] = useState(DEFAULT_COUNT);
    const [offset, setOffset] = useState(0);
    const key = `${symbol}|${interval}`;

    useEffect(() => {
        const node = wrap.current;
        if (!node) return;
        const observer = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
        observer.observe(node);
        // Zooming with the wheel has to be able to stop the page from scrolling.
        const onWheel = (event: WheelEvent) => {
            if (Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
            event.preventDefault();
            setCount((current) => Math.max(30, Math.min(500, Math.round(current * (event.deltaY > 0 ? 1.12 : 0.89)))));
        };
        node.addEventListener("wheel", onWheel, { passive: false });
        return () => {
            observer.disconnect();
            node.removeEventListener("wheel", onWheel);
        };
    }, []);

    useEffect(() => {
        let cancelled = false;
        setFailed(false);
        setOffset(0);
        setCount(DEFAULT_COUNT);
        const load = async () => {
            try {
                const res = await fetch(`/api/market/klines?symbol=${symbol}&interval=${interval}&limit=500`, { cache: "no-store" });
                if (!res.ok) throw new Error("unavailable");
                const json = await res.json();
                if (!cancelled) setData({ key: `${symbol}|${interval}`, candles: json.candles });
            } catch {
                if (!cancelled) setFailed(true);
            }
        };
        load();
        const id = setInterval(load, 15000);
        return () => {
            cancelled = true;
            clearInterval(id);
        };
    }, [symbol, interval]);

    const candles = data?.key === key ? data.candles : null;

    return (
        <div ref={wrap} className="h-full">
            {candles && candles.length >= 2 && size.w > 0 && size.h > 0 ? (
                <Plot candles={candles} size={size} count={count} offset={offset} setCount={setCount} setOffset={setOffset} symbol={symbol} interval={interval} levels={levels} trades={trades} />
            ) : (
                <div className="flex h-full items-center justify-center text-sm text-white/40">{failed && !candles ? "The chart is unavailable right now: the market data source could not be reached." : "Loading the chart…"}</div>
            )}
        </div>
    );
};

export default TerminalChart;
