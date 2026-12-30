import { About } from "@/components/about";
import { Button } from "@/components/button";
import { Clients } from "@/components/clients";
import { Footer } from "@/components/footer";
import { OrderBuilder } from "@/components/order-builder";
import { AiBand, HowItWorks, Included } from "@/components/home-sections";
import { ExpertWith, GetDiscovered } from "@/components/logos";
import { NameIt } from "@/components/name-it";
import { Settle } from "@/components/settle";
import { SiteStack } from "@/components/site-stack";
import { SiteHeader } from "@/components/site-header";
import { Close, Faq, GAP, Head, TextLink, Tick, WRAP } from "@/components/ui";
import { contact, faqsIn, promises, servicesFaq } from "@/content/site";
import { shownCurrency } from "@/lib/shown-currency";
import { checkoutOn } from "@/lib/stripe";

// Opens with the work; then the menu, ready to order, how it works, and what a website does.
export async function Home() {
  const currency = await shownCurrency();
  return (
    <>
      <SiteHeader />
      <main className="overflow-x-clip">
        <div className={`${WRAP} pt-7 text-center lg:pt-16`}>
          <h1 className="rise">
            <GetDiscovered />{" "}
            <span className="mt-3 block text-balance text-[38px] leading-[43px] tracking-[-0.02em] sm:mt-4 sm:text-[60px] sm:leading-[66px]">Websites that make you money</span>
          </h1>
          <ul className="rise mx-auto mt-5 flex max-w-[640px] flex-wrap justify-center gap-x-5 gap-y-1 text-[16px] leading-6 text-body [animation-delay:60ms]">
              {promises.map((p) => (
                <li key={p} className="flex gap-2">
                  <Tick />
                  {p}
                </li>
              ))}
            </ul>
          <div className="rise mx-auto mt-7 grid max-w-[300px] gap-3 [animation-delay:120ms] sm:mt-8">
            <Button href="/start" arrow>
              Build my website
            </Button>
            <Button href={contact.calUrl} variant="secondary">
              Book a 15-minute call
            </Button>
          </div>
          <ExpertWith className="rise mt-6 [animation-delay:180ms]" />
        </div>
        <section id="work" aria-label="Websites I've designed" className={`${WRAP} rise [animation-delay:240ms]`}>
          <SiteStack />
        </section>

        <section id="pricing" className={`${WRAP} pt-20 lg:pt-36`}>
          <Head title="Pick what you need" sub="See the price as you go" link={<TextLink href="/pricing">What you get</TextLink>} />
          <div className="mt-8 lg:mt-14">
            <OrderBuilder checkout={checkoutOn()} />
          </div>
        </section>

        <HowItWorks />
        <section id="businesses" className={`${WRAP} ${GAP}`}>
          <Head title="Put your name on it" sub="See it before you order" link={<TextLink href="/start?pick=website">Build yours</TextLink>} />
          <div className="mt-8 lg:mt-14">
            <NameIt />
          </div>
        </section>
        <Clients className="mt-24 lg:mt-44" />
        <About className={GAP} />
        <Included />
        <AiBand />
        <Faq items={faqsIn(currency).filter((f) => !servicesFaq(f.q))} />
        <section className={`${WRAP} ${GAP}`}>
          <Settle />
        </section>
        <Close photo />
      </main>
      <Footer />
    </>
  );
}
