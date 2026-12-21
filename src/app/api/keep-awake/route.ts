// Called once a day by a Vercel cron so the free Supabase project never
// pauses for lack of activity. It reads nothing back and returns only ok.

import { NextResponse } from "next/server";
import { admin } from "@/integrations/affiliates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
    const db = admin();
    if (!db) return NextResponse.json({ ok: false }, { status: 503 });
    const { error } = await db.from("launch_list").select("email", { head: true }).limit(1);
    return NextResponse.json({ ok: !error }, { status: error ? 503 : 200 });
}
