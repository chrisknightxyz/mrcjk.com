import { CloseDay } from "@/components/close-day";
import { Button } from "@/components/button";
import { Floor, Grow } from "@/components/floor";
import { Footer } from "@/components/footer";
import { Found } from "@/components/found";
import { AiBand } from "@/components/home-sections";
import { Maker } from "@/components/maker";
import { Journey } from "@/components/journey";
import { SiteHeader } from "@/components/site-header";
import { Faq, HEAD, TextLink, WRAP } from "@/components/ui";
import { contact, faqsOn, quoted } from "@/content/site";
import { usd } from "@/lib/basket";
import { shownCurrency } from "@/lib/shown-currency";

// Nine sections, each with its own background, one point and one action. They start with the work and end with the order.
export async function Home() {
  const currency = await shownCurrency();
  return (
    <>
      <SiteHeader />
      <main className="overflow-x-clip">
        <div className={`${WRAP} pb-20 pt-8 lg:pb-28 lg:pt-14`}>
          <Journey eyebrow="Independent AI product engineering studio">
            <div className="rise [animation-delay:80ms] md:pb-2">
              <p className="text-[17px] leading-6 text-body lg:text-[20px] lg:leading-7">Websites, search and automation for growing businesses, made by one person from first message to launch.</p>
              <div className="mt-6 grid gap-3">
                <Button href="/start" arrow>
                  Start a project
                </Button>
                <Button href={contact.calUrl} variant="secondary">
                  Book a 15-minute call
                </Button>
              </div>
            </div>
          </Journey>
        </div>
        <Floor tone="paper" id="found" className="lg:[&>.floor-pad]:pb-24 lg:[&>.floor-pad]:pt-20">
          <div className={WRAP}>
            <h2 className={HEAD}>Searches in, customers out</h2>
            <p className="mt-3 text-[17px] leading-6 text-muted lg:text-[20px] lg:leading-7">AEO and SEO websites for the US, UK and Canada</p>
            <Grow className="fit mt-6 lg:mt-8">
              <Found />
            </Grow>
          </div>
        </Floor>
        <AiBand />
        <Maker />
        <Floor tone="paper" id="pricing">
          <div className={`${WRAP} text-center`}>
            <h2>
              <span className="block text-[20px] leading-7 text-muted lg:text-[24px] lg:leading-8">Your website, from</span>{" "}
              <span className="block text-[clamp(88px,23vw,280px)] leading-[1.05] tracking-[-0.06em] tabular-nums">{usd(quoted.website)}</span>
            </h2>
            <p className="mx-auto mt-3 max-w-[34ch] text-balance text-[20px] leading-7 lg:text-[24px] lg:leading-8">Up to 5 pages, designed and written for you. Half to start, half when it&apos;s completed.</p>
            <div className="mx-auto mt-8 grid max-w-[300px] justify-items-center gap-3">
              <Button href="/start?pick=website" arrow className="w-full">
                Build my website
              </Button>
              <TextLink href="/pricing#pricing-menu">See every service and price</TextLink>
            </div>
          </div>
          <div className="mt-20 lg:mt-28">
            <Faq bare items={faqsOn("pricing", currency).slice(0, 3)} />
          </div>
        </Floor>
        <CloseDay />
      </main>
      <Footer ask />
    </>
  );
}
