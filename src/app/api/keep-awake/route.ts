// Called once a day by a Vercel cron so the free Supabase project never
// pauses for lack of activity. It returns only ok, never any data.
// When CRON_SECRET is set in Vercel, only the Vercel cron can call it.

import { NextResponse } from "next/server";
import { admin } from "@/integrations/affiliates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
    const secret = process.env.CRON_SECRET;
    if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ ok: false }, { status: 401 });
    const db = admin();
    if (!db) return NextResponse.json({ ok: false, reason: "config" }, { status: 503 });
    // A real read, not a HEAD request: a HEAD on a missing table comes back without an error.
    const { error } = await db.from("launch_list").select("email").limit(1);
    if (error) console.error("keep-awake failed", error.code, error.message);
    return NextResponse.json({ ok: !error, ...(error ? { reason: "db" } : {}) }, { status: error ? 503 : 200 });
}
