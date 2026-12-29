import type { Metadata } from "next";
import { About } from "@/components/about";
import { Flow } from "@/components/flow";
import { Footer } from "@/components/footer";
import { OrderBuilder } from "@/components/order-builder";
import { AiBand, Included } from "@/components/home-sections";
import { Drawing, SiteScreen } from "@/components/scenes";
import { SiteStack } from "@/components/site-stack";
import { SiteHeader } from "@/components/site-header";
import { Close, Faq, GAP, Head, Steps, TextLink, WRAP } from "@/components/ui";
import { contact, faqsIn, quoted, services, servicesFaq, site, social, stepsIn } from "@/content/site";
import { usd } from "@/lib/basket";
import { offersJsonLd, pageMeta } from "@/lib/meta";
import { shownCurrency } from "@/lib/shown-currency";
import { checkoutOn } from "@/lib/stripe";

export const metadata: Metadata = pageMeta({
  title: "AEO and SEO websites for US businesses",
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

// The three kinds of business in the moving picture.
const flows = [
  {
    name: "Main street",
    asks: [["Who fixes burst pipes?", "ChatGPT"], ["Plumber near me", "Google"], ["Plumber open now", "Google Maps"], ["Best plumber in Austin", "Gemini"]] as [string, string][],
    outs: [["New call", "8:04 PM"], ["Estimate request", "8:31 PM"], ["Visit booked", "Tomorrow, 9 AM"]] as [string, string][],
    screen: <SiteScreen biz="Your Plumbing Co." nav={["Repairs", "Drains", "Heaters"]} tag="Plumbing · Austin, TX" title="Burst pipe? We're on our way" ctas={["Call now", "Get an estimate"]} tone="bg-[radial-gradient(90%_130%_at_85%_10%,#3f63d6,#16234f_45%,#0c0f1a_80%)]" />,
  },
  {
    name: "Ecommerce",
    asks: [["Best coffee beans?", "ChatGPT"], ["Coffee subscription", "Google"], ["Gift for a coffee lover", "Gemini"], ["Fresh roasted coffee", "Google"]] as [string, string][],
    outs: [["New order", "2 bags"], ["New subscriber", "Every 2 weeks"], ["Gift card sold", "To a friend"]] as [string, string][],
    screen: <SiteScreen biz="Your Coffee Co." nav={["Beans", "Gear", "Gifts"]} tag="Roasted to order" title="Fresh coffee, to your door" ctas={["Shop now", "Subscribe"]} tone="bg-[radial-gradient(90%_130%_at_85%_10%,#b0552f,#46200f_45%,#140d0a_80%)]" />,
  },
  {
    name: "Startups",
    asks: [["Easiest payroll app?", "ChatGPT"], ["Small team payroll", "Google"], ["Compare payroll tools", "Perplexity"], ["Payroll with Slack", "Google"]] as [string, string][],
    outs: [["Demo booked", "Thursday, 2 PM"], ["New signup", "Team of 12"], ["Investor email", "Reply today"]] as [string, string][],
    screen: <SiteScreen biz="Your Startup" nav={["Product", "Customers", "Docs"]} tag="Payroll software" title="Payroll in two clicks" ctas={["Get a demo", "Pricing"]} tone="bg-[radial-gradient(90%_130%_at_85%_10%,#2b8a86,#0f3a3d_45%,#0b1213_80%)]" />,
  },
];

// Opens with the menu, ready to order; then how it works, the work, and what a website does.
export default async function HomePage() {
  const currency = await shownCurrency();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />
      <main className="overflow-x-clip">
        <div className={`${WRAP} flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pt-8 lg:pt-12`}>
          <h1 className="rise">
            <span className="block text-[15px] text-muted">AEO and SEO websites for {currency === "gbp" ? "UK" : "US"} businesses</span>{" "}
            <span className="mt-3 block text-balance text-[34px] leading-[40px] tracking-[-0.02em] sm:text-[48px] sm:leading-[56px]">
              Websites that make you money <span className="block text-muted">Pick one, say yes</span>
            </span>
          </h1>
          <TextLink href={contact.calUrl}>Book a 15-minute call</TextLink>
        </div>
        <div id="pricing" className={`${WRAP} rise mt-8 [animation-delay:160ms] lg:mt-12`}>
          <OrderBuilder checkout={checkoutOn()} />
        </div>

        <section id="how-it-works" className={`${WRAP} pt-24 lg:pt-36`}>
          <Head title="Half now, half when it's done" sub="Your homepage in 24 hours" center />
          <Steps items={stepsIn(currency).map((s) => ({ ...s, art: <Drawing name={s.art} className="mx-auto h-20 text-ink md:h-28" /> }))} />
        </section>

        <section id="work" className={`${WRAP} ${GAP}`}>
          <Head title="Live and working" sub="Websites I've designed" link={<TextLink href="/work">See all work</TextLink>} />
          <SiteStack />
        </section>

        <Included>
          <Flow sets={flows} label="what customers ask Google and AI assistants leads to your website, and your website to calls, bookings and orders" />
        </Included>
        <AiBand />
        <About className={GAP} />
        <Faq items={faqsIn(currency).filter((f) => !servicesFaq(f.q))} />
        <Close />
      </main>
      <Footer />
    </>
  );
}
