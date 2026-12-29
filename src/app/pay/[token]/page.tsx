import type { Metadata } from "next";
import { headers } from "next/headers";
import { Band, PageHero } from "@/components/band";
import { Button } from "@/components/button";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";
import { contact, site } from "@/content/site";
import { overLimit, visitor } from "@/lib/limit";
import { money } from "@/lib/money";
import { linksOn, partName, payName, payState, renews, unseal, type PayState } from "@/lib/pay-link";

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

  let hero;
  if (!p) hero = <PageHero center eyebrow="Your payment" title="This payment link doesn't work" intro={<>It may have been cut short when it was copied. Email {site.email} and I&apos;ll send a new one.</>} actions={call} />;
  else if (state === "paid") hero = <PageHero center eyebrow={p.business} title="This is already paid. Thank you." intro={<>There&apos;s nothing else to pay on this link. Questions? Email {site.email}.</>} actions={call} />;
  else if (state === "processing") hero = <PageHero center eyebrow={p.business} title="Your payment is on its way" intro={<>Your bank is still sending it, so there&apos;s nothing to do. Questions? Email {site.email}.</>} actions={call} />;
  else if (state === "unknown" || problem) hero = <PageHero center eyebrow={p.business} title="Payment can't open right now" intro={<>Nothing has been taken. Try again in a few minutes, or email {site.email}.</>} actions={<Button href={`/pay/${token}`}>Try again</Button>} />;
  else
    hero = (
      <PageHero
        center
        eyebrow={p.business}
        title={monthly ? `${money(p.amount)} a month` : money(p.amount)}
        intro={
          <>
            <span className="block break-words text-ink">{payName(p)}</span>
            <span className="mt-2 block text-muted">
              {p.part === "first" && <>The first half of {money(p.total)}, now you&apos;ve approved your draft. The rest is due before launch.</>}
              {p.part === "second" && <>The second half of {money(p.total)}, before launch.</>}
              {p.part === "full" && <>One payment, in full.</>}
              {monthly && renews(p.amount)}
            </span>
          </>
        }
        actions={
          <form action="/api/pay" method="post" className="flex flex-col items-center">
            <input type="hidden" name="token" value={token} />
            <button type="submit" className="inline-flex h-11 items-center justify-center rounded-full bg-ink px-5 text-[16px] text-canvas transition hover:bg-ink/80">
              Pay {money(p.amount)}
            </button>
            <p className="mt-3 text-[13px] leading-5 text-muted">{monthly ? partName.monthly : "Card payment"}, taken securely by Stripe</p>
          </form>
        }
      />
    );
  return (
    <>
      <SiteHeader />
      <main>
        <Band>{hero}</Band>
      </main>
      <Footer />
    </>
  );
}
