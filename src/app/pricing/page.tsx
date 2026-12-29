import type { Metadata } from "next";
import { Button } from "@/components/button";
import { Footer } from "@/components/footer";
import { PayLine } from "@/components/pay-line";
import { Drawing } from "@/components/scenes";
import { ServiceMenu } from "@/components/service-menu";
import { SiteHeader } from "@/components/site-header";
import { OrderButton } from "@/components/order-button";
import { Close, Faq, GAP, Head, PageTop, Steps, TextLink, Tick, WRAP } from "@/components/ui";
import { bundles, contact, faqs, plans, quoted, servicesFaq, steps } from "@/content/site";
import { usd } from "@/lib/basket";
import { faqJsonLd, pageMeta } from "@/lib/meta";
import { checkoutOn } from "@/lib/stripe";

export const metadata: Metadata = pageMeta({
  title: "Website pricing for US businesses",
  description: `Fixed prices in US dollars. An AEO and SEO optimized website is from ${usd(quoted.website)}, then ${usd(quoted.care)} a month for hosting and maintenance. Half to start, half when it's completed.`,
  path: "/pricing",
});

const homeFaqs = faqs.filter((f) => !servicesFaq(f.q));
const packages = ["build", "grow"].map((id) => plans.find((p) => p.id === id)!);
const jsonLd = { "@context": "https://schema.org", "@graph": [faqJsonLd(homeFaqs)] };

// The website offer in full: what it costs, how it's paid, and common questions.
export default function PricingPage() {
  const checkout = checkoutOn();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />
      <main>
        <PageTop eyebrow="Website pricing" title={`Websites from ${usd(quoted.website)}`} sub="Half now, half when it's completed">
          <Button href="/start" arrow>
            Build my website
          </Button>
          <TextLink href={contact.calUrl}>Book a 15-minute call</TextLink>
        </PageTop>
        <div className={`${WRAP} pt-14 lg:pt-20`}>
          <PayLine />
        </div>

        <section id="pricing" className={`${WRAP} ${GAP}`}>
          <Head title="Two ways to start" sub="Prices in US dollars. Cancel anytime." />
          <ul className="mt-12 grid gap-1 lg:mt-16 lg:grid-cols-2">
            {packages.map((p) => {
              const b = bundles.find((x) => x.name === p.name)!;
              return (
                <li key={p.id} className={`relative grid gap-8 rounded-xl bg-stone p-6 sm:grid-cols-2 sm:p-8 ${p.id === "build" ? "dark glint text-ink" : ""}`}>
                  <div className="flex flex-col">
                    <h3 className="text-[24px] leading-8">{p.name}</h3>
                    <p className="mt-1 text-[16px] text-muted">{p.blurb}</p>
                    <p className="mt-8 text-[36px] leading-[45px] tracking-[-0.02em]">
                      <span className="text-muted">From</span> {usd(p.price!)}
                    </p>
                    <p className="text-[16px] text-muted">Then {usd(b.monthly)} a month</p>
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
          <Steps items={steps.map((s) => ({ ...s, art: <Drawing name={s.art} className="mx-auto h-20 text-ink md:h-28" /> }))} />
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
