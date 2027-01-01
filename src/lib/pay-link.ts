import { createHmac } from "node:crypto";
import { site } from "@/content/site";
import type { Currency } from "@/lib/currency";
import { code } from "@/lib/limit";
import { money } from "@/lib/money";
import { same } from "@/lib/secret";
import { checkoutOn, stripe } from "@/lib/stripe";
import { redis } from "@/lib/store";

// Payment links for work that is agreed first. The email about each request holds a private link to
// /quote, where Chris sets the agreed price and gets links to send. Each opens /pay, then Stripe.
// The links are signed, so nobody can change a price. A new STRIPE_WEBHOOK_SECRET ends the old ones.

// What a request asked for, to fill in /quote. Amounts are in cents. `upfront` is the rush: paid in full with the first half.
export type Quote = { kind: "quote"; id: string; business: string; currency: Currency; what: string; once: number; monthly: number; halves: boolean; upfront?: number };
export type Part = "first" | "second" | "full" | "monthly";
export type Pay = { kind: "pay"; id: string; business: string; currency: Currency; what: string; part: Part; amount: number; total: number; upfront?: number };

// The private page where someone who paid for a website fills in their brief. `id` is Stripe's id for the payment.
export type Brief = { kind: "brief"; id: string; rush: boolean };
type Sealed = Quote | Pay | Brief;

export const linksOn = checkoutOn;

const sign = (data: string) => createHmac("sha256", process.env.STRIPE_WEBHOOK_SECRET!).update(`pay-link.${data}`).digest("base64url");

export function seal(value: Sealed) {
  const data = Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${data}.${sign(data)}`;
}

export function unseal<K extends Sealed["kind"]>(kind: K, token: unknown): Extract<Sealed, { kind: K }> | null {
  if (typeof token !== "string" || token.length > 3000 || !process.env.STRIPE_WEBHOOK_SECRET) return null;
  const [data, mark, ...rest] = token.split(".");
  if (!data || !mark || rest.length || !same(mark, sign(data))) return null;
  const value = JSON.parse(Buffer.from(data, "base64url").toString()) as Sealed;
  return value.kind === kind ? (value as Extract<Sealed, { kind: K }>) : null;
}

export const MAX = 50_000_00;

// "1,950" or "$1950.50" in cents, or null if it isn't an amount.
export function cents(text: string): number | null {
  const t = text.replace(/[$,\s]/g, "");
  if (!t) return 0;
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(t)) return null;
  const n = Math.round(Number(t) * 100);
  return n <= MAX ? n : null;
}

// The links for an agreed price: two halves or one payment, and the monthly service if there is one.
export function parts(q: Quote): Pay[] {
  const link = (part: Part, amount: number): Pay => ({ kind: "pay", id: q.id, business: q.business, currency: q.currency, what: q.what, part, amount, total: part === "monthly" ? amount : q.once });
  const first = Math.ceil(q.once / 2);
  const upfront = (q.halves && q.upfront) || 0;
  return [
    ...(q.once ? (q.halves ? [{ ...link("first", first + upfront), ...(upfront && { upfront }) }, link("second", q.once - first)] : [link("full", q.once)]) : []),
    ...(q.monthly ? [link("monthly", q.monthly)] : []),
  ];
}

export const partName: Record<Part, string> = { first: "First half", second: "Second half", full: "Full payment", monthly: "Monthly service" };

// What a payment is for, as the customer sees it: "Website, up to 5 pages: monthly service".
export const payName = (p: Pay) => (p.part === "full" ? p.what : `${p.what}: ${partName[p.part].toLowerCase()}${p.upfront ? ", with the 24-hour rush" : ""}`);

export const orderKey = (p: Pay) => `pay:${code([p.id, p.what, p.part].join("\n"))}`;

export type PayState = "due" | "paid" | "processing";

type Session = { id: string; status: string; payment_status: string; amount_total: number; currency: string; url: string | null };

const REFUSED = "refused:";
const KEEP = 3 * 365 * 24 * 60 * 60;

// The last Stripe page made for a link, unless the bank refused that payment after it was sent.
async function lookUp(p: Pay) {
  const last = (await redis<string | null>("GET", orderKey(p))) ?? "";
  return { last, session: last && !last.startsWith(REFUSED) ? ((await stripe(`checkout/sessions/${last}`)) as Session) : null };
}

// Lets a link be used again once Stripe says its payment was refused.
export async function reopen(key: unknown, session: string) {
  if (typeof key !== "string" || !key.startsWith("pay:") || (await redis("GET", key)) !== session) return;
  await redis("SET", key, REFUSED + session, "EX", KEEP);
}

const stateOf = (s: Session | null): PayState => (s?.status !== "complete" ? "due" : s.payment_status === "unpaid" ? "processing" : "paid");

export const payState = async (p: Pay) => stateOf((await lookUp(p)).session);

// Stripe's customer for an order, so everything one buyer pays sits under one customer. Their login
// (/login) only opens one, and the invoices for both halves should be in it.
const buyerKey = (id: string) => `buyer:${code(id)}`;
export const rememberBuyer = (id: string, customer: string) => redis("SET", buyerKey(id), customer, "EX", KEEP);

// Stripe's page for this payment: the one already open, or a new one. null once it's paid. Throws when
// the store or Stripe can't say, so nobody is charged twice.
export async function openPayment(p: Pay, back: string, thanks: string): Promise<string | null> {
  const { last, session: before } = await lookUp(p);
  if (stateOf(before) !== "due") return null;
  if (before?.status === "open") {
    if (before.amount_total === p.amount && before.currency === p.currency && before.url) return before.url;
    // The price changed since. Close the old page so only one can be paid.
    await stripe(`checkout/sessions/${before.id}/expire`, new URLSearchParams());
  }
  const monthly = p.part === "monthly";
  const buyer = await redis<string | null>("GET", buyerKey(p.id));
  const name = payName(p);
  const form = new URLSearchParams({
    mode: monthly ? "subscription" : "payment",
    success_url: thanks,
    cancel_url: back,
    "adaptive_pricing[enabled]": "false",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": p.currency,
    "line_items[0][price_data][unit_amount]": String(p.amount),
    "line_items[0][price_data][product_data][name]": name,
    "metadata[basket]": name,
    "metadata[business]": p.business,
    "metadata[pay]": orderKey(p),
    "metadata[order]": p.id,
    ...(p.part === "first" && { "metadata[brief]": p.upfront ? "rush" : "website" }),
    ...(buyer && { customer: buyer }),
  });
  if (monthly) {
    form.set("line_items[0][price_data][recurring][interval]", "month");
    form.set("subscription_data[metadata][basket]", name);
    form.set("custom_text[submit][message]", renews(p.amount, p.currency));
  } else {
    if (!buyer) form.set("customer_creation", "always");
    form.set("invoice_creation[enabled]", "true");
  }
  // Two clicks at the same moment get the same page.
  const once = code([orderKey(p), p.amount, p.currency, last, back, buyer, Math.floor(Date.now() / 600_000)].join("\n"));
  const session = (await stripe("checkout/sessions", form, once)) as Session;
  await redis("SET", orderKey(p), session.id, "EX", KEEP);
  if (!session.url) throw new Error("Stripe gave no page");
  return session.url;
}

export const renews = (amount: number, currency: Currency) => `${money(amount, currency)} is taken today, then every month until you cancel. To cancel, email ${site.email}.`;
