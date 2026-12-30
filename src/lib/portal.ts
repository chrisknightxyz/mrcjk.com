import { stripe } from "@/lib/stripe";

// Customers log in on Stripe's own page: they enter the email they paid with and Stripe sends them a
// link to their invoices, cards and monthly services. Switched on once in Stripe, under Settings >
// Billing > Customer portal; the address is read from there, so there's nothing to copy.
let known: { url: string | null; until: number } | undefined;

export async function loginUrl(): Promise<string | null> {
  if (known && Date.now() < known.until) return known.url;
  if (!process.env.STRIPE_SECRET_KEY) return null;
  let url: string | null = null;
  try {
    const found = await stripe("billing_portal/configurations?is_default=true&active=true&limit=1");
    const page = found.data?.[0]?.login_page;
    if (page?.enabled && new URL(page.url).origin === "https://billing.stripe.com") url = page.url;
  } catch (e) {
    console.error("Customer login not found", e instanceof Error ? e.message : "");
  }
  known = { url, until: Date.now() + (url ? 600_000 : 60_000) };
  return url;
}
