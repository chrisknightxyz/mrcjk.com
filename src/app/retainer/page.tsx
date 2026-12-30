import type { Metadata } from "next";
import { Button } from "@/components/button";
import { Footer } from "@/components/footer";
import { RequestToDone } from "@/components/service-scenes";
import { SiteHeader } from "@/components/site-header";
import { Close, Faq, GAP, Head, PageTop, Tick, WRAP } from "@/components/ui";
import { contact, faqsIn, limits, quoted, refunds, retainerIncludes, retainerWork, services } from "@/content/site";
import { startLink, usd } from "@/lib/basket";
import { price } from "@/lib/currency";
import { faqJsonLd, offersJsonLd, pageMeta } from "@/lib/meta";
import { left } from "@/lib/places";
import { shownCurrency } from "@/lib/shown-currency";
import { checkoutOn } from "@/lib/stripe";

export const metadata: Metadata = pageMeta({
  title: "Monthly retainer: design, search and AI",
  description: `Any service, one request at a time, for ${usd(quoted.retainer)} a month in US dollars. For businesses in the US, UK and Canada. Cancel anytime.`,
  path: "/retainer",
});

const how = [
  { title: "Send requests", line: "As many as you like, by email." },
  { title: "I do them in order", line: "One at a time, most in about two business days." },
  { title: "Keep everything", line: "All of it is yours, even if you cancel." },
];

// Everything, for one monthly price.
export default async function RetainerPage() {
  const currency = await shownCurrency();
  // With payment on, it's sold only while a place is known to be open.
  const full = checkoutOn() && !(await left("retainer").then((n) => n > 0, () => false));
  const questions = faqsIn(currency).filter((f) => /retainer|ad spend/i.test(f.q));
  const call = (
    <Button href={contact.calUrl} variant={full ? "primary" : "secondary"}>
      Book a 15-minute call
    </Button>
  );
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": [offersJsonLd("Retainer", services.filter((s) => s.id === "retainer")), faqJsonLd(questions)] }) }} />
      <SiteHeader quiet />
      <main>
        <PageTop eyebrow="Monthly retainer" title="Everything I do" sub={`${price(quoted.retainer)} a month`}>
          {!full && (
            <Button href={startLink("retainer")} arrow>
              Start my retainer
            </Button>
          )}
          {call}
        </PageTop>
        <p className={`${WRAP} mt-6 text-[16px] leading-6 text-muted`}>{full ? "All places are taken right now. Book a call and I'll tell you when one opens." : `I take ${limits.retainer} retainer clients at a time.`}</p>
        <div data-main className={`${WRAP} rise mt-12 [animation-delay:240ms] lg:mt-16`}>
          <RequestToDone />
        </div>

        <section className={`${WRAP} ${GAP}`}>
          <Head title="Ask for anything" sub="One request at a time" />
          <ul className="mt-12 grid grid-cols-2 border-l border-t border-ink/10 lg:mt-16 lg:grid-cols-3">
            {retainerWork.map((w) => (
              <li key={w} className="border-b border-r border-ink/10 p-4 text-[16px] leading-6 last:max-lg:col-span-2 sm:p-6 sm:text-[20px] sm:leading-7">
                {w}
              </li>
            ))}
          </ul>
        </section>

        <section className={`${WRAP} ${GAP} grid gap-10 lg:grid-cols-[1fr_440px] lg:gap-20`}>
          <div>
            <Head title="How it works" sub="No meetings needed" />
            <ol className="mt-10 border-t border-ink/10">
              {how.map((h, i) => (
                <li key={h.title} className="grid grid-cols-[40px_1fr] border-b border-ink/10 py-6">
                  <span className="font-mono text-[13px] leading-7 text-muted">0{i + 1}</span>
                  <span className="text-[20px] leading-7">
                    {h.title}
                    <span className="block text-[16px] leading-6 text-muted">{h.line}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="dark glint relative self-start rounded-xl bg-stone p-6 text-ink sm:p-8">
            <h3 className="text-[24px] leading-8">Monthly retainer</h3>
            <p className="mt-6 text-[36px] leading-[45px] tracking-[-0.02em] tabular-nums">{price(quoted.retainer)}</p>
            <p className="text-[16px] text-muted">A month, in US dollars</p>
            <ul className="mt-8 space-y-3 text-[16px] leading-6">
              {retainerIncludes.map((x) => (
                <li key={x} className="flex gap-3">
                  <Tick /> {x}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-[14px] leading-5 text-muted">{refunds.retainer} Ad spend and paid tools are on your card, with no markup.</p>
          </div>
        </section>

        <Faq items={questions} />
        <Close title="Just need a website?" sub="Start with that" />
      </main>
      <Footer />
    </>
  );
}
