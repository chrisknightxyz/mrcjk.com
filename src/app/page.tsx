import type { Metadata } from "next";
import { About } from "@/components/about";
import { Button } from "@/components/button";
import { Clients } from "@/components/clients";
import { Flow } from "@/components/flow";
import { Footer } from "@/components/footer";
import { HomeForm } from "@/components/home-form";
import { Reveal } from "@/components/reveal";
import { AnswerScene, DesignScene, Drawing, SearchScene, SiteScreen } from "@/components/scenes";
import { SectorTabs } from "@/components/sector-tabs";
import { ServiceMenu } from "@/components/service-menu";
import { SiteHeader } from "@/components/site-header";
import { GAP, HEAD, Head, PageTop, Steps, TextLink, WRAP } from "@/components/ui";
import { WorkTile } from "@/components/work";
import { caseStudies, contact, quoted, services, site, social, steps } from "@/content/site";
import { usd } from "@/lib/basket";
import { offersJsonLd, pageMeta } from "@/lib/meta";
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

const included = [
  { art: <DesignScene />, title: "Design", line: "Up to 5 pages, designed and written for you." },
  { art: <SearchScene />, title: "SEO", line: "Set up for Google search." },
  { art: <AnswerScene />, title: "AEO", line: "Set up for ChatGPT and AI search." },
];

const ai = [
  { art: "calls", title: "Answer every call", line: "An AI receptionist, day and night." },
  { art: "loop", title: "Clear the admin", line: "Estimates, invoices and follow-ups, done." },
  { art: "network", title: "Connect it all", line: "One assistant across your business." },
];

export default function HomePage() {
  const checkout = checkoutOn();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />

      <main className="overflow-x-clip">
        <PageTop eyebrow="AEO and SEO websites for US businesses" title="Websites that make you money" sub="Built to be found on Google and ChatGPT">
          <Button href="/start" arrow>
            Build my website
          </Button>
          <TextLink href={contact.calUrl}>Book a 15-minute call</TextLink>
          <p className="w-full text-[16px] text-muted">
            From {usd(quoted.website)}. Half to start.
          </p>
        </PageTop>
        <div className={`${WRAP} rise mt-14 [animation-delay:240ms] lg:mt-16`}>
          <Flow sets={flows} label="what customers ask Google and AI assistants leads to your website, and your website to calls, bookings and orders" />
        </div>

        <section className={`${WRAP} ${GAP}`}>
          <Head title="Searches in, customers out" sub="All included in your website" />
          <ul className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-3 lg:mt-16">
            {included.map((x, i) => (
              <Reveal as="li" key={x.title} delay={i * 80}>
                {x.art}
                <h3 className="mt-6 text-[20px] leading-7">{x.title}</h3>
                <p className="mt-1 text-[16px] leading-6 text-muted">{x.line}</p>
              </Reveal>
            ))}
          </ul>
        </section>

        <section id="work" className={`${WRAP} ${GAP}`}>
          <Head title="Live and working" sub="Websites I've designed" link={<TextLink href="/work">See all work</TextLink>} />
          <ul className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-3 lg:mt-16">
            {caseStudies.slice(0, 3).map((c, i) => (
              <Reveal as="li" key={c.url} delay={i * 80}>
                <WorkTile item={c} />
              </Reveal>
            ))}
          </ul>
        </section>

        <Clients className="mt-24 lg:mt-36" />

        <section id="services" className={`${WRAP} ${GAP}`}>
          <Head title="Pick one, say yes" sub="Fixed prices in US dollars" link={<TextLink href="/services">Every service</TextLink>} />
          <ServiceMenu checkout={checkout} />
          <p className="mt-6 flex flex-wrap items-center gap-x-3 text-[16px] text-muted">
            Not sure which? <TextLink href={contact.calUrl}>Book a 15-minute call</TextLink>
          </p>
        </section>

        <section id="how" className={`${WRAP} pt-24 lg:pt-36`}>
          <Head title="Half now, half when it's done" sub="Your homepage in 24 hours" center />
          <Steps items={steps.map((s) => ({ ...s, art: <Drawing name={s.art} className="mx-auto h-20 text-ink md:h-28" /> }))} />
        </section>

        <section id="examples" className={`${WRAP} ${GAP}`}>
          <Head title="Be the answer customers get" sub="45% of US consumers asked AI for a local business in the past year" link={<TextLink href="https://www.brightlocal.com/research/local-consumer-review-survey/">BrightLocal, 2026</TextLink>} />
          <div className="mt-12 lg:mt-16">
            <SectorTabs />
          </div>
        </section>

        <section id="ai" className={GAP}>
          <div className={WRAP}>
            <Head title="Let AI do the busywork" sub="You do the work that pays" link={<TextLink href="/ai">See AI services</TextLink>} />
          </div>
          <div className="mt-12 border-y border-ink/10 lg:mt-16">
            <ul className={`${WRAP} grid md:grid-cols-3`}>
              {ai.map((x, i) => (
                <Reveal as="li" key={x.title} delay={i * 120} className="border-ink/10 max-md:border-b max-md:last:border-b-0 md:border-r md:first:border-l">
                  <span className="flex h-44 items-center justify-center md:h-[340px] md:border-b md:border-ink/10">
                    <Drawing name={x.art} className="h-28 text-ink md:h-36" />
                  </span>
                  <span className="block pb-10 md:p-6 lg:p-8">
                    <span className="block text-[24px] leading-8 tracking-[-0.01em]">{x.title}</span>
                    <span className="mt-1 block text-[16px] leading-6 text-muted">{x.line}</span>
                  </span>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        <About className={GAP} />

        {/* The request form, one question at a time, ending with prices. */}
        <section id="start" className={`${WRAP} mt-24 grid grid-cols-[minmax(0,1fr)] gap-12 border-t border-ink/10 pb-16 pt-16 lg:mt-36 lg:grid-cols-[1fr_1.2fr] lg:gap-20 lg:pb-28 lg:pt-24`}>
          <h2 className={HEAD}>
            Start your website <span className="block text-muted">A few questions, then your price</span>
          </h2>
          <HomeForm checkout={checkout} />
        </section>
      </main>

      <Footer />
    </>
  );
}
