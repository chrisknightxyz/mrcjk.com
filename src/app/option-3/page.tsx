import type { Metadata } from "next";
import { About } from "@/components/about";
import { Footer } from "@/components/footer";
import { AiBand, HowItWorks, Included } from "@/components/home-sections";
import { OrderBuilder } from "@/components/order-builder";
import { SiteHeader } from "@/components/site-header";
import { SiteStack } from "@/components/site-stack";
import { Close, Faq, GAP, Head, TextLink, WRAP } from "@/components/ui";
import { contact, faqsIn, servicesFaq } from "@/content/site";
import { shownCurrency } from "@/lib/shown-currency";
import { checkoutOn } from "@/lib/stripe";

export const metadata: Metadata = { title: "Homepage, option 3", robots: { index: false, follow: false } };

// A homepage that opens with the menu, ready to order. Kept to compare with the one at "/".
export default async function OptionThree() {
  const currency = await shownCurrency();
  return (
    <>
      <SiteHeader />
      <main className="overflow-x-clip">
        <div className={`${WRAP} flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pt-8 lg:pt-12`}>
          <h1 className="rise">
            <span className="block text-[15px] text-muted">AEO and SEO websites for {currency === "gbp" ? "UK" : "US"} businesses</span>{" "}
            <span className="mt-3 block text-balance text-[34px] leading-[40px] tracking-[-0.02em] sm:text-[48px] sm:leading-[56px]">
              Websites that make you money <span className="block text-muted">Pick one, say yes</span>
            </span>
          </h1>
          <TextLink href={contact.calUrl}>Book a 15-minute call</TextLink>
        </div>
        <div id="pricing" className={`${WRAP} rise mt-8 [animation-delay:160ms] lg:mt-12`}>
          <OrderBuilder checkout={checkoutOn()} />
        </div>

        <HowItWorks currency={currency} />

        <section id="work" className={`${WRAP} ${GAP}`}>
          <Head title="Live and working" sub="Websites I've designed" link={<TextLink href="/work">See all work</TextLink>} />
          <SiteStack />
        </section>

        <Included />
        <AiBand />
        <About className={GAP} />
        <Faq items={faqsIn(currency).filter((f) => !servicesFaq(f.q))} />
        <Close />
      </main>
      <Footer />
    </>
  );
}
