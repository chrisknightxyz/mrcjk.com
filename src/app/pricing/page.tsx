import type { Metadata } from "next";
import { Button } from "@/components/button";
import { Close } from "@/components/close";
import { DraftOrRush } from "@/components/draft-or-rush";
import { Floor, Grow } from "@/components/floor";
import { Footer } from "@/components/footer";
import { OrderBuilder } from "@/components/order-builder";
import { PayLine } from "@/components/pay-line";
import { Retainer } from "@/components/retainer";
import { SiteHeader } from "@/components/site-header";
import { TwoHalves } from "@/components/two-halves";
import { Faq, Head, PageTop, TextLink, WRAP } from "@/components/ui";
import { contact, faqsOn, quoted, refunds, scopeNote, services } from "@/content/site";
import { usd } from "@/lib/basket";
import { price } from "@/lib/currency";
import { faqJsonLd, graph, pageMeta, serviceJsonLd } from "@/lib/meta";
import { shownCurrency } from "@/lib/shown-currency";
import { checkoutOn } from "@/lib/stripe";

const path = "/pricing";
const title = "Prices";
const description = `Prices in US dollars. Websites from ${usd(quoted.website)}, SEO and AEO from ${usd(quoted.seoSetup)}, Google Business Profile from ${usd(quoted.profile)}, AI automation from ${usd(quoted.automation)}, or all of it from ${usd(quoted.retainer)} a month.`;
export const metadata: Metadata = pageMeta({ title, description, path });

const which = [
  { if: "You're buying a website from me", then: "Neither. It comes with both.", cost: "Included" },
  { if: "You're keeping your website", then: "SEO and AEO", cost: `From ${price(quoted.seoSetup)}` },
  { if: "Your website's fine, but you're missing on Maps", then: "Google Business Profile", cost: `From ${price(quoted.profile)}` },
];

// Every price: the menu to build one from, how a website is paid for, which search service to pick, and the retainer.
export default async function PricingPage() {
  const questions = faqsOn("pricing", await shownCurrency());
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph({ path, title, description }, serviceJsonLd(services, path), faqJsonLd(questions)) }} />
      <SiteHeader />
      <main>
        <div id="pricing-menu" className="scroll-mt-16 pb-24 lg:pb-40">
          <PageTop eyebrow="Prices, in US dollars" title="Pick what you need" sub="Every price is a starting price" />
          <div className={`${WRAP} mt-10 lg:mt-16`}>
            <OrderBuilder checkout={checkoutOn()} />
          </div>
        </div>

        <Floor id="pricing" tone="paper">
          <div className={WRAP}>
            <Head title="A website is two payments" sub="Half to start, half when it's completed" />
            <Grow className="mt-10 lg:mt-16">
              <TwoHalves half={price(quoted.website / 2)} />
            </Grow>
            <div className="mt-12 lg:mt-16">
              <PayLine />
            </div>
            <h3 className="mt-20 text-[30px] leading-9 tracking-[-0.02em] lg:mt-32 lg:text-[44px] lg:leading-[49px]">Do you need the rush?</h3>
            <div className="mt-8 lg:mt-12">
              <DraftOrRush />
            </div>
            <p className="mt-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-2 text-[16px] leading-6 text-muted">
              <span className="max-w-[60ch]">
                Neither is a finished website. {scopeNote} {refunds.website} {refunds.rush}
              </span>
              <TextLink href="/services">What every website does</TextLink>
            </p>
          </div>
        </Floor>

        <Floor id="which-search">
          <div className={WRAP}>
            <Head title="Which search service?" sub="It depends on your website" />
            <dl className="mt-10 border-t border-ink/20 lg:mt-16">
              {which.map((w) => (
                <div key={w.if} className="grid gap-x-10 gap-y-1 border-b border-ink/20 py-6 md:grid-cols-[1.2fr_1fr_120px] md:items-baseline lg:py-8">
                  <dt className="text-[17px] leading-7 text-muted">{w.if}</dt>
                  <dd className="text-[24px] leading-8 tracking-[-0.015em]">{w.then}</dd>
                  <dd className="text-[17px] leading-7 tabular-nums md:text-right">{w.cost}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6">
              <TextLink href="/search">What each one covers</TextLink>
            </p>
          </div>
        </Floor>

        <Retainer />

        <Faq items={questions} tone="night" />
        <Close title="Still working it out?" sub="Tell me the budget and the problem">
          <div className="grid gap-3 sm:max-w-[300px]">
            <Button href={contact.calUrl} className="w-full">
              Book a 15-minute call
            </Button>
            <Button href={`https://wa.me/${contact.whatsapp}`} variant="secondary" className="w-full">
              Ask on WhatsApp
            </Button>
          </div>
        </Close>
      </main>
      <Footer />
    </>
  );
}
