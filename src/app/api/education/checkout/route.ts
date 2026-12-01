import { NextRequest, NextResponse } from "next/server";
import { SALES_OPEN } from "@/utils/launch";
import { cookies } from "next/headers";
import { admin, affiliateByCode, attribute, cleanCode, REF_COOKIE } from "@/integrations/affiliates";
import { findCustomer, signedInUser, stripe } from "@/integrations/billing";
import { EDUCATION_PRICE, EDUCATION_PRODUCT, hasEducation } from "@/integrations/education";

const NO_STORE = { "Cache-Control": "no-store" };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers: NO_STORE });

// The programme, paid once on Stripe's own page. The buyer must first confirm on our
// page that access starts at once and that they waive the 14-day withdrawal right for it
// (required for buyers in France and the EU); that confirmation is stored on the payment.
export async function POST(req: NextRequest) {
    const origin = req.headers.get("origin");
    if (origin && origin !== req.nextUrl.origin) return fail("Refused.", 403);
    // Purchases stay closed until launch day, even if someone calls this route directly.
    if (!SALES_OPEN) return fail("Payments are not open yet.", 503);
    const api = stripe();
    if (!api) return fail("Payments are not open yet.", 503);
    const user = await signedInUser();
    if (!user?.email) return fail("Sign in first.", 401);
    const body = (await req.json().catch(() => ({}))) as { waiver?: boolean };
    if (body.waiver !== true) return fail("Please confirm the box above the button.", 400);
    try {
        if (await hasEducation(api, user.id, user.email)) return fail("You already have the programme.", 409);
        const customer = (await findCustomer(api, user.id, user.email)) ?? (await api.customers.create({ email: user.email, metadata: { user_id: user.id } }));
        let promotion: string | null = null;
        const db = admin();
        const code = cleanCode((await cookies()).get(REF_COOKIE)?.value);
        if (db && code) {
            const partner = await affiliateByCode(db, code);
            if (partner) {
                const kept = await attribute(db, customer.id, partner.id, "link", user.id);
                if (kept === partner.id && partner.customer_discount && partner.stripe_promotion_code) promotion = partner.stripe_promotion_code;
            }
        }
        const at = new Date().toISOString();
        const session = await api.checkout.sessions.create({
            mode: "payment",
            customer: customer.id,
            line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: EDUCATION_PRICE, product_data: { name: "Alture Education · Full programme", description: "Seven modules, two trade sessions a month, the private community and in-person events." } } }],
            ...(promotion ? { discounts: [{ promotion_code: promotion }] } : { allow_promotion_codes: true }),
            metadata: { product: EDUCATION_PRODUCT, user_id: user.id, waiver_accepted: "yes", waiver_at: at },
            payment_intent_data: { metadata: { product: EDUCATION_PRODUCT, user_id: user.id, waiver_accepted: "yes", waiver_at: at } },
            success_url: `${req.nextUrl.origin}/education/dashboard?paid=1`,
            cancel_url: `${req.nextUrl.origin}/education/programme#buy`,
        });
        return NextResponse.json({ url: session.url }, { headers: NO_STORE });
    } catch {
        return fail("The payment page could not be opened. Try again.", 502);
    }
}
