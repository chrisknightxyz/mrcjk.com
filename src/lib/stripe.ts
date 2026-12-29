import { createHmac } from "node:crypto";
import { basketLines, findBundle, findService } from "@/lib/basket";
import { same } from "@/lib/secret";

// Online payment needs three settings, so adding a key alone can't switch it on for visitors:
// STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET (so Chris is told about orders) and CHECKOUT_ENABLED=true.
export const checkoutOn = () => !!process.env.STRIPE_SECRET_KEY && !!process.env.STRIPE_WEBHOOK_SECRET && process.env.CHECKOUT_ENABLED === "true";

// Some services start with a request: the website is paid for after the draft is approved, and a
// "from" price isn't final until the job is agreed. A basket holding one goes to the request form.
export const startsWithRequest = (titles: string[], bundleId?: string | null) =>
  [...titles, ...(findBundle(bundleId)?.includes ?? [])].some((t) => findService(t)?.request);

export const payable = (titles: string[], bundleId?: string | null) => basketLines(titles, bundleId).length > 0 && !startsWithRequest(titles, bundleId);

// `once`: the same code twice gets the same answer, not a second charge.
export async function stripe(path: string, form?: URLSearchParams, once?: string) {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: form ? "POST" : "GET",
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, ...(form && { "Content-Type": "application/x-www-form-urlencoded" }), ...(once && { "Idempotency-Key": once }) },
    body: form,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(`Stripe ${res.status} ${data?.error?.code ?? ""}`);
  return data;
}

// Checks a webhook really came from Stripe: an HMAC of "timestamp.body", no more than five minutes old.
export function signed(body: string, header: string | null, secret: string, now = Date.now()) {
  const parts = (header ?? "").split(",").map((p) => p.split("=") as [string, string]);
  const t = parts.find(([k]) => k === "t")?.[1] ?? "";
  if (!/^\d+$/.test(t) || Math.abs(now / 1000 - Number(t)) > 300) return false;
  const want = createHmac("sha256", secret).update(`${t}.${body}`).digest("hex");
  return parts.some(([k, v]) => k === "v1" && !!v && same(v, want));
}
