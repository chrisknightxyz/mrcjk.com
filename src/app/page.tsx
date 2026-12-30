import type { Metadata } from "next";
import { About } from "@/components/about";
import { Button } from "@/components/button";
import { Clients } from "@/components/clients";
import { Footer } from "@/components/footer";
import { OrderBuilder } from "@/components/order-builder";
import { AiBand, HowItWorks, Included } from "@/components/home-sections";
import { SiteStack } from "@/components/site-stack";
import { SiteHeader } from "@/components/site-header";
import { Close, Faq, GAP, Head, TextLink, WRAP } from "@/components/ui";
import { contact, faqsIn, quoted, services, servicesFaq, site, social } from "@/content/site";
import { usd } from "@/lib/basket";
import { offersJsonLd, pageMeta } from "@/lib/meta";
import { shownCurrency } from "@/lib/shown-currency";
import { checkoutOn } from "@/lib/stripe";

export const metadata: Metadata = pageMeta({
  title: "AEO and SEO websites for the US, UK and Canada",
  share: "Websites that make you money",
  description: `Websites built to be found on Google and ChatGPT. From ${usd(quoted.website)} (US dollars), then ${usd(quoted.care)} a month. Half to start, half when it's completed.`,
  path: "/",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${site.url}/#business`,
      name: site.name,
      url: `${site.url}/`,
      email: site.email,
      founder: { "@type": "Person", name: site.name, jobTitle: site.role },
      sameAs: social.filter((s) => s.url).map((s) => s.url),
      areaServed: site.serves,
      knowsAbout: ["Web design", "Search engine optimization", "Answer engine optimization", "AI automation"],
      hasOfferCatalog: offersJsonLd("Websites", services.filter((s) => s.category === "Website and hosting")),
    },
  ],
};

// Opens with the work; then the menu, ready to order, how it works, and what a website does.
export default async function HomePage() {
  const currency = await shownCurrency();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />
      <main className="overflow-x-clip">
        <div className={`${WRAP} pt-7 text-center lg:pt-16`}>
          <h1 className="rise">
            <span className="block text-[15px] text-muted">AEO and SEO websites for the US, UK and Canada</span>{" "}
            <span className="mt-3 block text-balance text-[38px] leading-[43px] tracking-[-0.02em] sm:mt-4 sm:text-[60px] sm:leading-[66px]">Websites that make you money</span>
          </h1>
          <div className="rise mx-auto mt-7 grid max-w-[300px] gap-3 [animation-delay:120ms] sm:mt-8">
            <Button href="/start" arrow>
              Build my website
            </Button>
            <Button href={contact.calUrl} variant="secondary">
              Book a 15-minute call
            </Button>
          </div>
        </div>
        <section id="work" aria-label="Websites I've designed" className={`${WRAP} rise [animation-delay:240ms]`}>
          <SiteStack />
        </section>

        <section id="pricing" className={`${WRAP} pt-20 lg:pt-36`}>
          <Head title="Pick what you need" sub="See the price as you go" link={<TextLink href="/pricing">What you get</TextLink>} />
          <div className="mt-8 lg:mt-14">
            <OrderBuilder checkout={checkoutOn()} />
          </div>
        </section>

        <HowItWorks currency={currency} />
        <Clients className="mt-24 lg:mt-44" />
        <About className={GAP} />
        <Included />
        <AiBand />
        <Faq items={faqsIn(currency).filter((f) => !servicesFaq(f.q))} />
        <Close />
      </main>
      <Footer />
    </>
  );
}
