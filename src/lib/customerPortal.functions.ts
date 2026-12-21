import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestUrl } from "@tanstack/react-start/server";
import Stripe from "stripe";
import { getCallerFromAuthHeader } from "@/lib/server-user";

// Opens the Stripe billing portal for the signed-in user and returns its URL.
export const customerPortal = createServerFn({ method: "POST" }).handler(async () => {
  try {
    const stripeKey = process.env["STRIPE_SECRET_KEY"];
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const { user } = await getCallerFromAuthHeader(getRequestHeader("Authorization"));

    const stripe = new Stripe(stripeKey, {
      apiVersion: "2025-08-27.basil",
      httpClient: Stripe.createFetchHttpClient(),
    });
    const customers = await stripe.customers.list({ email: user.email!, limit: 1 });
    const customerId = customers.data[0]?.id;
    if (!customerId) throw new Error("No Stripe customer found for this user");

    const origin = getRequestHeader("origin") ?? getRequestUrl().origin;
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${origin}/settings`,
    });

    return { url: portalSession.url };
  } catch (error) {
    console.error("[CUSTOMER-PORTAL] ERROR", error instanceof Error ? error.message : String(error));
    throw error;
  }
});
