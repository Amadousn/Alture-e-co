// Owner only, on her own computer: copies the full course (the local, never-published
// content.ts) into the private education_content table. It exists only on the local dev
// server; on the live site it answers 404, and the live code has no paid lessons to send.

import { NextResponse } from "next/server";
import { PROGRAMME } from "@/app/components/altur/education/modules/content";
import { admin } from "@/integrations/affiliates";

export async function POST(req: Request) {
    const host = new URL(req.url).hostname;
    if (process.env.NODE_ENV !== "development" || !["localhost", "127.0.0.1"].includes(host)) return new NextResponse(null, { status: 404 });
    const db = admin();
    if (!db) return NextResponse.json({ error: "Supabase is not configured on this computer." }, { status: 503 });
    const done: string[] = [];
    for (const mod of PROGRAMME) {
        const steps = mod.lessons.reduce((a, l) => a + l.steps.length, 0);
        const full = !mod.locked?.length && mod.lessons.every((l) => l.steps.length > 0);
        if (!full) return NextResponse.json({ error: `Module ${mod.n} is not complete on this computer. Nothing more was sent.`, done }, { status: 409 });
        const { error } = await db.from("education_content").upsert({ module: mod.n, body: mod, updated_at: new Date().toISOString() });
        if (error) return NextResponse.json({ error: `Module ${mod.n}: ${error.message}`, done }, { status: 503 });
        done.push(`Module ${mod.n}: ${mod.lessons.length} lessons, ${steps} steps`);
    }
    return NextResponse.json({ ok: true, done });
}
