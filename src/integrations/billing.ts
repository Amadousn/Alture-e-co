// The customer's plan, read from Stripe itself, so it is never a guess kept
// elsewhere. A customer's Stripe record carries their account id.

import Stripe from "stripe";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { validSession } from "@/utils/session-token";

export type PlanId = "free" | "journal" | "terminal" | "alturelock";
export type Interval = "monthly" | "yearly";

// Stripe's lookup keys, created once by scripts/stripe-setup.mjs.
export const priceKey = (plan: string, interval: Interval) => `alture_${plan}_${interval}`;
export const PAID = ["journal", "terminal", "alturelock"] as const;

export const stripe = () => {
    const key = process.env.STRIPE_SECRET_KEY;
    return key ? new Stripe(key) : null;
};

export async function signedInUser() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return null;
    const jar = await cookies();
    const client = createServerClient(url, key, {
        cookies: {
            getAll: () => jar.getAll(),
            setAll: (list) => {
                try {
                    list.forEach(({ name, value, options }) => jar.set(name, value, options));
                } catch {}
            },
        },
    });
    const { data } = await client.auth.getUser();
    return data.user;
}

export async function findCustomer(api: Stripe, userId: string, email: string) {
    const { data } = await api.customers.list({ email, limit: 20 });
    return data.find((customer) => customer.metadata.user_id === userId) ?? null;
}

// The plan a customer's live subscriptions give. Past-due keeps access while Stripe retries the card.
export async function planOf(api: Stripe, userId: string, email: string): Promise<PlanId> {
    const customer = await findCustomer(api, userId, email);
    if (!customer) return "free";
    const { data } = await api.subscriptions.list({ customer: customer.id, status: "all", limit: 20, expand: ["data.items.data.price"] });
    const keys = data.filter((sub) => ["active", "trialing", "past_due"].includes(sub.status)).flatMap((sub) => sub.items.data.map((item) => item.price.lookup_key ?? ""));
    if (keys.some((key) => /_alturelock_/.test(key))) return "alturelock";
    if (keys.some((key) => key.includes("_terminal_"))) return "terminal";
    if (keys.some((key) => key.includes("_journal_"))) return "journal";
    return "free";
}

// How many exchange accounts a plan may connect.
export const connectionLimit = (plan: PlanId) => (plan === "alturelock" ? Infinity : plan === "free" ? 0 : 1);

export const opensTerminal = (plan: PlanId) => plan === "terminal" || plan === "alturelock";

// The owner's private login (not a customer account).
async function ownerSession() {
    const jar = await cookies();
    return validSession(process.env.ALTURELOCK_SESSION_SECRET, jar.get("alturelock_session")?.value);
}

// Whether this visitor may open the Terminal. The owner always may. A customer account
// (for example a free Journal account) needs a paid Terminal or AltureLock plan: with payments
// not set up, nobody but the owner gets in. A moment when Stripe cannot be reached does not
// lock out someone who has paid.
export async function terminalAllowed() {
    if (await ownerSession()) return true;
    const user = await signedInUser();
    const api = stripe();
    if (!user?.email || !api) return false;
    try {
        return opensTerminal(await planOf(api, user.id, user.email)) || (await educationTerminal(api, user.id, user.email));
    } catch {
        return true;
    }
}

// Alture Education includes three months of AltureLock, counted from the paid purchase.
// A refunded purchase does not count.
const THREE_MONTHS = 92 * 24 * 60 * 60 * 1000;
export async function educationTerminal(api: Stripe, userId: string, email: string) {
    const customer = await findCustomer(api, userId, email);
    if (!customer) return false;
    const { data } = await api.checkout.sessions.list({ customer: customer.id, limit: 100, expand: ["data.payment_intent.latest_charge"] });
    return data.some((s) => {
        if (s.mode !== "payment" || s.payment_status !== "paid" || s.metadata?.product !== "alture_education") return false;
        const charge = (s.payment_intent as Stripe.PaymentIntent | null)?.latest_charge as Stripe.Charge | null | undefined;
        if (charge && typeof charge === "object" && charge.refunded) return false;
        return Date.now() - s.created * 1000 < THREE_MONTHS;
    });
}

// Backtesting comes with the Journal and AltureLock plans. Payments off and the owner's login stay open.
export async function backtestAllowed() {
    const api = stripe();
    if (!api) return true;
    const user = await signedInUser();
    if (!user?.email) return true;
    try {
        const plan = await planOf(api, user.id, user.email);
        return plan === "journal" || plan === "alturelock";
    } catch {
        return true;
    }
}
