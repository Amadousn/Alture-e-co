import { NextResponse } from "next/server";
import { signedInUser, stripe } from "@/integrations/billing";
import { hasEducation } from "@/integrations/education";

// Whether the signed-in visitor has the programme. Nothing else is returned.
export async function GET() {
    const headers = { "Cache-Control": "no-store" };
    const user = await signedInUser();
    if (!user?.email) return NextResponse.json({ signedIn: false, member: false }, { headers });
    const api = stripe();
    if (!api) return NextResponse.json({ signedIn: true, member: false }, { headers });
    try {
        return NextResponse.json({ signedIn: true, member: await hasEducation(api, user.id, user.email) }, { headers });
    } catch {
        return NextResponse.json({ signedIn: true, member: false }, { headers });
    }
}
