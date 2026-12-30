import type { Metadata } from "next";
import { headers } from "next/headers";
import { Button } from "@/components/button";
import { OrderDone } from "@/components/arrived";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";
import { contact, site } from "@/content/site";
import { CountOnce } from "@/components/stats";
import { PageTop, WRAP } from "@/components/ui";
import { overLimit, visitor } from "@/lib/limit";
import { seal } from "@/lib/pay-link";
import { money } from "@/lib/money";
import { stripe } from "@/lib/stripe";

export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false } };

type Order = { state: "paid" | "processing" | "unpaid" | "unknown"; total?: string; items?: string[]; second?: string; brief?: string };

// Asks Stripe about this order, so the page only says "paid" when it is.
async function findOrder(id: unknown): Promise<Order> {
  if (typeof id !== "string" || !/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(id) || !process.env.STRIPE_SECRET_KEY) return { state: "unknown" };
  if (await overLimit(`thanks:${visitor(await headers())}`, 30, 600)) return { state: "unknown" };
  try {
    const s = await stripe(`checkout/sessions/${id}?expand[]=line_items`);
    const total = money(s.amount_total ?? 0, String(s.currency ?? "usd"));
    const items = (s.line_items?.data ?? []).map((l: { description?: string }) => l.description ?? "").filter(Boolean);
    if (s.payment_status === "paid" || s.payment_status === "no_payment_required") {
      const second = Number(s.metadata?.second);
      // A website's brief comes next, on its own private page.
      const brief = s.metadata?.brief && process.env.STRIPE_WEBHOOK_SECRET ? `/brief/${seal({ kind: "brief", id, rush: s.metadata.brief === "rush" })}` : undefined;
      return { state: "paid", total, items, second: second ? money(second, String(s.currency ?? "usd")) : undefined, brief };
    }
    return { state: s.status === "complete" ? "processing" : "unpaid" };
  } catch (e) {
    console.error("Order lookup failed", e instanceof Error ? e.message : "");
    return { state: "unknown" };
  }
}

const words = {
  paid: { eyebrow: "Payment received", title: "Thank you", sub: "Your order is in" },
  processing: { eyebrow: "Payment on its way", title: "Your order is in", sub: "Your bank is still sending the payment" },
  unpaid: { eyebrow: "Not paid", title: "This order hasn't been paid", sub: "Nothing has been taken" },
  unknown: { eyebrow: "Your order", title: "I can't confirm a payment", sub: "Not from this link" },
};

export default async function ThanksPage({ searchParams }: { searchParams: Promise<{ session_id?: string | string[] }> }) {
  const { session_id: id } = await searchParams;
  const order = await findOrder(id);
  const good = order.state === "paid" || order.state === "processing";
  return (
    <>
      {order.state === "paid" && <CountOnce step="order_paid" />}
      {good && <OrderDone order={String(id)} />}
      <SiteHeader />
      <main className="pb-28 lg:pb-52">
        <PageTop {...words[order.state]} {...(order.brief && { sub: "One step left: your brief" })}>
          {order.brief ? (
            <Button href={order.brief} arrow>
              Fill in your brief
            </Button>
          ) : (
            !good && <Button href="/services">Back to services</Button>
          )}
          <Button href={contact.calUrl} variant={good && !order.brief ? "primary" : "secondary"}>
            Book a call
          </Button>
          {good && !order.brief && (
            <Button href="/" variant="secondary">
              Back to the homepage
            </Button>
          )}
        </PageTop>
        <p className={`${WRAP} mt-10 text-[16px] leading-6 text-muted`}>
          {order.state === "paid" ? (
          <>
            You paid {order.total}
            {order.items?.length ? ` for ${order.items.join(", ")}` : ""}. {order.brief ? "The brief takes about five minutes and tells me what to build." : "I'll email you to get started."}{order.second && ` The other half, ${order.second}, is due when it's completed.`} Your invoice is in your{" "}
            <a href="/login" className="text-ink underline underline-offset-4">
              account
            </a>
            . Questions? Email {site.email}.
          </>
        ) : order.state === "processing" ? (
          <>I&apos;ll email you once it arrives. Nothing else to do for now. Questions? Email {site.email}.</>
        ) : order.state === "unpaid" ? (
          <>You can go back and try again, or email {site.email}.</>
        ) : (
          <>If you&apos;ve just paid, check your email for the receipt, or ask me at {site.email} and I&apos;ll check for you.</>
        )}
        </p>
      </main>
      <Footer />
    </>
  );
}
