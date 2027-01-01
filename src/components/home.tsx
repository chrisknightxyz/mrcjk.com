import { CloseDay } from "@/components/close-day";
import { Button } from "@/components/button";
import { Floor, Grow } from "@/components/floor";
import { Footer } from "@/components/footer";
import { Found } from "@/components/found";
import { GetDiscovered } from "@/components/logos";
import { Kinds } from "@/components/kinds";
import { Maker } from "@/components/maker";
import { NameIt } from "@/components/name-it";
import { AiBand } from "@/components/receptionist";
import { Opening } from "@/components/opening";
import { Included } from "@/components/included";
import { SiteHeader } from "@/components/site-header";
import { Build } from "@/components/build";
import { Faq, Head, HEAD, TextLink, WRAP } from "@/components/ui";
import { contact, faqsOn, promise, quoted, scopeNote } from "@/content/site";
import { usd } from "@/lib/basket";
import { shownCurrency } from "@/lib/shown-currency";

// Each section has its own background, one point and one action. They start with the work and end with the order.
export async function Home() {
  const currency = await shownCurrency();
  return (
    <>
      <SiteHeader />
      <main className="overflow-x-clip">
        {/* One opening: the promise, then real websites that hold while the page scrolls. */}
        <div className={`${WRAP} relative z-10 pb-14 pt-12 text-center lg:pb-24 lg:pt-24`}>
          <h1 className="rise">
            <GetDiscovered />{" "}
            <span className="mt-6 block text-balance lg:mt-8 text-[44px] leading-[46px] tracking-[-0.03em] sm:text-[60px] sm:leading-[64px] lg:text-[72px] lg:leading-[76px]">Websites that make you money</span>
          </h1>
          <p className="rise mt-6 text-[17px] leading-6 text-body [animation-delay:60ms] lg:text-[20px] lg:leading-7">
            {promise}. From {usd(quoted.website)}.
          </p>
          <div className="rise mx-auto mt-9 grid max-w-[300px] gap-3 sm:flex sm:max-w-none sm:justify-center lg:mt-11 [animation-delay:120ms]">
            <Button href="/start" arrow>
              Build my website
            </Button>
            <Button href={contact.calUrl} variant="secondary">
              Book a 15-minute call
            </Button>
          </div>
        </div>
        <Opening />
        <Floor tone="paper" id="services">
          <Build />
        </Floor>
        <NameIt />
        <Floor id="found" tone="paper">
          <div className={WRAP}>
            <h2 className={HEAD}>Searches in, customers out</h2>
            <p className="mt-3 text-[17px] leading-6 text-muted lg:text-[20px] lg:leading-7">AEO and SEO websites for the US, UK and Canada</p>
            <Grow className="fit mt-6 lg:mt-8">
              <Found />
            </Grow>
          </div>
        </Floor>
        <AiBand />
        <Floor id="kinds">
          <Kinds />
        </Floor>
        <Floor tone="paper" id="included">
          <div className={WRAP}>
            <Head title="Every website includes" sub={`All of it, from ${usd(quoted.website)}`} />
            <Included />
          </div>
        </Floor>
        <Maker />
        <Floor tone="paper" id="pricing">
          <div className={`${WRAP} text-center`}>
            <h2>
              <span className="block text-[20px] leading-7 text-muted lg:text-[24px] lg:leading-8">Your website</span>{" "}
              <span className="block text-[clamp(88px,23vw,280px)] leading-[1.05] tracking-[-0.06em] tabular-nums">
                <span className="block text-[0.26em] leading-none tracking-[-0.04em]">From</span> {usd(quoted.website)}
              </span>
            </h2>
            <p className="mx-auto mt-3 max-w-[34ch] text-balance text-[20px] leading-7 lg:text-[24px] lg:leading-8">Up to 5 pages, designed and written for you. Half to start, half when it&apos;s completed.</p>
            <p className="mt-3 text-[14px] leading-5 text-muted">{scopeNote}</p>
            <div className="mx-auto mt-8 grid max-w-[300px] justify-items-center gap-3">
              <Button href="/start?pick=website" arrow className="w-full">
                Build my website
              </Button>
              <TextLink href="/pricing#pricing-menu">See every service and price</TextLink>
            </div>
          </div>
          <div className="mt-20 lg:mt-28">
            <Faq bare items={faqsOn("home", currency)} />
          </div>
        </Floor>
        <CloseDay />
      </main>
      <Footer ask />
    </>
  );
}
