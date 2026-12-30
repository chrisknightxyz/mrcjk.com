import type { Metadata } from "next";
import { Button } from "@/components/button";
import { Calendar } from "@/components/cal-modal";
import { Flow } from "@/components/flow";
import { Footer } from "@/components/footer";
import { Reveal } from "@/components/reveal";
import { CallScreen, Drawing } from "@/components/scenes";
import { SiteHeader } from "@/components/site-header";
import { PlayOnHover, SiteScreen } from "@/components/site-screen";
import { Close, Faq, GAP, Head, PageTop, Steps, TextLink, Tick, WRAP } from "@/components/ui";
import { automationIncludes, automationJobs, caseStudies, faqsIn, quoted, refunds, services, site } from "@/content/site";
import { usd } from "@/lib/basket";
import { faqJsonLd, offersJsonLd, pageMeta } from "@/lib/meta";
import { currencyName, price } from "@/lib/currency";
import { shownCurrency } from "@/lib/shown-currency";

export const metadata: Metadata = pageMeta({
  title: "AI automation for your business",
  description: `AI that answers calls, sends estimates and does the admin for businesses in the US, UK and Canada. From ${usd(quoted.automation)} a project, in US dollars. Book a 15-minute call.`,
  path: "/ai",
});

const flow = [
  {
    name: "Receptionist",
    asks: [["Missed call", "7:42 PM"], ["Open Saturday?", "Text"], ["Can I get a price?", "Website chat"], ["Move my appointment", "Phone"]] as [string, string][],
    outs: [["Appointment booked", "Your calendar"], ["Estimate sent", "By email"], ["You're told", "By text"]] as [string, string][],
    screen: <CallScreen />,
  },
];

const steps = [
  { art: "form", title: "Book a call", line: "15 minutes. Tell me the job" },
  { art: "loop", title: "Get a fixed price", line: "With a link to pay" },
  { art: "network", title: "Hand it over", line: "Built, tested and running" },
];

// AI for your business: a different buyer from the website, so its own page and its own pitch.
export default async function AiPage() {
  const currency = await shownCurrency();
  const questions = faqsIn(currency).filter((f) => /automation/i.test(f.q));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": [offersJsonLd("AI automation", services.filter((s) => s.id === "automation")), faqJsonLd(questions)] }) }} />
      <SiteHeader quiet />
      <main className="overflow-x-clip">
        <PageTop eyebrow={`Built by an ${site.role}`} title="Let AI do the busywork" sub={`From ${price(quoted.automation)} a project`}>
          <Button href="#book" arrow>
            Book a 15-minute call
          </Button>
        </PageTop>
        <div data-main className={`${WRAP} rise mt-10 [animation-delay:240ms]`}>
          <Flow settled sets={flow} label="calls, texts and questions go to an AI assistant, which books appointments, sends estimates and tells you" />
        </div>

        <section id="book" className={`${WRAP} ${GAP} scroll-mt-0`}>
          <Head title="Pick a time" sub="15 minutes, then a fixed price" />
          <div className="mt-10 overflow-hidden rounded-xl ring-1 ring-ink/10 lg:mt-14">
            <Calendar />
          </div>
        </section>

        <section id="pricing" className={`${WRAP} ${GAP}`}>
          <Head title="Hand over one job" sub="Or a few" />
          <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[1fr_440px] lg:gap-16">
            <ul className="grid border-t border-ink/10 sm:grid-cols-2 sm:gap-x-8">
              {automationJobs.map((j) => (
                <li key={j.title} className="border-b border-ink/10 py-6 text-[20px] leading-7">
                  {j.title}
                  <span className="block text-[16px] leading-6 text-muted">{j.line}</span>
                </li>
              ))}
            </ul>
            <div className="dark glint relative self-start rounded-xl bg-stone p-6 text-ink sm:p-8">
              <h3 className="text-[24px] leading-8">AI automation</h3>
              <p className="mt-6 text-[36px] leading-[45px] tracking-[-0.02em]">
                <span className="text-muted">From</span> {price(quoted.automation)}
              </p>
              <p className="text-[16px] text-muted">A project, in {currencyName[currency]}</p>
              <ul className="mt-8 space-y-3 text-[16px] leading-6">
                {automationIncludes.map((x) => (
                  <li key={x} className="flex gap-3">
                    <Tick /> {x}
                  </li>
                ))}
              </ul>
              <p className="mt-8 text-[14px] leading-5 text-muted">{refunds.other} Paid tools are on your card, with no markup.</p>
            </div>
          </div>
        </section>

        <section className={`${WRAP} ${GAP}`}>
          <Head title="Three steps" sub="It starts with a call" center />
          <Steps items={steps.map((s) => ({ ...s, art: <Drawing name={s.art} className="mx-auto h-20 text-ink md:h-28" /> }))} />
        </section>

        {/* Proof: an AI assistant already live on one of my own products. */}
        <section className={`${WRAP} ${GAP}`}>
          <Head title="See it working" sub="An assistant I built for Private Clubs" link={<TextLink href="https://www.theprivateclubs.com">Try it</TextLink>} />
          <Reveal className="dark mt-12 overflow-hidden rounded-xl bg-[radial-gradient(110%_100%_at_80%_0%,rgb(var(--line)),rgb(var(--stone))_60%)] px-4 pb-16 pt-8 sm:px-16 sm:py-20 lg:mt-16">
            <div data-hover>
              <PlayOnHover inView={false} className="relative block aspect-[16/10] w-[88%]">
                <SiteScreen site={caseStudies.find((c) => c.name === "Private Clubs")!} alt="Private Clubs homepage" sizes="(min-width: 1000px) 920px, 92vw" phoneSizes="(min-width: 640px) 150px, 14vw" />
              </PlayOnHover>
            </div>
          </Reveal>
        </section>

        <Faq items={questions} />
        <Close title="Need a website too?" sub="It takes two minutes" />
      </main>
      <Footer />
    </>
  );
}
