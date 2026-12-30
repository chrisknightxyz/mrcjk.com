import type { Metadata } from "next";
import { Close } from "@/components/close";
import { Button } from "@/components/button";
import { Book } from "@/components/book";
import { Flow } from "@/components/flow";
import { Floor, Grow } from "@/components/floor";
import { Footer } from "@/components/footer";
import { Marks } from "@/components/logos";
import { Line } from "@/components/pay-line";
import { jobArt } from "@/components/plumber-scenes";
import { CallScreen } from "@/components/scenes";
import { SiteHeader } from "@/components/site-header";
import { PlayOnHover, SiteScreen } from "@/components/site-screen";
import { Turns } from "@/components/turns";
import { Faq, Head, PageTop, TextLink, Tick, WRAP } from "@/components/ui";
import { automationIncludes, automationJobs, caseStudies, faqsOn, quoted, refunds, services, site } from "@/content/site";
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
  { when: "Today", what: "15 minutes", note: "Tell me the job" },
  { when: "After the call", what: "A fixed price", note: "With a link to pay" },
  { when: "Then", what: "Built and tested", note: "Connected to your tools" },
  { when: "Handed over", what: "It runs", note: "And it's yours" },
];

// AI for your business: a different buyer from the website, so its own page and its own pitch.
export default async function AiPage() {
  const currency = await shownCurrency();
  const questions = faqsOn("ai", currency);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": [offersJsonLd("AI automation", services.filter((s) => s.id === "automation")), faqJsonLd(questions)] }) }} />
      <SiteHeader quiet />
      <main className="overflow-x-clip">
        <Floor flush className="pb-24 lg:pb-40">
        <PageTop eyebrow={`Built by an ${site.role}`} title="Let AI do the busywork" sub={`From ${price(quoted.automation)} a project`}>
          <Button href="#book" arrow>
            Book a 15-minute call
          </Button>
        </PageTop>
        <div data-main className={`${WRAP} rise mt-10 [animation-delay:240ms]`}>
          <Flow settled sets={flow} label="calls, texts and questions go to an AI assistant, which books appointments, sends estimates and tells you" />
        </div>
        </Floor>

        <Floor id="pricing" tone="paper">
          <div className={WRAP}>
          <Head title="Hand over one job" sub="Or a few" />
          <Turns note="Example: one plumber, one dripping faucet" what="the pictures" className="mt-6 lg:mt-10">
          <ul tabIndex={0} aria-label="Jobs" className="swipe lg:grid-cols-3">
            {automationJobs.map((j, i) => (
              <li key={j.title}>
                {jobArt[i]}
                <div className="mt-5 flex items-center justify-between gap-4">
                  <h3 className="text-[20px] leading-7">{j.title}</h3>
                  <p className="flex shrink-0 gap-2.5">
                    <Marks ids={j.logos} className="h-5 w-5" />
                  </p>
                </div>
                <p className="mt-1 text-[16px] leading-6 text-muted">{j.line}</p>
              </li>
            ))}
          </ul>
          </Turns>
          <div data-main className="dark glint relative mt-14 grid gap-8 rounded-xl bg-stone p-6 text-ink sm:p-8 lg:grid-cols-[auto_1fr_240px] lg:items-center lg:gap-12 lg:p-10">
            <div>
              <h3 className="text-[17px] leading-6">AI automation</h3>
              <p className="mt-3 text-[36px] leading-[45px] tracking-[-0.02em] tabular-nums">
                <span className="text-muted">From</span> {price(quoted.automation)}
              </p>
              <p className="text-[16px] text-muted">A project, in {currencyName[currency]}</p>
            </div>
            <ul className="grid gap-x-8 gap-y-3 text-[16px] leading-6 xl:grid-cols-2">
              {automationIncludes.map((x) => (
                <li key={x} className="flex gap-3">
                  <Tick /> {x}
                </li>
              ))}
            </ul>
            <Button href="#book" variant="secondary" className="w-full">
              Book a 15-minute call
            </Button>
            <p className="border-t border-ink/10 pt-5 text-[14px] leading-5 text-muted lg:col-span-3">{refunds.other} Paid tools are on your card, with no markup.</p>
          </div>
          </div>
        </Floor>

        {/* Proof: an AI assistant already live on one of my own products. */}
        <Floor>
          <div className={WRAP}>
          <Head title="See it working" sub="An assistant I built for Private Clubs" link={<TextLink href="https://www.theprivateclubs.com">Try it</TextLink>} />
          <Grow className="dark mt-12 overflow-hidden rounded-xl bg-[radial-gradient(110%_100%_at_80%_0%,rgb(var(--line)),rgb(var(--stone))_60%)] px-4 pb-16 pt-8 sm:px-16 sm:py-20 lg:mt-14">
            <div data-hover>
              <PlayOnHover inView={false} className="relative block aspect-[16/10] w-[88%]">
                <SiteScreen site={caseStudies.find((c) => c.name === "Private Clubs")!} alt="Private Clubs homepage" sizes="(min-width: 1000px) 920px, 92vw" phoneSizes="(min-width: 640px) 150px, 14vw" />
              </PlayOnHover>
            </div>
          </Grow>
          </div>
        </Floor>

        <Book sub="15 minutes, then a fixed price" tone="set" color="#0b1c38">
          <div className="mt-10 lg:mt-14">
            <Line stops={steps} />
          </div>
        </Book>

        <Faq items={questions} />
        <Close title="Need a website too?" />
      </main>
      <Footer />
    </>
  );
}
