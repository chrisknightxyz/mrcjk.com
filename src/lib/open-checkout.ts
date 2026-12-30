import type { Kind } from "@/lib/places";
import { track } from "@/lib/track";

// Opens Stripe's page for an order. Says why if it couldn't: the last place went, or it didn't open.
export async function openCheckout(order: object): Promise<"opened" | "failed" | Kind> {
  try {
    const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order), signal: AbortSignal.timeout(30_000) });
    const data = await res.json().catch(() => ({}));
    if (data.full) return data.full;
    if (!res.ok || !data.url) return "failed";
    track("checkout_opened");
    window.location.href = data.url;
    return "opened";
  } catch {
    return "failed";
  }
}
