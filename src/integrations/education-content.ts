// The full paid lessons, read on the server from a private Supabase table
// (education_content, filled from the owner's computer by /api/education/upload).
// The public code only holds the free part, so a member's module comes from here.

import { admin } from "./affiliates";
import type { Module } from "@/app/components/altur/education/modules/content";

export async function paidModule(n: number): Promise<Module | null> {
    const db = admin();
    if (!db) return null;
    const { data, error } = await db.from("education_content").select("body").eq("module", n).maybeSingle();
    if (error || !data?.body) return null;
    const mod = data.body as Module;
    return Array.isArray(mod.lessons) && mod.lessons.length ? mod : null;
}
