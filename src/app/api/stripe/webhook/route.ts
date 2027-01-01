import { NextResponse } from "next/server";
import { site } from "@/content/site";
import { CURRENCY as currency } from "@/lib/currency";
import { rowsHtml, rowsText, sendEmail, type Row } from "@/lib/email";
import { money } from "@/lib/money";
import { awaitBrief, closeLead } from "@/lib/leads";
import { linksOn, rememberBuyer, reopen, seal, type Pay } from "@/lib/pay-link";
import { giveUp, keep } from "@/lib/places";
import { signed, stripe } from "@/lib/stripe";
import { redis, storeReady } from "@/lib/store";

// Stripe calls this when money moves. Each event is emailed to Chris and the order's state is kept.
// If he can't be told, or it can't be saved, it answers 500 and Stripe sends the event again, for up to three days.

type Obj = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const amount = (minor: unknown, currency?: string) => (typeof minor === "number" ? money(minor, currency) : "-");

// Long enough for the six years of records UK tax law asks for.
const SEVEN_YEARS = 7 * 365 * 24 * 60 * 60;

// Events can arrive late and out of order. The newest one wins; for two in the same second, the later state.
const RANK: Record<string, number> = { pending: 1, failed: 2, paid: 3, "payment failed": 4, "partly refunded": 5, refunded: 6, disputed: 7, "dispute lost": 8, cancelled: 9 };

function read(type: string, o: Obj): { state: string; subject: string; order: string; only?: boolean } | null {
  const order = String(o.subscription ?? o.parent?.subscription_details?.subscription ?? o.payment_intent ?? o.id);
  switch (type) {
    case "checkout.session.completed":
      return o.payment_status === "unpaid" ? { state: "pending", subject: "Order placed, payment on its way", order } : { state: "paid", subject: "Paid order", order };
    case "checkout.session.async_payment_succeeded":
      return { state: "paid", subject: "Paid order", order };
    case "checkout.session.async_payment_failed":
      return { state: "failed", subject: "Payment failed, order not paid", order };
    case "charge.refunded":
      return o.refunded ? { state: "refunded", subject: "Order refunded", order } : { state: "partly refunded", subject: "Order partly refunded", order };
    case "charge.dispute.created":
      return { state: "disputed", subject: "Payment disputed: reply in Stripe", order };
    case "charge.dispute.closed":
      return o.status === "lost" ? { state: "dispute lost", subject: "Dispute lost", order } : { state: "paid", subject: "Dispute closed in your favour", order };
    case "invoice.payment_failed":
      return { state: "payment failed", subject: "Monthly payment failed", order };
    case "customer.subscription.deleted":
      return { state: "cancelled", subject: "Monthly service cancelled", order: String(o.id) };
    // A monthly payment. Chris only hears about one that puts right an earlier failure.
    case "invoice.paid":
      return { state: "paid", subject: "Monthly payment now received", order, only: true };
  }
  return null;
}

// Refunds and disputes name the payment, not the monthly service it was for, so ask Stripe which one.
// null: not a monthly service. undefined: Stripe couldn't say.
async function subscriptionOf(payment: string): Promise<string | null | undefined> {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  try {
    const paid = await stripe(`invoice_payments?${new URLSearchParams({ "payment[type]": "payment_intent", "payment[payment_intent]": payment, limit: "1" })}`);
    const invoice = paid.data?.[0]?.invoice;
    if (!invoice) return null;
    const i = await stripe(`invoices/${encodeURIComponent(typeof invoice === "string" ? invoice : invoice.id)}`);
    return i.parent?.subscription_details?.subscription ?? i.subscription ?? null;
  } catch (e) {
    console.error("Order not matched to a monthly service", e instanceof Error ? e.message : "");
    return undefined;
  }
}

const link = (what: string, seen: () => string) => (linksOn() ? `${site.url}/${what}/${seen()}` : "Payment links need the store set up, so ask for this in Stripe");

// The order a payment belongs to: the one made on /start, or a payment link's request.
const orderOf = (o: Obj) => String(o.metadata?.order ?? o.id);
const briefLink = (o: Obj) => link("brief", () => seal({ kind: "brief", id: String(o.id), rush: o.metadata.brief === "rush" }));

// What a paid order needs from Chris, and what was promised.
function promised(o: Obj, alone: boolean): Row[] {
  const m = o.metadata ?? {};
  return [
    ...(m.brief
      ? ([
          ["Promised", `Homepage draft within 24 hours of paying${m.brief === "rush" ? ". 24-hour rush: a first version of every page, 24 hours from when they've paid and finished the brief" : ""}`],
          ["Brief", `They were shown this link after paying. Send it if the brief doesn't arrive: ${briefLink(o)}`],
        ] as Row[])
      : []),
    ...(m.retainer ? ([["Promised", "Monthly retainer: any service, one request at a time"]] as Row[]) : []),
    ...(alone ? [] : ([["Careful", m.retainer ? "This is one retainer more than you take. Refund it or make room" : "Another rush is already on. Agree a new time or refund the rush"]] as Row[])),
    ...(m.self_host ? ([["Hosting", "They'll host it themselves"]] as Row[]) : []),
    ...(m.talk ? ([["Also wants", "AI automation. Agree it on a call; it isn't paid for"]] as Row[]) : []),
    ...(m.source ? ([["Came from", String(m.source)]] as Row[]) : []),
  ];
}

// A website bought at checkout is half paid. These are the links for the rest, for Chris to send when it's due.
function stillDue(o: Obj, business: string): Row[] {
  const [total, second, atLaunch] = ["total", "second", "at_launch"].map((k) => Number(o.metadata?.[k]) || 0);
  if (!second) return [];
  const pay = { kind: "pay" as const, id: orderOf(o), business, currency, what: String(o.metadata.website) };
  const send = (p: Pay) => link("pay", () => seal(p));
  return [
    ["Second half", `${money(second, currency)}. Send when the site is completed: ${send({ ...pay, part: "second", amount: second, total })}`],
    ...(atLaunch ? ([["Monthly", `${money(atLaunch, currency)} a month. Send at launch: ${send({ ...pay, part: "monthly", amount: atLaunch, total: atLaunch })}`]] as Row[]) : []),
  ];
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Not set up" }, { status: 503 });
  const raw = await req.text();
  if (!signed(raw, req.headers.get("stripe-signature"), secret)) return NextResponse.json({ error: "Bad signature" }, { status: 400 });

  const event = JSON.parse(raw) as { id: string; type: string; created?: number; livemode?: boolean; data: { object: Obj } };
  const o = event.data.object;
  const what = read(event.type, o);
  if (!what) return NextResponse.json({ ok: true, ignored: true });

  // When Stripe can't say which order this is, Chris is still told, but nothing is saved under the wrong
  // one: the answer is 500, so Stripe sends it again.
  let known = true;
  if (event.type.startsWith("charge.") && o.payment_intent) {
    const monthly = await subscriptionOf(String(o.payment_intent));
    known = monthly !== undefined;
    what.order = monthly ?? what.order;
  }

  if (what.state === "failed" && storeReady()) {
    try {
      await reopen(o.metadata?.pay, String(o.id));
    } catch {
      return NextResponse.json({ error: "Could not save" }, { status: 500 });
    }
  }

  // Before Chris gets the links for the rest, so those go to the same customer.
  if (event.type.startsWith("checkout.") && what.state === "paid" && o.customer && storeReady()) {
    try {
      await rememberBuyer(orderOf(o), String(o.customer));
    } catch {
      return NextResponse.json({ error: "Could not save" }, { status: 500 });
    }
  }

  // The rush keeps its place for a day and a retainer until it's cancelled. Held while a bank payment is on its
  // way too. Someone who paid isn't chased about their order, only about a missing brief.
  let alone = true;
  if (storeReady()) {
    const m = o.metadata ?? {};
    const mine = orderOf(o);
    try {
      if (event.type === "customer.subscription.deleted") await giveUp("retainer", what.order);
      if (event.type.startsWith("checkout.")) {
        if (what.state === "failed") await Promise.all([giveUp("rush", String(o.id)), giveUp("retainer", what.order)]);
        else {
          if (m.brief === "rush") alone = await keep("rush", mine, String(o.id), 24 * 60 * 60);
          if (m.retainer) alone = await keep("retainer", mine, what.order);
          await closeLead(mine);
          const email = o.customer_details?.email;
          if (what.state === "paid" && m.brief && email && linksOn()) await awaitBrief(String(o.id), { lead: mine, email, link: briefLink(o), rush: m.brief === "rush", at: Date.now() });
        }
      }
    } catch {
      // Chris is still told, and Stripe sends this again.
      known = false;
    }
  }

  const lock = `lock:${what.order}`;
  let locked = false;
  let stored = false;
  let bought: string = o.metadata?.basket ?? "";
  try {
    if (storeReady()) {
      if (await redis("GET", `stripe:event:${event.id}`)) return NextResponse.json({ ok: true, repeated: true });
      // One event at a time per order, so two can't overwrite each other. A monthly sale sends two at
      // once, so wait for the other to finish. If it takes too long, Stripe sends this one again.
      for (let i = 0; i < 25 && !locked; i++) {
        if (i) await new Promise((r) => setTimeout(r, 200));
        locked = !!(await redis("SET", lock, 1, "EX", 20, "NX"));
      }
      if (!locked) return NextResponse.json({ error: "Busy" }, { status: 500 });
      const before = JSON.parse((await redis<string | null>("GET", `order:${what.order}`)) ?? "null") as { state: string; created?: number; basket?: string; paidAt?: number; failedAt?: number } | null;
      const at = event.created ?? 0;
      const failing = !!before?.failedAt && before.failedAt >= (before.paidAt ?? 0);
      // A failed payment that was put right before its own notice got here is no longer news.
      const stale = what.state === "payment failed" && at < (before?.paidAt ?? 0);
      if (stale || (what.only && (!failing || at < before!.failedAt!))) {
        // Remember when it was last paid, whatever else happened since, so a late notice of an earlier failure can be spotted.
        if (what.only && before && at > (before.paidAt ?? 0)) await redis("SET", `order:${what.order}`, JSON.stringify({ ...before, paidAt: at }), "EX", SEVEN_YEARS);
        await redis("DEL", lock);
        return NextResponse.json({ ok: true, ignored: true });
      }
      bought ||= before?.basket ?? "";
      const was = before?.created ?? 0;
      // Winning a dispute isn't a payment: a month that is still unpaid stays unpaid.
      const won = event.type === "charge.dispute.closed";
      const paidAt = Math.max(before?.paidAt ?? 0, what.state === "paid" && !won ? at : 0);
      const failedAt = Math.max(before?.failedAt ?? 0, what.state === "payment failed" ? at : 0);
      const newest = !before || at > was || (at === was && RANK[what.state] >= RANK[before.state]);
      const latest = newest ? what.state : before.state;
      const state = latest === "paid" && failedAt > paidAt ? "payment failed" : latest;
      if (known) await redis("SET", `order:${what.order}`, JSON.stringify({ state, created: Math.max(at, was), basket: bought, paidAt, failedAt }), "EX", SEVEN_YEARS);
      stored = known;
    } else if (what.only) return NextResponse.json({ ok: true, ignored: true });
  } catch (e) {
    console.error("Order not saved", e instanceof Error ? e.message : "");
    if (what.only) return NextResponse.json({ error: "Could not save" }, { status: 500 });
  }
  const unlock = () => (locked ? redis("DEL", lock).catch(() => {}) : null);

  const business = (o.custom_fields as Obj[] | undefined)?.find((f) => f.key === "business")?.text?.value ?? o.metadata?.business;
  const who = o.customer_details ?? o.billing_details ?? {};
  const rows: Row[] = [
    ["What happened", what.subject],
    ["Business", business || "-"],
    ["Name", who.name || o.customer_name || "-"],
    ["Email", who.email || o.customer_email || "-"],
    ["Phone", who.phone || "-"],
    ["Bought", bought || "-"],
    ["Amount", amount(event.type === "charge.refunded" ? o.amount_refunded : (o.amount_total ?? o.amount_due ?? o.amount), o.currency)],
    ["Stripe reference", what.order],
    ...(event.type.startsWith("checkout.") && what.state === "paid" ? [...promised(o, alone), ...stillDue(o, business || who.name || "Your website")] : []),
  ];
  // Told on an earlier try that couldn't be saved. The email's fixed id only stops a repeat for a day.
  const already = storeReady() && !!(await redis("GET", `stripe:told:${event.id}`).catch(() => null));
  const told = already || (await sendEmail({
    id: `stripe-${event.id}`,
    to: site.email,
    subject: `${event.livemode ? "" : "[Test] "}${what.subject}${business ? `: ${business}` : ""}`,
    text: rowsText(rows),
    html: rowsHtml(rows),
  }));
  await unlock();
  if (!told) return NextResponse.json({ error: "Could not tell the owner" }, { status: 500 });
  // He's been told, but it isn't on record. The email has a fixed id, so trying again won't repeat it.
  if (storeReady() && !stored) await redis("SET", `stripe:told:${event.id}`, 1, "EX", 7 * 24 * 60 * 60).catch(() => {});
  if (storeReady() && !stored) return NextResponse.json({ error: "Could not save" }, { status: 500 });
  if (stored) await redis("SET", `stripe:event:${event.id}`, 1, "EX", 30 * 24 * 60 * 60).catch(() => {});
  return NextResponse.json({ ok: true });
}
