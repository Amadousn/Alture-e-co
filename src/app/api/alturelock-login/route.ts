import { NextRequest, NextResponse } from "next/server";
import { issueSession, validSession } from "@/utils/session-token";
import { clientIp, overLimit, sameText } from "@/utils/rate-limit";
import { LOGIN_OPEN } from "@/utils/launch";

export async function POST(req: NextRequest) {
    // Access has not begun: no credentials are checked and no session is issued.
    if (!LOGIN_OPEN) {
        return NextResponse.json({ error: "Access is not open yet.", closed: true }, { status: 403 });
    }

    // 5 tries per 15 minutes per address, to slow down password guessing.
    if (overLimit(`login:alturelock:${clientIp(req)}`, 5, 15 * 60 * 1000)) {
        return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
    }

    let body: { username?: string; password?: string };
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const validUsername = process.env.ALTURELOCK_USERNAME;
    const validPassword = process.env.ALTURELOCK_PASSWORD;
    const secret = process.env.ALTURELOCK_SESSION_SECRET;

    if (!validUsername || !validPassword || !secret) {
        return NextResponse.json({ error: "Sign in is not configured yet." }, { status: 500 });
    }

    if (!sameText(body.username, validUsername) || !sameText(body.password, validPassword)) {
        return NextResponse.json({ error: "Incorrect username or password." }, { status: 401 });
    }

    const token = await issueSession(secret);
    const res = NextResponse.json({ ok: true });
    res.cookies.set("alturelock_session", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
    });
    return res;
}

// Whether this browser holds a valid session. Never reveals anything else.
export async function GET(req: NextRequest) {
    const secret = process.env.ALTURELOCK_SESSION_SECRET;
    const cookie = req.cookies.get("alturelock_session")?.value;
    const signedIn = LOGIN_OPEN && await validSession(secret, cookie);
    return NextResponse.json({ signedIn }, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE() {
    const res = NextResponse.json({ signedIn: false }, { headers: { "Cache-Control": "no-store" } });
    res.cookies.set("alturelock_session", "", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 });
    return res;
}
