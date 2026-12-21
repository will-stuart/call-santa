import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestUrl } from "@tanstack/react-start/server";
import Stripe from "stripe";
import { getCallerFromAuthHeader } from "@/lib/server-user";

// Starts a Season Pass checkout for the signed-in user and returns the Stripe URL.
export const createCheckout = createServerFn({ method: "POST" }).handler(async () => {
  try {
    const { user } = await getCallerFromAuthHeader(getRequestHeader("Authorization"));

    const stripeSecretKey = process.env["STRIPE_SECRET_KEY"];
    if (!stripeSecretKey) throw new Error("STRIPE_SECRET_KEY is not set");
    const stripePriceId = process.env["STRIPE_PRICE_ID"];
    if (!stripePriceId) throw new Error("STRIPE_PRICE_ID is not set");

    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: "2025-08-27.basil",
      httpClient: Stripe.createFetchHttpClient(),
    });

    const customers = await stripe.customers.list({ email: user.email!, limit: 1 });
    const customerId = customers.data[0]?.id;
    const origin = getRequestHeader("origin") ?? getRequestUrl().origin;

    const session = await stripe.checkout.sessions.create({
      ...(customerId ? { customer: customerId } : { customer_email: user.email! }),
      line_items: [{ price: stripePriceId, quantity: 1 }],
      mode: "subscription",
      success_url: `${origin}/`,
      cancel_url: `${origin}/`,
    });

    return { url: session.url };
  } catch (error) {
    console.error("[CREATE-CHECKOUT] ERROR", error instanceof Error ? error.message : String(error));
    throw error;
  }
});
