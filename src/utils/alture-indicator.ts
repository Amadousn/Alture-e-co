// The Alture & Co indicator for the education charts: volume profile (POC, value area, LVN),
// market structure breaks and fair value gaps. A JavaScript port of the logic of the free
// TradingView script "Volume Profile + FVG + MS · Alture & Co" (indicators/alture-vp-market-structure.pine),
// computed on the real candles and real volumes of the chart. Education only.

import type { Candle } from "./education-chart-data";

export type Profile = { min: number; step: number; rows: number[]; poc: number; vah: number; val: number; lvn: [number, number][] };
export type Break = { from: number; to: number; price: number; up: boolean };
export type Gap = { from: number; to: number; top: number; bottom: number; up: boolean; filled: number | null };

// Volume at price: each candle's volume spread evenly over the rows its range covers.
export function profile(candles: Candle[], volumes: number[], count = 48, vaPct = 0.7, lvnPct = 0.65, win = 5): Profile | null {
    if (candles.length < 5) return null;
    const lo = Math.min(...candles.map((c) => c.l));
    const hi = Math.max(...candles.map((c) => c.h));
    if (!(hi > lo)) return null;
    const step = (hi - lo) / count;
    const rows = new Array(count).fill(0);
    candles.forEach((c, i) => {
        const v = volumes[i] ?? 0;
        if (!v) return;
        const a = Math.max(0, Math.min(count - 1, Math.floor((c.l - lo) / step)));
        const b = Math.max(0, Math.min(count - 1, Math.floor((c.h - lo) / step)));
        for (let r = a; r <= b; r++) rows[r] += v / (b - a + 1);
    });
    const total = rows.reduce((s, v) => s + v, 0);
    if (!total) return null;
    const poc = rows.indexOf(Math.max(...rows));
    // Value area: grow from the POC towards the larger neighbour until it holds vaPct of the volume.
    let up = poc;
    let dn = poc;
    let inside = rows[poc];
    while (inside < total * vaPct && (up < count - 1 || dn > 0)) {
        const above = up < count - 1 ? rows[up + 1] : -1;
        const below = dn > 0 ? rows[dn - 1] : -1;
        if (above >= below) inside += rows[++up];
        else inside += rows[--dn];
    }
    // Low volume nodes: local minima, well below the biggest row. At most two, the thinnest first.
    const max = rows[poc];
    const lvn = rows
        .map((v, r) => ({ v, r }))
        .filter(({ v, r }) => r >= win && r < count - win && v < max * (1 - lvnPct) && rows.slice(r - win, r + win + 1).every((x) => x >= v))
        .sort((a, b) => a.v - b.v)
        // Two nodes side by side are one thin area: keep the thinner.
        .filter((n, k, all) => all.slice(0, k).every((m) => Math.abs(m.r - n.r) > win))
        .slice(0, 2)
        .map(({ r }) => [lo + r * step, lo + (r + 1) * step] as [number, number]);
    return { min: lo, step, rows, poc: lo + (poc + 0.5) * step, vah: lo + (up + 1) * step, val: lo + dn * step, lvn };
}

// Structure breaks: a close beyond the last confirmed swing high or low (swings of pvL bars each side).
export function breaks(candles: Candle[], pvL = 3): Break[] {
    const out: Break[] = [];
    let high: { i: number; p: number } | null = null;
    let low: { i: number; p: number } | null = null;
    for (let i = 0; i < candles.length; i++) {
        // A swing is confirmed pvL bars after it.
        const k = i - pvL;
        if (k >= pvL) {
            const around = candles.slice(k - pvL, k + pvL + 1);
            if (around.every((c) => c.h <= candles[k].h)) high = { i: k, p: candles[k].h };
            if (around.every((c) => c.l >= candles[k].l)) low = { i: k, p: candles[k].l };
        }
        const c = candles[i];
        if (high && c.c > high.p) { out.push({ from: high.i, to: i, price: high.p, up: true }); high = null; }
        if (low && c.c < low.p) { out.push({ from: low.i, to: i, price: low.p, up: false }); low = null; }
    }
    return out;
}

// Fair value gaps: three candles where the first and the third do not overlap, at least minAtr × ATR(14) wide.
export function gaps(candles: Candle[], minAtr = 0.25, keep = 4): Gap[] {
    const tr = candles.map((c, i) => (i ? Math.max(c.h - c.l, Math.abs(c.h - candles[i - 1].c), Math.abs(c.l - candles[i - 1].c)) : c.h - c.l));
    const out: Gap[] = [];
    for (let i = 2; i < candles.length; i++) {
        const atr = tr.slice(Math.max(0, i - 14), i + 1).reduce((s, v) => s + v, 0) / Math.min(15, i + 1);
        const a = candles[i - 2];
        const c = candles[i];
        let g: Gap | null = null;
        if (c.l > a.h && c.l - a.h >= atr * minAtr) g = { from: i - 1, to: i, top: c.l, bottom: a.h, up: true, filled: null };
        if (c.h < a.l && a.l - c.h >= atr * minAtr) g = { from: i - 1, to: i, top: a.l, bottom: c.h, up: false, filled: null };
        if (!g) continue;
        for (let j = i + 1; j < candles.length; j++) {
            if ((g.up && candles[j].l <= g.bottom) || (!g.up && candles[j].h >= g.top)) { g.filled = j; break; }
        }
        out.push(g);
    }
    return out.filter((g) => g.filled === null).slice(-keep);
}
