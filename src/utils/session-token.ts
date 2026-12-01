// The owner's AltureLock session cookie. The token carries its own end date and is signed
// with the session secret, so a copied cookie stops working after SESSION_DAYS, and
// changing the secret signs everyone out at once. Works on the edge and on Node.

export const SESSION_DAYS = 7;
const PAYLOAD = "alturelock-session";

async function sign(secret: string, text: string): Promise<string> {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const sig = await crypto.subtle.sign("HMAC", key, enc.encode(text));
    return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function issueSession(secret: string): Promise<string> {
    const exp = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
    return `${exp}.${await sign(secret, `${PAYLOAD}.${exp}`)}`;
}

export async function validSession(secret: string | undefined, token: string | undefined): Promise<boolean> {
    if (!secret || !token) return false;
    const dot = token.indexOf(".");
    if (dot < 1) return false;
    const exp = Number(token.slice(0, dot));
    if (!Number.isFinite(exp) || exp < Date.now()) return false;
    const expected = await sign(secret, `${PAYLOAD}.${exp}`);
    const got = token.slice(dot + 1);
    if (got.length !== expected.length) return false;
    let diff = 0;
    for (let i = 0; i < expected.length; i++) diff |= got.charCodeAt(i) ^ expected.charCodeAt(i);
    return diff === 0;
}
