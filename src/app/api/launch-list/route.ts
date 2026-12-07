// "Tell me when it opens": stores one email address, server side only.
// The answer is the same whether or not the address was already there.

import { NextResponse } from "next/server";
import { admin } from "@/integrations/affiliates";

export const runtime = "nodejs";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// A light limit per address, per server instance: 5 an hour.
const seen = new Map<string, number[]>();
const limited = (ip: string) => {
    const now = Date.now();
    const list = (seen.get(ip) ?? []).filter((t) => now - t < 3600_000);
    list.push(now);
    seen.set(ip, list);
    if (seen.size > 5000) for (const [k, v] of seen) if (!v.some((t) => now - t < 3600_000)) seen.delete(k);
    return list.length > 5;
};

export async function POST(req: Request) {
    const origin = req.headers.get("origin");
    if (origin && origin !== new URL(req.url).origin) return NextResponse.json({ error: "refused" }, { status: 403 });
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return NextResponse.json({ error: "invalid" }, { status: 400 });
    // A hidden field people never fill. Bots get a quiet success.
    if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: true });

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (email.length > 200 || !EMAIL.test(email)) return NextResponse.json({ error: "invalid" }, { status: 400 });
    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
    if (limited(ip)) return NextResponse.json({ error: "rate" }, { status: 429 });

    const db = admin();
    if (!db) return NextResponse.json({ error: "unavailable" }, { status: 503 });
    // Where the address was left: the start of the free part, or the end-of-course "Tell me" form.
    const source = body.source === "education-start" ? "education-start" : "education-free-end";
    const { error } = await db.from("launch_list").upsert({ email, source }, { onConflict: "email", ignoreDuplicates: true });
    if (error) {
        console.error("launch list insert failed", error.code);
        return NextResponse.json({ error: "unavailable" }, { status: 503 });
    }
    return NextResponse.json({ ok: true });
}
