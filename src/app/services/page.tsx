import type { Metadata } from "next";
import { Close } from "@/components/close";
import { Button } from "@/components/button";
import { Floor, Grow } from "@/components/floor";
import { Footer } from "@/components/footer";
import { Included } from "@/components/included";
import { OtherWork } from "@/components/other-work";
import { Pull } from "@/components/pull";
import { Story } from "@/components/story";
import { Tools } from "@/components/tools";
import { WebsiteHero } from "@/components/diner-scenes";
import { SiteHeader } from "@/components/site-header";
import { Faq, Head, PageTop, WRAP } from "@/components/ui";
import { contact, faqsOn, quoted, scopeNote, services } from "@/content/site";
import { price } from "@/lib/currency";
import { faqJsonLd, graph, pageMeta, serviceJsonLd } from "@/lib/meta";
import { shownCurrency } from "@/lib/shown-currency";

const path = "/services";
const title = "Websites, search and AI services";
const description = `Websites designed, written and built by one person, set up for Google and AI. From ${price(quoted.website)}. Search and AI automation too, in the US, UK and Canada.`;
export const metadata: Metadata = pageMeta({ title, description, path });

// The website, shown rather than listed: what it looks like, how people find it, and what it connects to. Then what else is sold.
export default async function ServicesPage() {
  const questions = faqsOn("services", await shownCurrency());
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph({ path, title, description }, serviceJsonLd(services, path), faqJsonLd(questions)) }} />
      <SiteHeader />
      <main>
        <Floor flush className="pb-24 lg:pb-40">
          <PageTop center eyebrow="Services" title="Everything a website needs" sub="In one price">
            <Button href="/start" arrow>
              Build my website
            </Button>
            <Button href={contact.calUrl} variant="secondary">
              Book a 15-minute call
            </Button>
          </PageTop>
          <p className="rise mx-auto mt-5 w-[calc(100%-2.5rem)] text-center text-[16px] leading-6 text-muted [animation-delay:180ms]">
            From {price(quoted.website)}. Half to start, half when it&apos;s completed.
          </p>
          <div className="mx-auto mt-14 w-[calc(100%-2.5rem)] max-w-[1080px] lg:mt-20">
            <Grow>
              <WebsiteHero />
            </Grow>
            <p className="mt-6 text-[13px] leading-5 text-muted max-sm:mt-12">Example</p>
          </div>
        </Floor>

        <Story />

        <Floor id="every-screen">
          <div className={WRAP}>
            <Head center title="Every screen, one design" sub="Pull the edge" />
            <Grow className="mx-auto after-head max-w-[980px]">
              <Pull />
            </Grow>
            <p className="mt-4 text-center text-[13px] leading-5 text-muted">Example</p>
          </div>
        </Floor>

        <Floor id="included" tone="paper">
          <div className={WRAP}>
            <Head title="Every website includes" sub={`All of it, from ${price(quoted.website)}`} />
            <Included />
          </div>
        </Floor>

        <Floor id="integrations">
          <div className={WRAP}>
            <Head center title="Keep the tools you use" sub="Your site connects to them" />
            <Tools />
          </div>
        </Floor>

        <Floor id="search" tone="set" color="#0a0a0b">
          <div className={WRAP}>
            <Head title="Not a website?" sub="I do these too" />
            <OtherWork />
            <p className="mt-10 text-[14px] leading-5 text-muted">{scopeNote}</p>
          </div>
        </Floor>

        <Faq items={questions} />
        <Close />
      </main>
      <Footer />
    </>
  );
}
