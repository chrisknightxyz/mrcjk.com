import type { Metadata } from "next";
import { Button } from "@/components/button";
import { Footer } from "@/components/footer";
import { PayLine } from "@/components/pay-line";
import { Drawing } from "@/components/scenes";
import { ServiceMenu } from "@/components/service-menu";
import { SiteHeader } from "@/components/site-header";
import { OrderButton } from "@/components/order-button";
import { Close, Faq, GAP, Head, PageTop, Steps, TextLink, Tick, WRAP } from "@/components/ui";
import { bundles, contact, faqsIn, plans, quoted, quotedIn, servicesFaq, stepsIn } from "@/content/site";
import { price, priceIn, usd } from "@/lib/basket";
import { faqJsonLd, pageMeta } from "@/lib/meta";
import { currencyName } from "@/lib/currency";
import { shownCurrency } from "@/lib/shown-currency";
import { checkoutOn } from "@/lib/stripe";

export const metadata: Metadata = pageMeta({
  title: "Website pricing for the US, UK and Canada",
  description: `Fixed prices in US dollars. An AEO and SEO optimized website is from ${usd(quoted.website)}, then ${usd(quoted.care)} a month for hosting and maintenance. Half to start, half when it's completed.`,
  path: "/pricing",
});

const packages = ["build", "grow"].map((id) => plans.find((p) => p.id === id)!);

// The website offer in full: what it costs, how it's paid, and common questions.
export default async function PricingPage() {
  const currency = await shownCurrency();
  const checkout = checkoutOn();
  const homeFaqs = faqsIn(currency).filter((f) => !servicesFaq(f.q));
  const jsonLd = { "@context": "https://schema.org", "@graph": [faqJsonLd(homeFaqs)] };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />
      <main>
        <PageTop eyebrow="Website pricing" title={`Websites from ${price(quotedIn(currency).website, currency)}`} sub="Half now, half when it's completed">
          <Button href="/start" arrow>
            Build my website
          </Button>
          <Button href={contact.calUrl} variant="secondary">
            Book a 15-minute call
          </Button>
        </PageTop>
        <div className={`${WRAP} pt-14 lg:pt-20`}>
          <PayLine />
        </div>

        <section id="pricing" className={`${WRAP} ${GAP}`}>
          <Head title="Two ways to start" sub={`Prices in ${currencyName[currency]}. Cancel anytime.`} />
          <ul className="mt-12 grid gap-1 lg:mt-16 lg:grid-cols-2">
            {packages.map((p) => {
              const b = bundles.find((x) => x.name === p.name)!;
              const cost = priceIn(b, currency);
              return (
                <li key={p.id} className={`relative grid gap-8 rounded-xl bg-stone p-6 sm:grid-cols-2 sm:p-8 ${p.id === "build" ? "dark glint text-ink" : ""}`}>
                  <div className="flex flex-col">
                    <h3 className="text-[24px] leading-8">{p.name}</h3>
                    <p className="mt-1 text-[16px] text-muted">{p.blurb}</p>
                    <p className="mt-8 text-[36px] leading-[45px] tracking-[-0.02em]">
                      <span className="text-muted">From</span> {price(cost.once!, currency)}
                    </p>
                    <p className="text-[16px] text-muted">Then {price(cost.monthly!, currency)} a month</p>
                    <div className="mt-8 sm:mt-auto sm:pt-10">
                      <OrderButton name={p.name} items={b.includes} bundle={b.id} checkout={checkout} label={p.cta} primary={p.id === "build"} className="w-full" />
                      <p className="mt-3 text-[14px] text-muted">{p.note}</p>
                    </div>
                  </div>
                  <ul className="space-y-3 text-[16px]">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-3">
                        <Tick />
                        {f}
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </section>

        <section id="how-it-works" className={`${WRAP} ${GAP}`}>
          <Head title="Your homepage in 24 hours" sub="Then the rest, page by page" center />
          <Steps items={stepsIn(currency).map((s) => ({ ...s, art: <Drawing name={s.art} className="mx-auto h-20 text-ink md:h-28" /> }))} />
        </section>

        <section id="single" className={`${WRAP} ${GAP}`}>
          <Head title="Already have a website?" sub="Order just what you need" link={<TextLink href="/services">Every service</TextLink>} />
          <ServiceMenu checkout={checkout} only={["SEO and AEO", "Google Business Profile", "AI plan", "AI automation", "AI transformation"]} />
        </section>

        <Faq items={homeFaqs} />
        <Close />
      </main>
      <Footer />
    </>
  );
}
