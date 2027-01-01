import { NextResponse } from "next/server";
import { site } from "@/content/site";
import { overLimit, visitor } from "@/lib/limit";
import { linksOn, openPayment, unseal } from "@/lib/pay-link";

// The Pay button on /pay: checks the link, then sends the customer to Stripe.
export async function POST(req: Request) {
  const token = (await req.formData().catch(() => null))?.get("token");
  const origin = process.env.VERCEL_ENV === "production" ? site.url : new URL(req.url).origin;
  const go = (url: string) => NextResponse.redirect(url, 303);
  const p = unseal("pay", token);
  const page = `${origin}/pay/${p ? token : "unknown"}`;
  if (!p) return go(page);
  const sorry = `${page}?problem=1`;
  if (!linksOn() || (await overLimit(`pay:${visitor(req.headers)}`, 20, 600))) return go(sorry);
  try {
    return go((await openPayment(p, page, `${origin}/thanks?session_id={CHECKOUT_SESSION_ID}`)) ?? page);
  } catch (e) {
    console.error("Payment did not open", e instanceof Error ? e.message : "");
    return go(sorry);
  }
}
