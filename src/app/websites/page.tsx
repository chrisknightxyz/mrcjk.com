import type { Metadata } from "next";
import { Button } from "@/components/button";
import { CloseDay } from "@/components/close-day";
import { DraftOrRush } from "@/components/draft-or-rush";
import { WebsiteHero } from "@/components/diner-scenes";
import { Floor, Grow } from "@/components/floor";
import { Footer } from "@/components/footer";
import { Morning } from "@/components/morning";
import { Pull } from "@/components/pull";
import { SiteHeader } from "@/components/site-header";
import { Tools } from "@/components/tools";
import { Faq, Head, PageTop, TextLink, Tick, WRAP } from "@/components/ui";
import { contact, faqsOn, pillarNames, quoted, refunds, services, websiteIncludes } from "@/content/site";
import { price } from "@/lib/currency";
import { faqJsonLd, graph, pageMeta, serviceJsonLd } from "@/lib/meta";
import { shownCurrency } from "@/lib/shown-currency";

const path = "/websites";
const title = "Website design and build";
const description = `Websites designed, written and built by one person, set up for Google and AI. From ${price(quoted.website)}, half to start and half when it's completed.`;
export const metadata: Metadata = pageMeta({ title, description, path });

// Build: what a website looks like, what it does in one morning, every screen, what's in the price and how fast it comes.
export default async function WebsitesPage() {
  const questions = faqsOn("websites", await shownCurrency());
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph({ path, title, description }, serviceJsonLd(services.filter((s) => s.category === pillarNames.build), path), faqJsonLd(questions)) }} />
      <SiteHeader />
      <main className="overflow-x-clip">
        <div className="pb-24 lg:pb-40">
          <PageTop eyebrow={`${pillarNames.build}: websites and digital products`} title="Look like the business you've become" sub={`From ${price(quoted.website)}`}>
            <Button href="/start?pick=website" arrow>
              Build my website
            </Button>
            <Button href={contact.calUrl} variant="secondary">
              Book a 15-minute call
            </Button>
          </PageTop>
          <div className={`${WRAP} mt-14 lg:mt-20`}>
            <Grow>
              <WebsiteHero />
            </Grow>
            <p className="mt-6 text-[13px] leading-5 text-muted max-sm:mt-12">Example</p>
          </div>
        </div>

        <Floor id="morning" tone="paper">
          <div className={WRAP}>
            <Head title="Three minutes, one new customer" sub="What the website is for" />
            <Morning />
          </div>
        </Floor>

        <Floor id="every-screen">
          <div className={WRAP}>
            <Head title="Every screen, one design" sub="Pull the edge" />
            <Grow className="mx-auto mt-10 max-w-[980px] lg:mt-14">
              <Pull />
            </Grow>
            <p className="mt-4 text-center text-[13px] leading-5 text-muted">Example</p>
          </div>
        </Floor>

        <Floor id="included" tone="paper">
          <div className={WRAP}>
            <Head title={`${price(quoted.website)} includes`} sub="More pages get a fixed price first" />
            <ul className="mt-10 grid border-t border-ink/20 md:grid-cols-2 md:gap-x-16 lg:mt-16">
              {websiteIncludes.map((f) => (
                <li key={f} className="flex items-start gap-4 border-b border-ink/20 py-5 text-[20px] leading-7 tracking-[-0.015em]">
                  <Tick />
                  {f}
                </li>
              ))}
            </ul>
            <h3 id="24-hours" className="mt-20 scroll-mt-24 text-[30px] leading-9 tracking-[-0.02em] lg:mt-32 lg:text-[44px] lg:leading-[49px]">
              Two kinds of 24 hours
            </h3>
            <div className="mt-8 lg:mt-12">
              <DraftOrRush />
            </div>
            <p className="mt-6 max-w-[70ch] text-[16px] leading-6 text-muted">
              Neither is a finished website. You get a launch date once you&apos;ve seen the draft. {refunds.rush}
            </p>
          </div>
        </Floor>

        <Floor id="integrations">
          <div className={WRAP}>
            <Head center title="Keep the tools you use" sub="Your website connects to them" />
            <Tools />
            <p className="mt-14 text-center">
              <TextLink href="/work">See websites that are live</TextLink>
            </p>
          </div>
        </Floor>

        <Faq items={questions} />
        <CloseDay />
      </main>
      <Footer />
    </>
  );
}
