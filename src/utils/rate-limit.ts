import type { NextRequest } from "next/server";

// A simple limit per address. It lives in the server's memory, so each server instance
// counts on its own: it slows down guessing and abuse, it is not a shared counter.
const buckets = new Map<string, number[]>();

export function clientIp(req: NextRequest | Request): string {
    const h = req.headers;
    return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim();
}

// True when this key has already used `max` tries in the last `windowMs`.
export function overLimit(key: string, max: number, windowMs: number): boolean {
    const now = Date.now();
    const recent = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
        buckets.set(key, recent);
        return true;
    }
    recent.push(now);
    buckets.set(key, recent);
    if (buckets.size > 5000) for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
    return false;
}

// Compares two strings in a time that does not depend on where they differ.
export function sameText(a: string | undefined, b: string): boolean {
    if (typeof a !== "string") return false;
    let diff = a.length ^ b.length;
    for (let i = 0; i < b.length; i++) diff |= (a.charCodeAt(i % (a.length || 1)) || 0) ^ b.charCodeAt(i);
    return diff === 0;
}
