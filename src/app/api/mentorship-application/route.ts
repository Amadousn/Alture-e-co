// Alture Private Mentorship applications. Server only: validates, then writes to
// a Supabase table that only the service role can read (RLS on, no policies).
// Nothing is echoed back and nothing is logged with personal data.

import { NextResponse } from "next/server";
import { admin } from "@/integrations/affiliates";

export const runtime = "nodejs";

const ONE_OF = {
    contact_method: ["email", "whatsapp"],
    market: ["crypto", "stocks", "futures", "other"],
    experience: ["beginner", "intermediate", "advanced"],
    has_strategy: ["yes", "partly", "no"],
} as const;

const TEXT: Record<string, [number, number]> = {
    full_name: [2, 120],
    email: [5, 200],
    country: [2, 80],
    trading_since: [1, 80],
    difficulties: [10, 2000],
    motivation: [10, 2000],
    goals: [10, 2000],
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// A light limit per address, per server instance: 3 applications an hour.
const seen = new Map<string, number[]>();
const limited = (ip: string) => {
    const now = Date.now();
    const list = (seen.get(ip) ?? []).filter((t) => now - t < 3600_000);
    list.push(now);
    seen.set(ip, list);
    if (seen.size > 5000) for (const [k, v] of seen) if (!v.some((t) => now - t < 3600_000)) seen.delete(k);
    return list.length > 3;
};

export async function POST(req: Request) {
    // Only this site's own form may post here.
    const origin = req.headers.get("origin");
    if (origin && origin !== new URL(req.url).origin) return NextResponse.json({ error: "refused" }, { status: 403 });
    let body: Record<string, unknown>;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "invalid" }, { status: 400 });
    }

    // Honeypot: a hidden field people never fill. Bots get a quiet success.
    if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: true });

    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
    if (limited(ip)) return NextResponse.json({ error: "rate" }, { status: 429 });

    const row: Record<string, string | null> = {};
    for (const [k, [min, max]] of Object.entries(TEXT)) {
        const v = typeof body[k] === "string" ? (body[k] as string).trim() : "";
        if (v.length < min || v.length > max) return NextResponse.json({ error: "invalid", field: k }, { status: 400 });
        row[k] = v;
    }
    row.email = row.email!.toLowerCase();
    if (!EMAIL.test(row.email)) return NextResponse.json({ error: "invalid", field: "email" }, { status: 400 });
    for (const [k, allowed] of Object.entries(ONE_OF)) {
        const v = body[k];
        if (typeof v !== "string" || !(allowed as readonly string[]).includes(v)) return NextResponse.json({ error: "invalid", field: k }, { status: 400 });
        row[k] = v;
    }
    const whatsapp = typeof body.whatsapp === "string" ? body.whatsapp.trim().slice(0, 40) : "";
    if (row.contact_method === "whatsapp" && !/^\+?[0-9 ()-]{7,40}$/.test(whatsapp)) return NextResponse.json({ error: "invalid", field: "whatsapp" }, { status: 400 });
    row.whatsapp = whatsapp || null;
    const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 2000) : "";
    row.notes = notes || null;
    // Routing: the market decides who reviews the application. "Other" goes to the team.
    row.mentor = row.market === "crypto" ? "celine" : row.market === "other" ? "team" : "astra";

    const db = admin();
    if (!db) return NextResponse.json({ error: "unavailable" }, { status: 503 });
    const { error } = await db.from("mentorship_applications").insert(row);
    if (error) {
        console.error("mentorship application insert failed", error.code);
        return NextResponse.json({ error: "unavailable" }, { status: 503 });
    }
    await notify(row).catch(() => console.error("mentorship notification failed"));
    return NextResponse.json({ ok: true });
}

// Email to the mentor the market routes to. Configured by environment only:
//   MENTOR_EMAIL_CELINE, MENTOR_EMAIL_ASTRA, MENTOR_EMAIL_TEAM (recipients)
//   RESEND_API_KEY and MENTOR_EMAIL_FROM (a verified sender on Resend)
// If any of these is missing, nothing is sent; the application is still stored.
async function notify(row: Record<string, string | null>) {
    const to = { celine: process.env.MENTOR_EMAIL_CELINE, astra: process.env.MENTOR_EMAIL_ASTRA, team: process.env.MENTOR_EMAIL_TEAM }[row.mentor as "celine" | "astra" | "team"];
    const key = process.env.RESEND_API_KEY;
    const from = process.env.MENTOR_EMAIL_FROM;
    if (!to || !key || !from) return;
    const lines = ["full_name", "email", "country", "contact_method", "whatsapp", "market", "experience", "trading_since", "has_strategy", "difficulties", "motivation", "goals", "notes"]
        .filter((k) => row[k])
        .map((k) => `${k.replace(/_/g, " ")}: ${row[k]}`);
    const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [to], reply_to: row.email, subject: `Private Mentorship application · ${row.market}`, text: lines.join("\n\n") }),
    });
    if (!res.ok) throw new Error(String(res.status));
}
