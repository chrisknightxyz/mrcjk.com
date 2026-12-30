import type { Metadata } from "next";
import { Close } from "@/components/close";
import { Button } from "@/components/button";
import { Floor, Grow } from "@/components/floor";
import { Footer } from "@/components/footer";
import { PayLine } from "@/components/pay-line";
import { Retainer } from "@/components/retainer";
import { Reveal } from "@/components/reveal";
import { OrderBuilder } from "@/components/order-builder";
import { SiteHeader } from "@/components/site-header";
import { TwoHalves } from "@/components/two-halves";
import { Faq, Head, PageTop, Tick, WRAP } from "@/components/ui";
import { contact, faqsOn, quoted, refunds, services, websiteIncludes } from "@/content/site";
import { usd } from "@/lib/basket";
import { price } from "@/lib/currency";
import { faqJsonLd, offersJsonLd, pageMeta } from "@/lib/meta";
import { shownCurrency } from "@/lib/shown-currency";
import { checkoutOn } from "@/lib/stripe";

export const metadata: Metadata = pageMeta({
  title: "Website pricing for the US, UK and Canada",
  description: `Fixed prices in US dollars. An AEO and SEO optimized website is from ${usd(quoted.website)}. Hosting and maintenance is ${usd(quoted.care)} a month if you want it. Or everything I do for ${usd(quoted.retainer)} a month.`,
  path: "/pricing",
});

// Every price in one place: the website offer in full, the menu to order from, and the retainer.
export default async function PricingPage() {
  const currency = await shownCurrency();
  const questions = faqsOn("pricing", currency);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": [offersJsonLd("Retainer", services.filter((s) => s.id === "retainer")), faqJsonLd(questions)] }) }} />
      <SiteHeader />
      <main>
        <Floor flush className="pb-24 lg:pb-40">
        <PageTop eyebrow="Website pricing" title={`Websites from ${price(quoted.website)}`} sub="Half now, half when it's completed">
          <Button href="/start" arrow>
            Build my website
          </Button>
          <Button href={contact.calUrl} variant="secondary">
            Book a 15-minute call
          </Button>
        </PageTop>
        <div className={`${WRAP} pt-14 lg:pt-20`}>
          <Grow>
            <TwoHalves half={price(quoted.website / 2)} />
          </Grow>
          <div className="mt-12 lg:mt-16">
            <PayLine />
          </div>
        </div>
        </Floor>

        <Floor id="pricing" tone="paper">
          <div className={WRAP}>
            <Head title="Every website includes" sub="In that one price" />
            <ul className="mt-12 grid border-t border-ink/15 md:grid-cols-2 md:gap-x-16 lg:mt-20">
              {websiteIncludes.map((f, i) => (
                <Reveal as="li" key={f} delay={(i % 2) * 80} className="flex items-start gap-4 border-b border-ink/15 py-5 text-[20px] leading-7 tracking-[-0.015em] lg:py-7 lg:text-[30px] lg:leading-9">
                  <Tick />
                  {f}
                </Reveal>
              ))}
            </ul>
            <p className="mt-8 text-[16px] leading-6 text-muted">{refunds.website}</p>
          </div>
        </Floor>

        <Floor id="pricing-menu">
          <div className={WRAP}>
            <Head title="Pick what you need" sub="See the price as you go" />
            <div className="mt-10 lg:mt-16">
              <OrderBuilder checkout={checkoutOn()} />
            </div>
          </div>
        </Floor>

        <Retainer />

        <Faq items={questions} />
        <Close />
      </main>
      <Footer />
    </>
  );
}
