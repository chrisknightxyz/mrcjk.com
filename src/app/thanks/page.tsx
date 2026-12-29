import type { Metadata } from "next";
import { headers } from "next/headers";
import { Band, PageHero } from "@/components/band";
import { Button } from "@/components/button";
import { EmptyBasket } from "@/components/empty-basket";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";
import { contact, site } from "@/content/site";
import { CountOnce } from "@/components/stats";
import { overLimit, visitor } from "@/lib/limit";
import { money } from "@/lib/money";
import { stripe } from "@/lib/stripe";

export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false } };

type Order = { state: "paid" | "processing" | "unpaid" | "unknown"; total?: string; items?: string[]; second?: string };

// Asks Stripe about this order, so the page only says "paid" when it is.
async function findOrder(id: unknown): Promise<Order> {
  if (typeof id !== "string" || !/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(id) || !process.env.STRIPE_SECRET_KEY) return { state: "unknown" };
  if (await overLimit(`thanks:${visitor(await headers())}`, 30, 600)) return { state: "unknown" };
  try {
    const s = await stripe(`checkout/sessions/${id}?expand[]=line_items`);
    const total = money(s.amount_total ?? 0, String(s.currency ?? "usd"));
    const items = (s.line_items?.data ?? []).map((l: { description?: string }) => l.description ?? "").filter(Boolean);
    if (s.payment_status === "paid" || s.payment_status === "no_payment_required") return { state: "paid", total, items, second: Number(s.metadata?.second) ? money(Number(s.metadata.second)) : undefined };
    return { state: s.status === "complete" ? "processing" : "unpaid" };
  } catch (e) {
    console.error("Order lookup failed", e instanceof Error ? e.message : "");
    return { state: "unknown" };
  }
}

const words = {
  paid: { eyebrow: "Payment received", title: "Thank you. Your order is in." },
  processing: { eyebrow: "Payment on its way", title: "Your order is in. Your bank is still sending the payment." },
  unpaid: { eyebrow: "Not paid", title: "This order hasn't been paid" },
  unknown: { eyebrow: "Your order", title: "I can't confirm a payment from this link" },
};

export default async function ThanksPage({ searchParams }: { searchParams: Promise<{ session_id?: string | string[] }> }) {
  const { session_id: id } = await searchParams;
  const order = await findOrder(id);
  const good = order.state === "paid" || order.state === "processing";
  return (
    <>
      {order.state === "paid" && <CountOnce step="order_paid" />}
      {good && <EmptyBasket order={String(id)} />}
      <SiteHeader />
      <main>
        <Band>
          <PageHero
            center
            {...words[order.state]}
            intro={
              order.state === "paid" ? (
                <>
                  You paid {order.total}
                  {order.items?.length ? ` for ${order.items.join(", ")}` : ""}. I&apos;ll email you to get started.{order.second && ` The other half, ${order.second}, is due when your site is completed.`} Your invoice is in your{" "}
                  <a href="/login" className="underline underline-offset-4">
                    account
                  </a>
                  . Questions? Email {site.email}.
                </>
              ) : order.state === "processing" ? (
                <>I&apos;ll email you once it arrives. Nothing else to do for now. Questions? Email {site.email}.</>
              ) : order.state === "unpaid" ? (
                <>Nothing has been taken. You can go back and try again, or email {site.email}.</>
              ) : (
                <>If you&apos;ve just paid, check your email for the receipt, or ask me at {site.email} and I&apos;ll check for you.</>
              )
            }
            actions={
              <>
                <Button href={contact.calUrl} variant={good ? "primary" : "secondary"}>
                  Book a call
                </Button>
                <Button href={good ? "/" : "/services#services"} variant={good ? "secondary" : "primary"}>
                  {good ? "Back to the homepage" : "Back to services"}
                </Button>
              </>
            }
          />
        </Band>
      </main>
      <Footer />
    </>
  );
}
