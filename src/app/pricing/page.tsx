import type { Metadata } from "next";
import Image from "next/image";
import { Close } from "@/components/close";
import { Book } from "@/components/book";
import { Button } from "@/components/button";
import { Floor, Grow } from "@/components/floor";
import { Footer } from "@/components/footer";
import { OrderBuilder } from "@/components/order-builder";
import { PayLine } from "@/components/pay-line";
import { Retainer } from "@/components/retainer";
import { Pull } from "@/components/pull";
import { SiteHeader } from "@/components/site-header";
import { TwoHalves } from "@/components/two-halves";
import { Faq, Head, PageTop, TextLink, Tick, WRAP } from "@/components/ui";
import { faqsOn, quoted, refunds, services, websiteIncludes } from "@/content/site";
import { priceLabel, startLink, usd } from "@/lib/basket";
import { currencyName, price } from "@/lib/currency";
import { faqJsonLd, offersJsonLd, pageMeta } from "@/lib/meta";
import { shownCurrency } from "@/lib/shown-currency";
import { checkoutOn } from "@/lib/stripe";

export const metadata: Metadata = pageMeta({
  title: "Website pricing for the US, UK and Canada",
  description: `Fixed prices in US dollars. An AEO and SEO optimized website is from ${usd(quoted.website)}. Hosting and maintenance is ${usd(quoted.care)} a month if you want it. Or everything I do for ${usd(quoted.retainer)} a month.`,
  path: "/pricing",
});

// Every price in one place: the website offer in full, the retainer, the single services, and a calendar to book a call.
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
          <Button href="#book" variant="secondary">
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
          <Head title="What you get" sub={`Prices in ${currencyName[currency]}`} />
          <div className="mt-12 grid gap-1 lg:mt-16">
            <div className="dark glint relative grid items-center gap-8 rounded-xl bg-stone p-6 text-ink sm:p-8 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
              <figure data-main>
                <div className="relative aspect-[16/11] overflow-hidden rounded-lg ring-1 ring-ink/15">
                  <Image src="/examples/home-services.webp" alt="Example website for a plumbing company" width={1800} height={3000} sizes="(min-width: 1024px) 640px, 90vw" className="absolute left-0 top-0 h-auto w-full max-w-none" />
                </div>
                <figcaption className="mt-2 text-[13px] leading-5 text-muted">Example</figcaption>
              </figure>
              <div className="grid gap-8">
                <div>
                  <h3 className="text-[24px] leading-8">Website</h3>
                  <p className="mt-6 text-[36px] leading-[45px] tracking-[-0.02em]">
                    <span className="text-muted">From</span> {price(quoted.website)}
                  </p>
                  <p className="text-[16px] text-muted">{price(quoted.website / 2)} to start</p>
                </div>
                <ul className="grid gap-3 text-[16px] leading-6 sm:grid-cols-2">
                  {websiteIncludes.map((f) => (
                    <li key={f} className="flex gap-3">
                      <Tick />
                      {f}
                    </li>
                  ))}
                </ul>
                <div>
                  <Button href={startLink("website")} className="w-full">
                    Build my website
                  </Button>
                  <p className="mt-3 text-[14px] leading-5 text-muted">{refunds.website}</p>
                </div>
              </div>
            </div>
            <div className="grid gap-1 lg:grid-cols-2">
              {services
                .filter((s) => s.add)
                .map((s) => (
                  <div key={s.id} className="flex flex-col rounded-xl bg-stone p-6 sm:p-8">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-[24px] leading-8">
                      <h3>{s.title}</h3>
                      <p className="tabular-nums">
                        {s.once ? "+ " : ""}
                        {priceLabel(s)}
                      </p>
                    </div>
                    <p className="mt-2 text-[16px] leading-6 text-muted">
                      {s.line} {s.id === "rush" ? refunds.rush : "Or host it yourself. Cancel anytime."}
                    </p>
                    <Button href={startLink("website", s.id)} variant="secondary" className="mt-6 self-start">
                      {s.id === "rush" ? "Add the rush" : "Add hosting"}
                    </Button>
                  </div>
                ))}
            </div>
          </div>
          </div>
        </Floor>

        <Floor id="every-screen">
          <div className={WRAP}>
            <Head title="Every screen, one design" sub="Pull the edge" />
            <Grow className="mx-auto mt-8 max-w-[864px] lg:mt-14">
              <p className="mb-3 text-right text-[13px] leading-5 text-muted">Example</p>
              <Pull />
            </Grow>
          </div>
        </Floor>

        <Retainer />

        {/* The whole menu as one order: every service, its logos, and one running total. */}
        <Floor id="pricing-menu" tone="paper">
          <div className={WRAP}>
            <Head title="Pick what you need" sub="See the total" link={<TextLink href="/services">Every service</TextLink>} />
            <div className="mt-10 lg:mt-14">
              <OrderBuilder checkout={checkoutOn()} />
            </div>
          </div>
        </Floor>

        <Book sub="15 minutes with me" />

        <Faq items={questions} />
        <Close />
      </main>
      <Footer />
    </>
  );
}
