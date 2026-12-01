"use client";

// Homepage opening, two scenes on one pinned stage, driven by native scroll:
// 1. the name composes over a price grid seen in perspective;
// 2. the camera moves into the grid, which turns into candles, levels and a tape.
// The candles are an illustration drawn from a fixed seed, never market data.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const UP = "#4DD0E1";
const DN = "#E955A8";

// Fixed pseudo-random series: the same illustration on every visit.
const series = (() => {
    let s = 7;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const out: { o: number; h: number; l: number; c: number }[] = [];
    let p = 100;
    for (let i = 0; i < 64; i++) {
        const o = p;
        const c = o + (r() - 0.46) * 4;
        out.push({ o, c, h: Math.max(o, c) + r() * 1.8, l: Math.min(o, c) - r() * 1.8 });
        p = c;
    }
    return out;
})();

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const span = (p: number, a: number, b: number) => ease((p - a) / (b - a));

export default function CinemaOpening() {
    const stage = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const [p, setP] = useState(0);
    const [still, setStill] = useState(false);

    useEffect(() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        setStill(reduce);
        let raf = 0;
        const read = () => {
            raf = 0;
            const el = stage.current;
            if (!el) return;
            const r = el.getBoundingClientRect();
            const total = el.offsetHeight - window.innerHeight;
            setP(reduce ? 1 : clamp(-r.top / Math.max(1, total)));
        };
        const on = () => { if (!raf) raf = requestAnimationFrame(read); };
        read();
        window.addEventListener("scroll", on, { passive: true });
        window.addEventListener("resize", on);
        return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
    }, []);

    useEffect(() => {
        const c = canvas.current;
        if (!c) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = c.clientWidth, h = c.clientHeight;
        c.width = w * dpr; c.height = h * dpr;
        const ctx = c.getContext("2d");
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        const mobile = w < 768;

        // Scene 1: perspective grid. The horizon rises as the camera moves in.
        const into = span(p, 0.15, 0.55);
        const horizon = h * (0.62 - 0.22 * into);
        const vx = w / 2;
        const grid = 1 - span(p, 0.45, 0.7) * 0.75;
        ctx.lineWidth = 1;
        for (let i = -14; i <= 14; i++) {
            const x = vx + i * (w / 9) * (1 + into * 1.6);
            ctx.strokeStyle = `rgba(77,208,225,${0.07 * grid * (1 - Math.abs(i) / 15)})`;
            ctx.beginPath(); ctx.moveTo(vx, horizon); ctx.lineTo(x, h); ctx.stroke();
        }
        const shift = (p * 6) % 1;
        for (let j = 0; j < 14; j++) {
            const t = (j + shift) / 14;
            const y = horizon + (h - horizon) * t * t;
            ctx.strokeStyle = `rgba(255,255,255,${0.05 * grid * t})`;
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }
        // A thin cyan reflection on the horizon.
        const glow = ctx.createLinearGradient(0, horizon - 1, 0, horizon + 40);
        glow.addColorStop(0, `rgba(77,208,225,${0.35 * grid * (1 - span(p, 0.45, 0.6))})`);
        glow.addColorStop(1, "rgba(77,208,225,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, horizon, w, 40);

        // Scene 2: candles grow out of the grid, then levels and execution marks.
        const grow = span(p, 0.5, 0.8);
        if (grow > 0) {
            const n = mobile ? 34 : 64;
            const data = series.slice(-n);
            const lo = Math.min(...data.map((d) => d.l)), hi = Math.max(...data.map((d) => d.h));
            const top = h * 0.34, bottom = h * 0.8;
            const y = (v: number) => bottom - ((v - lo) / (hi - lo)) * (bottom - top);
            const gap = (w * (mobile ? 0.9 : 0.8)) / n;
            const x0 = (w - gap * n) / 2;
            const shown = Math.floor(n * grow);
            data.slice(0, shown).forEach((d, i) => {
                const up = d.c >= d.o;
                const x = x0 + i * gap + gap / 2;
                ctx.globalAlpha = i === shown - 1 ? 0.5 : 0.9;
                ctx.strokeStyle = ctx.fillStyle = up ? UP : DN;
                ctx.beginPath(); ctx.moveTo(x, y(d.h)); ctx.lineTo(x, y(d.l)); ctx.stroke();
                const bt = y(Math.max(d.o, d.c)), bh = Math.max(1, Math.abs(y(d.o) - y(d.c)));
                ctx.fillRect(x - gap * 0.3, bt, gap * 0.6, bh);
            });
            ctx.globalAlpha = 1;
            const lv = span(p, 0.72, 0.88);
            if (lv > 0) {
                [data[Math.floor(n * 0.3)].l, data[Math.floor(n * 0.7)].h].forEach((v, k) => {
                    ctx.strokeStyle = `rgba(255,255,255,${0.35 * lv})`;
                    ctx.setLineDash([4, 6]);
                    ctx.beginPath(); ctx.moveTo(x0, y(v)); ctx.lineTo(x0 + gap * n * lv, y(v)); ctx.stroke();
                    ctx.setLineDash([]);
                    ctx.fillStyle = `rgba(255,255,255,${0.5 * lv})`;
                    ctx.font = "11px ui-monospace, Menlo, monospace";
                    ctx.fillText(k ? "RESISTANCE" : "SUPPORT", x0, y(v) - 8);
                });
            }
        }
    }, [p]);

    const name = "Alture & Co.";
    const reveal = still ? 1 : span(p, 0, 0.12) * 0.4 + 0.6;
    const titleOut = 1 - span(p, 0.25, 0.42);
    const scene2 = span(p, 0.55, 0.7) * (1 - span(p, 0.94, 1));

    return (
        <section ref={stage} className="relative bg-black" style={{ height: still ? "100vh" : "320vh" }}>
            <div className="sticky top-0 h-screen overflow-hidden">
                <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />

                {/* Scene 1: the name */}
                <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center" style={{ opacity: titleOut, transform: `translateY(${-60 * (1 - titleOut)}px) scale(${1 + 0.08 * (1 - titleOut)})` }}>
                    <h1 className="font-logo text-[52px] font-extralight leading-none tracking-[-0.03em] text-white sm:text-[88px] md:text-[132px]" aria-label={name}>
                        {name.split("").map((ch, i) => (
                            <span key={i} aria-hidden="true" className="inline-block opacity-0" style={{ animation: still ? "none" : `co-in 0.9s cubic-bezier(.2,.7,.2,1) ${0.15 + i * 0.05}s forwards`, opacity: still ? 1 : undefined, whiteSpace: "pre" }}>{ch}</span>
                        ))}
                    </h1>
                    <p className="mt-6 text-[11px] uppercase tracking-[0.42em] text-white/50" style={{ opacity: reveal, animation: still ? "none" : "co-fade 1.2s ease 1s both" }}>Software · Education · Trading</p>
                    <p className="absolute bottom-10 text-[11px] uppercase tracking-[0.3em] text-white/30" style={{ animation: still ? "none" : "co-fade 1s ease 1.8s both" }}>Scroll</p>
                </div>

                {/* Scene 2: the trading universe */}
                <div className="pointer-events-none absolute inset-x-0 top-[13vh] px-4 text-center md:top-[12vh]" style={{ opacity: scene2, transform: `translateY(${20 * (1 - scene2)}px)` }}>
                    <p className="text-[11px] uppercase tracking-[0.35em] text-[#4DD0E1]">The market</p>
                    <h2 className="mx-auto mt-3 max-w-3xl font-logo text-[30px] font-extralight leading-[1.05] tracking-[-0.02em] text-white md:text-[52px]">Every candle is a decision. <span className="text-white/40">Most are made blind.</span></h2>
                </div>
                <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[10.5px] text-white/30" style={{ opacity: scene2 }}>Illustration, not live market data.</p>
                <div className="absolute bottom-14 left-1/2 -translate-x-1/2" style={{ opacity: span(p, 0.88, 0.95) * (1 - span(p, 0.97, 1)) || (still ? 1 : 0) }}>
                    <Link href="/alturelock" className="text-[13px] text-white underline-offset-4 hover:underline">See how AltureLock reads it →</Link>
                </div>
            </div>
            <style>{`@keyframes co-in{from{opacity:0;transform:translateY(0.35em);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}@keyframes co-fade{from{opacity:0}to{opacity:1}}`}</style>
        </section>
    );
}
