"use client";

import { useEffect } from "react";

// Study time and a dated log of finished activities, kept in this browser until the
// account database is connected. Time counts only while the page is visible AND the
// learner moved, clicked, typed or scrolled in the last two minutes: a tab left open is not study.

const KEY = "alture-education:activity:v1";
const TICK = 15; // seconds
const IDLE = 120; // seconds without any input = paused

export type Activity = {
    // Local date "2026-11-14" -> seconds of active study.
    days: Record<string, number>;
    // Finished activities, dated: id, attempts (1 = right the first time), when.
    log: { id: string; tries: number; at: number }[];
    since: number | null;
};
const EMPTY: Activity = { days: {}, log: [], since: null };

export const dayKey = (t: number) => {
    const d = new Date(t);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const readActivity = (): Activity => {
    try {
        return { ...EMPTY, ...JSON.parse(window.localStorage.getItem(KEY) ?? "{}") };
    } catch {
        return EMPTY;
    }
};
const write = (a: Activity) => {
    try { window.localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* this visit only */ }
};

// Called whenever an exercise or step is finished, in the Introduction or a module.
export const logDone = (id: string, tries: number) => {
    const a = readActivity();
    if (a.log.some((x) => x.id === id)) return;
    write({ ...a, since: a.since ?? Date.now(), log: [...a.log, { id, tries, at: Date.now() }].slice(-2000) });
};

// Mounted once on every learning page.
export function useStudyClock() {
    useEffect(() => {
        let last = Date.now();
        const touch = () => { last = Date.now(); };
        const events = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart"] as const;
        events.forEach((e) => window.addEventListener(e, touch, { passive: true }));
        const timer = window.setInterval(() => {
            if (document.visibilityState !== "visible" || Date.now() - last > IDLE * 1000) return;
            const a = readActivity();
            const k = dayKey(Date.now());
            write({ ...a, since: a.since ?? Date.now(), days: { ...a.days, [k]: (a.days[k] ?? 0) + TICK } });
        }, TICK * 1000);
        return () => {
            window.clearInterval(timer);
            events.forEach((e) => window.removeEventListener(e, touch));
        };
    }, []);
}

export const hm = (seconds: number) => {
    const m = Math.round(seconds / 60);
    return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
};
