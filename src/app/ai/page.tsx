import type { Metadata } from "next";
import { Book } from "@/components/book";
import { Button } from "@/components/button";
import { Close } from "@/components/close";
import { Computer, Phone } from "@/components/exhibit";
import { Floor, Grow } from "@/components/floor";
import { Footer } from "@/components/footer";
import { Marks } from "@/components/logos";
import { SiteHeader } from "@/components/site-header";
import { Faq, Head, PageTop, TextLink, Tick, WRAP } from "@/components/ui";
import { Workflow } from "@/components/workflow";
import { jobs } from "@/content/jobs";
import { automationIncludes, caseStudies, faqsOn, pillarNames, quoted, refunds, services } from "@/content/site";
import { price } from "@/lib/currency";
import { faqJsonLd, graph, pageMeta, serviceJsonLd } from "@/lib/meta";
import { shownCurrency } from "@/lib/shown-currency";

const path = "/ai";
const title = "AI automation for your business";
const description = `Hand one job to AI: calls, bookings, estimates, invoices, follow-ups, reports, documents or data entry. From ${price(quoted.automation)}, with your yes before anything important.`;
export const metadata: Metadata = pageMeta({ title, description, path });

const lines = [
  { who: "It does this alone", what: "Small, safe and easy to undo.", like: ["Answer a question about hours", "Offer a time that's open", "Send a first reminder"] },
  { who: "It asks you first", what: "Anything that costs money or changes a promise.", like: ["Send a price", "Give a refund", "Reply to a complaint"] },
  { who: "It hands over to a person", what: "When it isn't sure, or when someone asks.", like: ["An emergency", "An upset customer", "A question it can't answer"] },
];

const club = caseStudies.find((c) => c.slug === "private-clubs")!;

// Grow: eight jobs to play through, who decides what, one that's live, then the price and a time to talk.
export default async function AiPage() {
  const questions = faqsOn("ai", await shownCurrency());
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph({ path, title, description }, serviceJsonLd(services.filter((s) => s.id === "automation"), path), faqJsonLd(questions)) }} />
      <SiteHeader />
      <main className="overflow-x-clip">
        <div className="pb-24 lg:pb-36">
          <PageTop eyebrow={`${pillarNames.grow}: AI automation`} title="Hand over the job you like least" sub={`From ${price(quoted.automation)}, start to finish`}>
            <Button href="#book" arrow>
              Book a 15-minute call
            </Button>
          </PageTop>
          <div id="jobs" className={`${WRAP} mt-12 scroll-mt-24 lg:mt-20`}>
            <h2 className="sr-only">Eight jobs AI can take on</h2>
            <Workflow />
          </div>
        </div>

        <Floor id="control" tone="paper">
          <div className={WRAP}>
            <Head title="You draw the lines" sub="And move them whenever you like" />
            <div className="mt-12 grid gap-x-12 gap-y-12 md:grid-cols-3 lg:mt-20">
              {lines.map((l, i) => (
                <section key={l.who} className="border-t-2 border-ink pt-5">
                  {/* The three marks: on its own, waiting, and passed on. */}
                  <svg viewBox="0 0 96 40" aria-hidden="true" className="h-10 text-ink" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="10" cy="20" r="8" fill="currentColor" />
                    {i === 0 && <path d="M26 20h54M71 11l9 9-9 9" />}
                    {i === 1 && <path d="M26 20h22M58 9v22M68 9v22" />}
                    {i === 2 && <path d="M26 20h30M66 13a7 7 0 1 0 14 0 7 7 0 0 0-14 0ZM60 35c0-14 26-14 26 0" />}
                  </svg>
                  <h3 className="mt-6 text-[24px] leading-8 tracking-[-0.02em]">{l.who}</h3>
                  <p className="mt-2 text-[17px] leading-7 text-muted">{l.what}</p>
                  <ul className="mt-6 grid gap-2.5 text-[17px] leading-6">
                    {l.like.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        </Floor>

        {/* One that's live, on one of my own products. */}
        <Floor id="live">
          <div className={`${WRAP} grid items-center gap-x-20 gap-y-12 lg:grid-cols-[1fr_1.6fr]`}>
            <div>
              <Head title="That was a simulation" sub="This one's live" />
              <p className="mt-6 max-w-[40ch] text-[17px] leading-7 text-body">Private Clubs is my own product. Its assistant answers questions in plain words, from the same facts as the directory. Ask it something.</p>
              <div className="mt-6 flex flex-wrap gap-x-8">
                <TextLink href={club.url}>Try the assistant</TextLink>
                <TextLink href={`/work/${club.slug}`}>How it&apos;s made</TextLink>
              </div>
            </div>
            <Grow className="relative pb-[4%] pr-[8%]">
              <div data-hover>
                <Computer site={club} sizes="(min-width: 1024px) 60vw, 95vw" />
              </div>
              <span className="absolute bottom-0 right-0 block w-[20%]">
                <Phone site={club} sizes="(min-width: 1024px) 200px, 22vw" />
              </span>
            </Grow>
          </div>
        </Floor>

        <Book
          sub="15 minutes, then a fixed price"
          tone="paper"
          after={<p className="mt-6 text-[14px] leading-5 text-muted">{refunds.other} Paid tools are on your card, with no markup.</p>}
        >
          <div id="pricing" className="mt-10 grid gap-x-20 gap-y-8 border-t border-ink/20 pt-8 lg:mt-14 lg:grid-cols-[1fr_1.6fr]">
            <p className="text-[44px] leading-[49px] tracking-[-0.03em] tabular-nums lg:text-[56px] lg:leading-[61px]">
              <span className="block text-[17px] leading-6 tracking-normal text-muted">One job, from</span>
              {price(quoted.automation)}
            </p>
            <div>
              <ul className="grid gap-x-10 gap-y-3 text-[17px] leading-6 sm:grid-cols-2">
                {automationIncludes.map((x) => (
                  <li key={x} className="flex gap-3">
                    <Tick /> {x}
                  </li>
                ))}
              </ul>
              <p className="mt-6 flex flex-wrap items-center gap-3 text-[14px] leading-5 text-muted">
                Works with <Marks ids={[...new Set(jobs.flatMap((j) => j.logos))]} /> and most tools with an API
              </p>
            </div>
          </div>
        </Book>

        <Faq items={questions} tone="night" />
        <Close title="Which job would you give away?" sub="Tell me, and I'll tell you if AI can do it">
          <Button href="#book" arrow className="w-full sm:max-w-[300px]">
            Book a 15-minute call
          </Button>
        </Close>
      </main>
      <Footer />
    </>
  );
}
