import type { Metadata } from "next";
import { headers } from "next/headers";
import { Button } from "@/components/button";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";
import { PageTop, WRAP } from "@/components/ui";
import { contact, site } from "@/content/site";
import { overLimit, visitor } from "@/lib/limit";
import { money } from "@/lib/money";
import { linksOn, payName, payState, renews, unseal, type PayState } from "@/lib/pay-link";

export const metadata: Metadata = { title: "Your payment", robots: { index: false, follow: false } };

// Where a customer pays for work they've agreed. Chris sends the link (see lib/pay-link.ts).
export default async function PayPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ problem?: string }> }) {
  const { token } = await params;
  const { problem } = await searchParams;
  const p = unseal("pay", token);
  let state: PayState | "unknown" = "unknown";
  if (p && linksOn() && !(await overLimit(`pay-view:${visitor(await headers())}`, 60, 600))) {
    state = await payState(p).catch((e) => {
      console.error("Payment not looked up", e instanceof Error ? e.message : "");
      return "unknown" as const;
    });
  }
  const call = (
    <Button href={contact.calUrl} variant="secondary">
      Book a call
    </Button>
  );
  const monthly = p?.part === "monthly";

  // What the page says, for each thing that can be true of this link.
  const ask = <>Questions? Email {site.email}.</>;
  const view = !p
    ? { eyebrow: "Your payment", title: "This payment link doesn't work", sub: "It may have been cut short", note: <>Email {site.email} and I&apos;ll send a new one.</>, action: call }
    : state === "paid"
      ? { eyebrow: p.business, title: "This is already paid", sub: "Thank you", note: <>There&apos;s nothing else to pay on this link. {ask}</>, action: call }
      : state === "processing"
        ? { eyebrow: p.business, title: "Your payment is on its way", sub: "Your bank is still sending it", note: <>There&apos;s nothing to do. {ask}</>, action: call }
        : state === "unknown" || problem
          ? { eyebrow: p.business, title: "Payment can't open right now", sub: "Nothing has been taken", note: <>Try again in a few minutes, or email {site.email}.</>, action: <Button href={`/pay/${token}`}>Try again</Button> }
          : {
              eyebrow: p.business,
              title: monthly ? `${money(p.amount, p.currency)} a month` : money(p.amount, p.currency),
              sub: payName(p),
              note: (
                <>
                  {p.part === "first" && <>The first half of {money(p.total, p.currency)}{p.upfront ? <>, plus {money(p.upfront, p.currency)} for the 24-hour rush</> : null}. The other half is due when it&apos;s completed. </>}
                  {p.part === "second" && <>The second half of {money(p.total, p.currency)}, now it&apos;s completed. </>}
                  {p.part === "full" && <>One payment, in full. </>}
                  {monthly && <>{renews(p.amount, p.currency)} </>}
                  Taken securely by Stripe.
                </>
              ),
              action: (
                <form action="/api/pay" method="post" className="grid">
                  <input type="hidden" name="token" value={token} />
                  <button type="submit" className="inline-flex h-11 items-center justify-center rounded-full bg-ink px-5 text-[16px] text-canvas transition hover:bg-ink/80">
                    Pay {money(p.amount, p.currency)}
                  </button>
                </form>
              ),
            };
  return (
    <>
      <SiteHeader />
      <main className="break-words pb-28 lg:pb-52">
        <PageTop eyebrow={view.eyebrow} title={view.title} sub={view.sub}>
          {view.action}
        </PageTop>
        <p className={`${WRAP} mt-10 text-[16px] leading-6 text-muted`}>{view.note}</p>
      </main>
      <Footer />
    </>
  );
}
