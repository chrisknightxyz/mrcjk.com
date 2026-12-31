import type { Metadata } from "next";
import { Button } from "@/components/button";
import { Close } from "@/components/close";
import { Footer } from "@/components/footer";
import { PillarFloors } from "@/components/pillars";
import { SiteHeader } from "@/components/site-header";
import { Faq, PageTop, TextLink } from "@/components/ui";
import { contact, faqsOn, quoted, services } from "@/content/site";
import { price } from "@/lib/currency";
import { faqJsonLd, graph, pageMeta, serviceJsonLd } from "@/lib/meta";
import { shownCurrency } from "@/lib/shown-currency";

const path = "/services";
const title = "Services and prices";
const description = "Websites, search and AI automation for businesses in the US, UK and Canada. What each one fixes, what you get and what it costs, in US dollars.";
export const metadata: Metadata = pageMeta({ title, description, path });

// All three on one page, a floor each and equal: the problem, what I do, what you get, the price.
export default async function ServicesPage() {
  const questions = faqsOn("services", await shownCurrency());
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph({ path, title, description }, serviceJsonLd(services, path), faqJsonLd(questions)) }} />
      <SiteHeader />
      <main>
        <div className="pb-20 lg:pb-32">
          <PageTop eyebrow="Services" title="Three ways I can help" sub="Take one, or join them up">
            <Button href="/start" arrow>
              Start a project
            </Button>
            <Button href={contact.calUrl} variant="secondary">
              Book a 15-minute call
            </Button>
          </PageTop>
        </div>
        <PillarFloors />
        <Faq items={questions} tone="night" />
        <Close title="Need all three?" sub={`${price(quoted.retainer)} a month, one request at a time`}>
          <div className="grid justify-items-start gap-3 sm:max-w-[300px]">
            <Button href="/start?pick=retainer" arrow className="w-full">
              Start my retainer
            </Button>
            <TextLink href="/pricing#retainer">See how the retainer works</TextLink>
          </div>
        </Close>
      </main>
      <Footer />
    </>
  );
}
