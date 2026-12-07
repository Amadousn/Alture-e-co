// Alture Education: the one-time purchase of the programme, and who has it.
// Access is read from Stripe itself: a paid Checkout session for the programme
// on the customer tied to the signed-in account.

import type Stripe from "stripe";
import { findCustomer } from "./billing";

export const EDUCATION_PRODUCT = "alture_education";
// The price in cents. Prices are decided by the owner; change it only on her word.
export const EDUCATION_PRICE = 124900;
// Modules open without buying: the Introduction and Module 1 are free, so the quality can be judged before paying.
export const FREE_MODULES: number[] = [1];

export async function hasEducation(api: Stripe, userId: string, email: string) {
    const customer = await findCustomer(api, userId, email);
    if (!customer) return false;
    const { data } = await api.checkout.sessions.list({ customer: customer.id, limit: 100, expand: ["data.payment_intent.latest_charge"] });
    // A refunded purchase no longer opens the course.
    return data.some((s) => {
        if (s.mode !== "payment" || s.payment_status !== "paid" || s.metadata?.product !== EDUCATION_PRODUCT) return false;
        const charge = (s.payment_intent as Stripe.PaymentIntent | null)?.latest_charge;
        return !(charge && typeof charge === "object" && charge.refunded);
    });
}
