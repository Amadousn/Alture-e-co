"use client";

// Moving visuals for the Academy page headers. The candles are real historical BTCUSDT candles
// from the lessons (education-chart-data), replayed slowly; they are decoration, never results.
// With reduced motion they stay still.

import { useEffect, useState } from "react";
import { SCENES, type SceneId } from "@/utils/education-chart-data";

const UP = "#4DD0E1", DN = "#E955A8";
const candlesOf = (id: SceneId) => SCENES[id].views[SCENES[id].timeframe]!.candles;

function useTick(ms: number, n: number) {
    const [i, setI] = useState(n);
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        setI(Math.floor(n * 0.4));
        const t = setInterval(() => setI((v) => (v >= n + 8 ? Math.floor(n * 0.4) : v + 1)), ms);
        return () => clearInterval(t);
    }, [ms, n]);
    return i;
}

// Real candles appearing one by one, then the replay starts again.
// soft: muted cyan and dusty rose, no glow, slower replay. A quiet visual behind a headline.
const SOFT = { up: "#7FB8C0", dn: "#B98A9E" };
export function CandleReplay({ scene = "uptrend", className = "", soft = false }: { scene?: SceneId; className?: string; soft?: boolean }) {
    const cu = soft ? SOFT.up : UP, cd = soft ? SOFT.dn : DN;
    const all = candlesOf(scene);
    const W = 520, H = 240, pad = 16;
    const lo = Math.min(...all.map((k) => k.l)), hi = Math.max(...all.map((k) => k.h));
    const y = (v: number) => pad + (1 - (v - lo) / (hi - lo || 1)) * (H - 2 * pad);
    const step = W / all.length;
    const shown = Math.min(useTick(soft ? 900 : 420, all.length), all.length);
    const last = all[shown - 1];
    return (
        <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={className}>
            {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={0} x2={W} y1={H * f} y2={H * f} stroke="#fff" strokeOpacity={soft ? 0.035 : 0.05} />)}
            {all.slice(0, shown).map((k, i) => {
                const up = k.c >= k.o, c = up ? cu : cd, x = i * step + step / 2;
                const age = shown - 1 - i;
                return (
                    <g key={k.t} opacity={soft ? Math.max(0.45, 0.85 - age * 0.012) : i === shown - 1 ? 1 : 0.75} style={soft ? { transition: "opacity 1.2s ease" } : undefined}>
                        <line x1={x} x2={x} y1={y(k.h)} y2={y(k.l)} stroke={c} strokeWidth={1} />
                        <rect x={x - step * 0.3} width={step * 0.6} y={Math.min(y(k.o), y(k.c))} height={Math.max(1.5, Math.abs(y(k.o) - y(k.c)))} fill={c} rx={0.8} style={i === shown - 1 ? { filter: `drop-shadow(0 0 ${soft ? 3 : 6}px ${c}${soft ? "66" : ""})` } : undefined} />
                    </g>
                );
            })}
            {last && <>
                <line x1={0} x2={W} y1={y(last.c)} y2={y(last.c)} stroke={last.c >= last.o ? cu : cd} strokeOpacity={soft ? 0.3 : 0.5} strokeDasharray="3 4" />
                <circle cx={(shown - 1) * step + step / 2} cy={y(last.c)} r={soft ? 2.5 : 3} fill="#fff" opacity={soft ? 0.8 : 1} />
            </>}
        </svg>
    );
}

// The closes of real candles as a line that draws itself, with a glowing price dot.
export function LiveLine({ scene = "uptrend", className = "" }: { scene?: SceneId; className?: string }) {
    const all = candlesOf(scene);
    const W = 520, H = 240, pad = 20;
    const lo = Math.min(...all.map((k) => k.c)), hi = Math.max(...all.map((k) => k.c));
    const y = (v: number) => pad + (1 - (v - lo) / (hi - lo || 1)) * (H - 2 * pad);
    const step = W / (all.length - 1);
    const shown = Math.max(2, Math.min(useTick(260, all.length), all.length));
    const pts = all.slice(0, shown).map((k, i) => [i * step, y(k.c)] as const);
    const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
    const [lx, ly] = pts[pts.length - 1];
    return (
        <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={className}>
            <defs><linearGradient id="ll-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={UP} stopOpacity=".28" /><stop offset="1" stopColor={UP} stopOpacity="0" /></linearGradient></defs>
            <path d={`${d} L${lx} ${H} L0 ${H} Z`} fill="url(#ll-fill)" />
            <path d={d} fill="none" stroke={UP} strokeWidth={1.8} style={{ filter: `drop-shadow(0 0 6px ${UP})` }} />
            <circle cx={lx} cy={ly} r={9} fill={UP} opacity={0.18}><animate attributeName="r" values="5;12;5" dur="1.8s" repeatCount="indefinite" /></circle>
            <circle cx={lx} cy={ly} r={3.5} fill="#fff" />
        </svg>
    );
}

// A slow, continuous drift of real candles from right to left, like a chart that keeps living.
// The price scale eases towards the visible range, so nothing jumps. The series is played
// forwards then backwards (each candle mirrored) so the loop has no seam.
export function SmoothCandles({ scene = "uptrend", className = "", speed = 0.45 }: { scene?: SceneId; className?: string; speed?: number }) {
    const base = candlesOf(scene);
    const seq = [...base, ...[...base].reverse().map((k) => ({ ...k, o: k.c, c: k.o, t: -k.t }))];
    const N = 34, W = 520, H = 240, pad = 22;
    const step = W / N;
    const [frame, setFrame] = useState({ off: 0, lo: 0, hi: 0 });
    useEffect(() => {
        const range = (off: number) => {
            const vis = Array.from({ length: N + 2 }, (_, i) => seq[(Math.floor(off) + i) % seq.length]);
            return [Math.min(...vis.map((k) => k.l)), Math.max(...vis.map((k) => k.h))];
        };
        const [l0, h0] = range(0);
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setFrame({ off: 0, lo: l0, hi: h0 }); return; }
        let raf = 0, start = 0, lo = l0, hi = h0;
        const loop = (now: number) => {
            if (!start) start = now;
            const off = (((now - start) / 1000) * speed) % seq.length;
            const [l, h] = range(off);
            lo += (l - lo) * 0.02; hi += (h - hi) * 0.02;
            setFrame({ off, lo, hi });
            raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [scene, speed]);
    const { off, lo, hi } = frame;
    if (!hi) return <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} className={className} />;
    const y = (v: number) => pad + (1 - (v - lo) / (hi - lo || 1)) * (H - 2 * pad);
    const frac = off - Math.floor(off);
    const items = Array.from({ length: N + 2 }, (_, i) => ({ k: seq[(Math.floor(off) + i) % seq.length], x: (i - frac) * step + step / 2 }));
    const last = items[N - 1];
    return (
        <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={className}>
            <defs>
                <linearGradient id="sc-fade" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".25" stopColor="#fff" stopOpacity=".9" /><stop offset=".85" stopColor="#fff" stopOpacity="1" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
                <mask id="sc-mask"><rect width={W} height={H} fill="url(#sc-fade)" /></mask>
            </defs>
            {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={0} x2={W} y1={H * f} y2={H * f} stroke="#fff" strokeOpacity={0.035} />)}
            <g mask="url(#sc-mask)">
                {items.map(({ k, x }, i) => {
                    const c = k.c >= k.o ? SOFT.up : SOFT.dn;
                    return (
                        <g key={`${k.t}-${i}`} opacity={0.8}>
                            <line x1={x} x2={x} y1={y(k.h)} y2={y(k.l)} stroke={c} strokeWidth={1} />
                            <rect x={x - step * 0.3} width={step * 0.6} y={Math.min(y(k.o), y(k.c))} height={Math.max(1.5, Math.abs(y(k.o) - y(k.c)))} fill={c} rx={0.8} />
                        </g>
                    );
                })}
            </g>
            {last && <line x1={0} x2={W} y1={y(last.k.c)} y2={y(last.k.c)} stroke="#fff" strokeOpacity={0.12} strokeDasharray="2 5" />}
        </svg>
    );
}
