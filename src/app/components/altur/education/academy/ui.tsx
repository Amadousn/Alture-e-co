"use client";

// The Academy's shared visual language, taken from the Home dashboard: dark layered cards,
// soft gradients in the module's colour, glowing chart lines and progress rings.

import { useEffect, useState } from "react";

export const UP = "#4DD0E1";
export const DOWN = "#E955A8";
export const INTRO_COLOR = "#9FB7FF";
export const label = "text-[10.5px] uppercase tracking-[0.16em] text-white/45";

// A progress ring that fills when it appears (and stays still with reduced motion).
export const Ring = ({ p, c, size = 76, stroke = 5, children }: { p: number; c: string; size?: number; stroke?: number; children?: React.ReactNode }) => {
    const [shown, setShown] = useState(0);
    useEffect(() => {
        const t = setTimeout(() => setShown(p), 80);
        return () => clearTimeout(t);
    }, [p]);
    const r = (size - stroke) / 2;
    const len = 2 * Math.PI * r;
    return (
        <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={c} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - shown / 100)} className="ac-ring" style={{ filter: `drop-shadow(0 0 6px ${c}80)` }} />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center">{children}</span>
        </span>
    );
};

// A faint glowing price line behind a hero card: decoration only.
export const ChartGlow = ({ color, id }: { color: string; id: string }) => (
    <svg aria-hidden="true" viewBox="0 0 800 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full opacity-40">
        <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".25" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
        <path d="M0 160 L60 150 L110 158 L170 130 L230 138 L290 110 L350 118 L410 92 L470 100 L530 70 L590 80 L650 54 L710 62 L800 34 L800 200 L0 200 Z" fill={`url(#${id})`} />
        <path d="M0 160 L60 150 L110 158 L170 130 L230 138 L290 110 L350 118 L410 92 L470 100 L530 70 L590 80 L650 54 L710 62 L800 34" fill="none" stroke={color} strokeWidth="1.5" style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
    </svg>
);

// The header card every Academy page opens with.
export const Hero = ({ k, title, sub, color, accent = "#5B8CFF", children, id }: { k: string; title: string; sub?: string; color: string; accent?: string; children?: React.ReactNode; id: string }) => (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 p-6 md:p-10" style={{ background: `radial-gradient(90% 120% at 100% 0%, ${color}38 0%, transparent 55%), radial-gradient(70% 110% at 0% 100%, ${accent}2e 0%, transparent 60%), #08090c` }}>
        <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
                <p className={label}>{k}</p>
                <p role="heading" aria-level={1} className="mt-3 font-logo text-[32px] font-extralight leading-[1.05] text-white md:text-[46px]">{title}</p>
                {sub && <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-white/60">{sub}</p>}
            </div>
            {children}
        </div>
    </div>
);

// A section title, in the Home's editorial style.
export const Section = ({ k, title, sub, right }: { k: string; title: string; sub?: string; right?: React.ReactNode }) => (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
            <p className={label}>{k}</p>
            <p role="heading" aria-level={2} className="mt-2 font-logo text-[24px] font-extralight text-white md:text-[30px]">{title}</p>
            {sub && <p className="mt-1.5 max-w-2xl text-[13px] text-white/50">{sub}</p>}
        </div>
        {right}
    </div>
);

// A layered card with a soft light in its colour.
export const Panel = ({ color, className = "", children }: { color?: string; className?: string; children: React.ReactNode }) => (
    <div className={`relative overflow-hidden rounded-xl border border-white/10 bg-[#0a0b0e] p-5 md:p-6 ${className}`}>
        {color && <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(110% 90% at 100% 0%, ${color}1c, transparent 60%)` }} />}
        <div className="relative">{children}</div>
    </div>
);

export const Motion = () => <style>{`.ac-ring{transition:stroke-dashoffset 1.1s cubic-bezier(.2,.8,.2,1)}.ac-grow{transition:width 1.1s cubic-bezier(.2,.8,.2,1),height 1.1s cubic-bezier(.2,.8,.2,1)}.ac-rise{animation:ac-rise .5s ease-out both}@keyframes ac-rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion: reduce){.ac-ring,.ac-grow{transition:none}.ac-rise{animation:none}}`}</style>;

// A width or height that grows from zero once shown.
export function useGrow(v: number) {
    const [g, setG] = useState(0);
    useEffect(() => { const t = setTimeout(() => setG(v), 80); return () => clearTimeout(t); }, [v]);
    return g;
}
