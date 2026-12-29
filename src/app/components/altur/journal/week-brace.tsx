"use client";

import { useEffect, useState } from "react";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* A brace drawn by hand: it gathers the days of a week and points at their total. */
export function WeekBrace({ className = "", play }: { className?: string; play: boolean }) {
    return (
        <svg viewBox="0 0 24 86" className={className} aria-hidden="true" fill="none">
            <path
                key={play ? "on" : "off"}
                className={play ? "j-brace" : undefined}
                pathLength={1}
                d="M2 3 C18 1.5 14 17 12.8 28 C12 37 15 41.5 23 43 C14.5 45.5 12.6 52 13.8 61 C15.6 75 16.2 86 1.5 83.5"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/* The total counts up while the brace is drawn, and always ends on the exact figure. */
export function WeekTotal({ value, play, format }: { value: number; play: boolean; format: (n: number) => string }) {
    const [part, setPart] = useState(1);
    useEffect(() => {
        if (!play || still()) return;
        let frame = 0;
        const start = performance.now();
        const step = (now: number) => {
            const p = Math.min(1, Math.max(0, (now - start) / 620));
            setPart(1 - (1 - p) ** 3);
            if (p < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => {
            cancelAnimationFrame(frame);
            setPart(1);
        };
    }, [play, value]);
    return <>{format(value * part)}</>;
}
