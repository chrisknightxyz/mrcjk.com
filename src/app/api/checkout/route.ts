import { NextResponse } from "next/server";
import { find, lines, tidy, totals } from "@/lib/basket";
import { site } from "@/content/site";
import { clean, readBody, uuid } from "@/lib/clean";
import { CURRENCY } from "@/lib/currency";
import { isEmail } from "@/lib/is-email";
import { code, overLimit, visitor } from "@/lib/limit";
import { money } from "@/lib/money";
import { renews } from "@/lib/pay-link";
import { giveUp, hold } from "@/lib/places";
import { sourceLine } from "@/lib/source";
import { redis } from "@/lib/store";
import { checkoutOn, stripe } from "@/lib/stripe";

// Turns an order into a Stripe Checkout page. Prices come from content/site.ts, never from the browser. A
// website is half today, with the rush in full; its hosting waits for launch. The retainer renews monthly.
// The webhook gives Chris the links for the rest. Off until every setting in lib/stripe.ts is there; then this
// answers 503 and the page sends a request instead.

type Session = { id: string; status: string; payment_status: string; url: string | null; metadata?: Record<string, string> };

// Stripe's page can be paid for 31 to 41 minutes. A place is held a little longer, so it can't go to someone
// else first. Pressing Pay twice in the same ten minutes asks Stripe for the same page.
const TEN = 10 * 60;
const HOLD = 45 * 60;

const no = (error: string, status: number, more = {}) => NextResponse.json({ error, ...more }, { status });

export async function POST(req: Request) {
  const body = await readBody(req);
  if (!body) return no("Invalid request", 400);
  const picks = tidy(body.picks);
  const id = uuid(body.id);
  if (!picks.length || !id) return no("Nothing to pay for", 400);
  if (!checkoutOn()) return no("Payments are not set up", 503);
  if (await overLimit(`checkout:${visitor(req.headers)}`, 10, 600)) return no("Too many requests", 429);

  const origin = process.env.VERCEL_ENV === "production" ? site.url : new URL(req.url).origin;
  const thanks = `${origin}/thanks?session_id=`;
  const all = lines(picks);
  const due = all.filter((l) => l.due > 0);
  const { today, later, atLaunch } = totals(picks);
  const cents = (n: number) => Math.round(n * 100);
  const names = picks.map((p) => find(p).title).join(", ");
  const email = clean(body.email, 200);
  const from = sourceLine(body.source);
  const rush = picks.includes("rush");
  const retainer = picks.includes("retainer");

  const form = new URLSearchParams({
    mode: retainer ? "subscription" : "payment",
    success_url: `${thanks}{CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/start?back=1`,
    allow_promotion_codes: "true",
    // Charge exactly what the page showed, rather than letting Stripe convert it.
    "adaptive_pricing[enabled]": "false",
    "phone_number_collection[enabled]": "true",
    "custom_fields[0][key]": "business",
    "custom_fields[0][label][type]": "custom",
    "custom_fields[0][label][custom]": "Business name",
    "custom_fields[0][type]": "text",
    "metadata[basket]": names,
    "metadata[order]": id,
    ...(isEmail(email) && { customer_email: email }),
    ...(from && { "metadata[source]": from }),
    ...(body.talk === true && !retainer && { "metadata[talk]": "yes" }),
  });
  if (picks.includes("website")) {
    form.set("metadata[brief]", rush ? "rush" : "website");
    form.set("metadata[website]", find("website").title);
    form.set("metadata[total]", String(cents(find("website").once!)));
    form.set("metadata[second]", String(cents(later)));
    form.set("metadata[at_launch]", String(cents(atLaunch)));
    if (body.selfHost === true && !atLaunch) form.set("metadata[self_host]", "yes");
    form.set(
      "custom_text[submit][message]",
      `Today is half of the website${rush ? ", with the 24-hour rush in full" : ""}. The other half, ${money(cents(later))}, is due when it's completed.${atLaunch ? ` Hosting is ${money(cents(atLaunch))} a month from launch, until you cancel.` : ""}`,
    );
  }
  if (retainer) {
    form.set("metadata[retainer]", "yes");
    form.set("subscription_data[metadata][basket]", names);
    form.set("custom_text[submit][message]", renews(cents(today), CURRENCY));
  } else {
    form.set("customer_creation", "always");
    form.set("invoice_creation[enabled]", "true");
  }
  due.forEach((l, i) => {
    const item = `line_items[${i}]`;
    form.set(`${item}[quantity]`, "1");
    form.set(`${item}[price_data][currency]`, CURRENCY);
    form.set(`${item}[price_data][unit_amount]`, String(cents(l.due)));
    form.set(`${item}[price_data][product_data][name]`, l.due < l.amount ? `${l.name}, first half` : l.name);
    form.set(`${item}[price_data][product_data][description]`, find(l.id).line);
    if (l.monthly) form.set(`${item}[price_data][recurring][interval]`, "month");
  });

  const openKey = `checkout:${id}`;
  try {
    // Back from Stripe and pressing Pay again: the page that's already open, unless the order changed. If that
    // one has been paid, show that instead of charging twice.
    const before = await redis<string | null>("GET", openKey);
    const what = code(JSON.stringify([picks, email, body.selfHost === true]));
    if (before) {
      const last = JSON.parse(before) as { session: string; what: string };
      const s = (await stripe(`checkout/sessions/${last.session}`)) as Session;
      if (s.status === "complete") return NextResponse.json({ url: thanks + s.id });
      if (s.status === "open" && s.url && last.what === what) return NextResponse.json({ url: s.url });
      if (s.status === "open") await stripe(`checkout/sessions/${s.id}/expire`, new URLSearchParams());
    }
    if (!rush) await giveUp("rush", id);
    if (!retainer) await giveUp("retainer", id);
    if (rush && !(await hold("rush", id, HOLD))) return no("The rush is taken", 409, { full: "rush" });
    if (retainer && !(await hold("retainer", id, HOLD))) return no("No places left", 409, { full: "retainer" });

    const now = Math.floor(Date.now() / 1000 / TEN);
    form.set("expires_at", String((now + 1) * TEN + 31 * 60));
    const session = (await stripe("checkout/sessions", form, code([id, what, before, now].join("\n")))) as Session;
    if (!session.url) throw new Error("Stripe gave no page");
    await redis("SET", openKey, JSON.stringify({ session: session.id, what }), "EX", 24 * 60 * 60);
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("Checkout did not start", e instanceof Error ? e.message : "");
    // Don't keep a place for a page that never opened.
    await Promise.all([giveUp("rush", id), giveUp("retainer", id)]).catch(() => {});
    return no("Could not start checkout", 502);
  }
}
