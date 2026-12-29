import { NextResponse } from "next/server";
import { site, slug } from "@/content/site";
import { basketLines, findBundle, findService, split, startsWithRequest } from "@/lib/basket";
import { overLimit, visitor } from "@/lib/limit";
import { money } from "@/lib/money";
import { renews } from "@/lib/pay-link";
import { checkoutOn, stripe } from "@/lib/stripe";

// Turns a basket into a Stripe Checkout page. Prices come from content/site.ts, never from the
// browser. One-off items are charged today; monthly items start a subscription that renews until
// cancelled. A website is half today; Chris gets the links for the rest once it's paid (stripe/webhook). Off until every setting in lib/stripe.ts is there; then this answers 503 and the page
// offers a request instead.

export async function POST(req: Request) {
  let body: { items?: unknown; bundle?: unknown };
  try {
    const raw = await req.text();
    if (raw.length > 20_000) return NextResponse.json({ error: "Too long" }, { status: 413 });
    body = JSON.parse(raw) ?? {};
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const items = Array.isArray(body.items) ? body.items.filter((t): t is string => typeof t === "string").slice(0, 40) : [];
  const bundle = typeof body.bundle === "string" ? body.bundle : null;
  const lines = basketLines(items, bundle);
  if (!lines.length) return NextResponse.json({ error: "Nothing to pay for" }, { status: 400 });

  if (startsWithRequest(items, bundle)) return NextResponse.json({ error: "This starts with a request" }, { status: 409 });
  if (!checkoutOn()) return NextResponse.json({ error: "Payments are not set up" }, { status: 503 });

  if (await overLimit(`checkout:${visitor(req.headers)}`, 10, 600)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const origin = process.env.VERCEL_ENV === "production" ? site.url : new URL(req.url).origin;
  const { now, second, whenLive, website } = split(lines);
  const subscription = now.some((l) => l.monthly);
  const back = new URLSearchParams();
  if (findBundle(bundle)) back.set("bundle", bundle!);
  if (items.length) back.set("add", items.map(slug).join(","));

  const form = new URLSearchParams({
    mode: subscription ? "subscription" : "payment",
    success_url: `${origin}/thanks?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/services?${back}#services`,
    allow_promotion_codes: "true",
    // Always charge in US dollars, matching the basket, rather than converting for visitors abroad.
    "adaptive_pricing[enabled]": "false",
    "phone_number_collection[enabled]": "true",
    "custom_fields[0][key]": "business",
    "custom_fields[0][label][type]": "custom",
    "custom_fields[0][label][custom]": "Business name",
    "custom_fields[0][type]": "text",
    "metadata[basket]": [findBundle(bundle)?.name, ...items].filter(Boolean).join(", ").slice(0, 500),
  });
  if (website) {
    form.set("metadata[website]", website.name);
    form.set("metadata[total]", String(Math.round(website.amount * 100)));
    form.set("metadata[second]", String(Math.round(second * 100)));
    form.set("metadata[when_live]", String(whenLive * 100));
    form.set(
      "custom_text[submit][message]",
      `The website is ${money(website.amount * 100)}: half today and ${money(second * 100)} when it's completed.${whenLive ? ` Hosting and maintenance is ${money(whenLive * 100)} a month once it's live, until you cancel. Neither is taken today.` : ""}`,
    );
  }
  if (subscription) {
    form.set("subscription_data[metadata][basket]", form.get("metadata[basket]")!);
    const monthly = now.filter((l) => l.monthly).reduce((n, l) => n + l.amount, 0);
    form.set("custom_text[submit][message]", renews(monthly * 100));
  } else {
    form.set("customer_creation", "always");
    form.set("invoice_creation[enabled]", "true");
  }
  now.forEach((l, i) => {
    form.set(`line_items[${i}][quantity]`, "1");
    form.set(`line_items[${i}][price_data][currency]`, "usd");
    form.set(`line_items[${i}][price_data][unit_amount]`, String(Math.round(l.amount * 100)));
    form.set(`line_items[${i}][price_data][product_data][name]`, l.name);
    if (l.halves) form.set(`line_items[${i}][price_data][product_data][description]`, findService("Website build")!.body);
    if (l.monthly) form.set(`line_items[${i}][price_data][recurring][interval]`, "month");
  });

  try {
    const session = await stripe("checkout/sessions", form);
    if (session.url) return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("Checkout did not start", e instanceof Error ? e.message : "");
  }
  return NextResponse.json({ error: "Could not start checkout" }, { status: 502 });
}
