"use client";

import { hasAccounts, supabase } from "@/utils/supabase/client";

// Saves a signed-in student's Education data to their account (table education_state).
// localStorage stays the working copy, so every lesson, lab and simulator works exactly
// as before, offline included. Unlike a plain "last write wins", the browser and the
// account are MERGED: a step finished on either side stays finished, the best attempt
// is kept, study time keeps the larger count, journals are joined. Nothing is lost when
// a student who studied signed out (or on another device) signs in.

export const EDU_KEYS = {
    intro: "alture-learning:v1",
    modules: "alture-education:modules:v1",
    activity: "alture-education:activity:v1",
    practice: "alture-learning:practice:v5",
    notes: "alture-education:notes:v1",
} as const;
const KEYS = Object.values(EDU_KEYS);

// The event every Education screen listens to, to re-read the browser copy after a merge.
export const SYNCED = "alture-education:synced";
// Events the existing hooks already listen to.
const HOOK_EVENTS: Record<string, string> = { [EDU_KEYS.intro]: "alture-learning:change", [EDU_KEYS.practice]: "alture-learning:practice" };

const OWNER = "alture-education:account";

type Json = Record<string, unknown>;
const obj = (v: unknown): Json => (v && typeof v === "object" && !Array.isArray(v) ? (v as Json) : {});
const num = (v: unknown) => (typeof v === "number" && isFinite(v) ? v : null);

// Attempts: 1 = right first time. The best (lowest) wins; an old `true` counts as done.
const best = (a: unknown, b: unknown) => {
    if (a === undefined) return b;
    if (b === undefined) return a;
    const x = a === true ? null : num(a), y = b === true ? null : num(b);
    if (x === null) return y ?? a;
    if (y === null) return x;
    return Math.min(x, y);
};
const joinDone = (a: unknown, b: unknown) => {
    const A = obj(a), B = obj(b), out: Json = {};
    for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) out[k] = best(A[k], B[k]);
    return out;
};
const minT = (a: unknown, b: unknown) => { const x = num(a), y = num(b); return x === null ? y : y === null ? x : Math.min(x, y); };
const maxT = (a: unknown, b: unknown) => { const x = num(a), y = num(b); return x === null ? y : y === null ? x : Math.max(x, y); };
const byId = (a: unknown, b: unknown, id: (x: Json) => string) => {
    const seen = new Map<string, Json>();
    for (const x of [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])]) { const o = obj(x); const k = id(o); if (!seen.has(k)) seen.set(k, o); }
    return [...seen.values()];
};

const MERGE: Record<string, (local: unknown, remote: unknown) => unknown> = {
    [EDU_KEYS.intro]: (l, r) => {
        const L = obj(l), R = obj(r);
        const latest = (num(L.lastAt) ?? 0) >= (num(R.lastAt) ?? 0) ? L : R;
        return { ...R, ...L, done: joinDone(L.done, R.done), lesson: latest.lesson ?? 0, step: latest.step ?? 0, firstAt: minT(L.firstAt, R.firstAt), lastAt: maxT(L.lastAt, R.lastAt) };
    },
    [EDU_KEYS.modules]: (l, r) => joinDone(l, r),
    [EDU_KEYS.activity]: (l, r) => {
        const L = obj(l), R = obj(r), days: Json = {};
        const dl = obj(L.days), dr = obj(R.days);
        for (const k of new Set([...Object.keys(dl), ...Object.keys(dr)])) days[k] = maxT(dl[k], dr[k]);
        const log = byId(L.log, R.log, (x) => `${x.id}@${x.at}`).sort((a, b) => (num(a.at) ?? 0) - (num(b.at) ?? 0));
        return { days, log, since: minT(L.since, R.since) };
    },
    [EDU_KEYS.practice]: (l, r) => {
        const L = obj(l), R = obj(r);
        const journal = byId(L.journal, R.journal, (x) => String(x.id)).sort((a, b) => (num(b.at) ?? 0) - (num(a.at) ?? 0));
        const ll = obj(L.last), rl = obj(R.last);
        const last = (num(ll.at) ?? -1) >= (num(rl.at) ?? -1) ? (L.last ?? R.last ?? null) : R.last;
        // Balances cannot be added without counting trades twice: keep the account that has seen more trades.
        const account = (num(obj(L.account).trades) ?? 0) >= (num(obj(R.account).trades) ?? 0) ? (L.account ?? R.account) : R.account;
        return { ...R, ...L, journal, last, account };
    },
    [EDU_KEYS.notes]: (l, r) => {
        const L = obj(l), R = obj(r), out: Json = {};
        for (const k of new Set([...Object.keys(L), ...Object.keys(R)])) out[k] = (num(obj(L[k]).at) ?? -1) >= (num(obj(R[k]).at) ?? -1) ? (L[k] ?? R[k]) : R[k];
        return out;
    },
};

const read = (key: string): unknown => {
    try { const raw = localStorage.getItem(key); return raw === null ? undefined : JSON.parse(raw); } catch { return undefined; }
};

let userId: string | null = null;
let started: Promise<void> | null = null;
const sent = new Map<string, string>(); // what the account last received, per key

export type SyncState = "off" | "syncing" | "saved" | "offline";
let state: SyncState = "off";
const STATE_EVENT = "alture-education:sync-state";
const setState = (s: SyncState) => { state = s; window.dispatchEvent(new Event(STATE_EVENT)); };
export const syncState = () => state;
export const SYNC_STATE_EVENT = STATE_EVENT;

const push = async (key: string) => {
    if (!userId) return;
    const raw = localStorage.getItem(key);
    if (raw === null || sent.get(key) === raw) return;
    const { error } = await supabase().from("education_state").upsert({ user_id: userId, key, value: JSON.parse(raw), updated_at: new Date().toISOString() });
    if (error) { setState("offline"); return; }
    sent.set(key, raw);
    setState("saved");
};
const pushAll = () => Promise.all(KEYS.map(push));

// Starts once per page. Signed out, or accounts not configured: does nothing, the browser copy works as before.
export const startEducationSync = () =>
    (started ??= (async () => {
        if (!hasAccounts) return;
        const { data } = await supabase().auth.getUser();
        const id = data.user?.id;
        if (!id) return;
        setState("syncing");
        // Another account studied in this browser: their data is theirs, not merged into this one.
        const previous = localStorage.getItem(OWNER);
        if (previous && previous !== id) KEYS.forEach((k) => localStorage.removeItem(k));
        const { data: rows, error } = await supabase().from("education_state").select("key, value");
        if (error || !rows) { setState("offline"); started = null; return; } // Nothing is written over the account.
        const remote = new Map(rows.map((r) => [r.key as string, r.value as unknown]));
        for (const key of KEYS) {
            const local = read(key), server = remote.get(key);
            if (local === undefined && server === undefined) continue;
            const merged = local === undefined ? server : server === undefined ? local : MERGE[key](local, server);
            const raw = JSON.stringify(merged);
            if (server !== undefined && JSON.stringify(server) === raw) sent.set(key, raw);
            if (localStorage.getItem(key) !== raw) {
                localStorage.setItem(key, raw);
                if (HOOK_EVENTS[key]) window.dispatchEvent(new Event(HOOK_EVENTS[key]));
            }
        }
        localStorage.setItem(OWNER, id);
        userId = id;
        window.dispatchEvent(new Event(SYNCED));
        await pushAll();
        if (state === "syncing") setState("saved");
        // Existing screens save to the browser without telling anyone: check for changes regularly and when the page is left.
        setInterval(() => void pushAll(), 5000);
        document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") void pushAll(); });
        window.addEventListener("pagehide", () => void pushAll());
    })());
