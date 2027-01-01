import type { Metadata } from "next";
import { Close } from "@/components/close";
import { Button } from "@/components/button";
import { Book } from "@/components/book";
import { Drip } from "@/components/drip";
import { Floor, Grow } from "@/components/floor";
import { Footer } from "@/components/footer";
import { Marks } from "@/components/logos";
import { Line } from "@/components/pay-line";
import { jobArt } from "@/components/plumber-scenes";
import { SiteHeader } from "@/components/site-header";
import { PlayOnHover, SiteScreen } from "@/components/site-screen";
import { Turns } from "@/components/turns";
import { Workflow } from "@/components/workflow";
import { Faq, Head, PageTop, TextLink, Tick, WRAP } from "@/components/ui";
import { automationIncludes, automationJobs, caseStudies, faqsOn, quoted, refunds, scopeNote, services, site } from "@/content/site";
import { usd } from "@/lib/basket";
import { faqJsonLd, graph, pageMeta, serviceJsonLd } from "@/lib/meta";
import { price } from "@/lib/currency";
import { shownCurrency } from "@/lib/shown-currency";

const path = "/ai";
const title = "AI automation for your business";
const description = `AI that answers calls, sends estimates and does the admin for businesses in the US, UK and Canada. From ${usd(quoted.automation)} a project, in US dollars.`;
export const metadata: Metadata = pageMeta({ title, description, path });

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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph({ path, title, description }, serviceJsonLd(services.filter((s) => s.id === "automation"), path), faqJsonLd(questions)) }} />
      <SiteHeader quiet />
      <main className="overflow-x-clip">
        <Floor flush tone="paper" color="linear-gradient(200deg, #b9e1f4, #7fc0e4 45%, #4d9bcb)" className="sky">
          <Drip>
            <PageTop eyebrow={`Built by an ${site.role}`} title={<span className="block lg:max-w-[600px]">Let AI do the busywork</span>} sub={`From ${price(quoted.automation)} a project`}>
              <Button href="#book" arrow>
                Book a 15-minute call
              </Button>
            </PageTop>
          </Drip>
        </Floor>

        <Floor id="jobs" tone="paper">
          <div className={WRAP}>
          <Head title="Hand over one job" sub="Or a few" />
          <Turns note="Example: one plumber, one dripping faucet" what="the pictures" className="mt-6 lg:mt-8">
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
          </div>
        </Floor>

        <Floor id="watch">
          <div className={WRAP}>
            <Head title="Watch it do one" sub="You say yes, it does the rest" />
            <div className="after-head">
              <Workflow />
            </div>
          </div>
        </Floor>

        {/* Proof: an AI assistant already live on one of my own products. */}
        <Floor tone="paper">
          <div className={WRAP}>
          <Head center title="See it working" sub="An assistant I built for Private Clubs" />
          <p className="mt-4 text-center">
            <TextLink href="https://www.theprivateclubs.com">Try it</TextLink>
          </p>
          <Grow className="dark after-head mx-auto max-w-[1120px] pb-10">
            <div data-hover>
              <PlayOnHover inView={false} className="relative block aspect-[16/10] w-[94%]">
                <SiteScreen site={caseStudies.find((c) => c.name === "Private Clubs")!} alt="Private Clubs homepage" sizes="(min-width: 1000px) 1060px, 92vw" phoneSizes="(min-width: 640px) 170px, 14vw" />
              </PlayOnHover>
            </div>
          </Grow>
          </div>
        </Floor>

        <Book
          sub="15 minutes, then a fixed price"
          tone="set"
          color="#0b1c38"
          after={
            <div id="pricing" className="mt-14 grid gap-x-16 gap-y-8 lg:mt-20 lg:grid-cols-[auto_1fr]">
              <h3 className="text-[30px] leading-9 tracking-[-0.02em] lg:text-[36px] lg:leading-[45px]">
                From {price(quoted.automation)}
                <span className="block text-muted">One job, done</span>
              </h3>
              <div>
                <ul className="grid gap-x-10 gap-y-3 text-[17px] leading-6 sm:grid-cols-2">
                  {automationIncludes.map((x) => (
                    <li key={x} className="flex gap-3">
                      <Tick /> {x}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-[14px] leading-5 text-muted">{scopeNote} {refunds.other} Paid tools are on your card, with no markup.</p>
              </div>
            </div>
          }
        >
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
