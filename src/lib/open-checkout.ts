import type { Currency } from "@/lib/currency";
import { track } from "@/lib/track";

// Opens Stripe's page for a basket. False if it couldn't, so the page can offer a request instead.
export async function openCheckout(items: string[], bundle: string | null, currency: Currency) {
  try {
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items, bundle, currency }),
      signal: AbortSignal.timeout(20_000),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url) return false;
    track("checkout_opened");
    window.location.href = data.url;
    return true;
  } catch {
    return false;
  }
}
