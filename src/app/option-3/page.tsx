import type { Metadata } from "next";
import { About } from "@/components/about";
import { Footer } from "@/components/footer";
import { AiBand, Included } from "@/components/home-sections";
import { OrderBuilder } from "@/components/order-builder";
import { Reveal } from "@/components/reveal";
import { Drawing } from "@/components/scenes";
import { SiteHeader } from "@/components/site-header";
import { Close, Faq, GAP, Head, Steps, TextLink, WRAP } from "@/components/ui";
import { WorkTile } from "@/components/work";
import { caseStudies, contact, faqs, servicesFaq, steps } from "@/content/site";
import { checkoutOn } from "@/lib/stripe";

export const metadata: Metadata = { title: "Homepage, option 3", robots: { index: false, follow: false } };

// A homepage that opens with the menu, ready to order.
export default function OptionThree() {
  return (
    <>
      <SiteHeader />
      <main className="overflow-x-clip">
        <div className={`${WRAP} flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pt-8 lg:pt-12`}>
          <h1 className="rise">
            <span className="block text-[15px] text-muted">AEO and SEO websites for US businesses</span>{" "}
            <span className="mt-3 block text-balance text-[34px] leading-[40px] tracking-[-0.02em] sm:text-[48px] sm:leading-[56px]">
              Websites that make you money <span className="block text-muted">Pick one, say yes</span>
            </span>
          </h1>
          <TextLink href={contact.calUrl}>Book a 15-minute call</TextLink>
        </div>
        <div className={`${WRAP} rise mt-8 [animation-delay:160ms] lg:mt-12`}>
          <OrderBuilder checkout={checkoutOn()} />
        </div>

        <section id="how" className={`${WRAP} pt-24 lg:pt-36`}>
          <Head title="Half now, half when it's done" sub="Your homepage in 24 hours" center />
          <Steps items={steps.map((s) => ({ ...s, art: <Drawing name={s.art} className="mx-auto h-20 text-ink md:h-28" /> }))} />
        </section>

        <section id="work" className={`${WRAP} ${GAP}`}>
          <Head title="Live and working" sub="Websites I've designed" link={<TextLink href="/work">See all work</TextLink>} />
          <ul className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:mt-16">
            {caseStudies.slice(0, 2).map((c, i) => (
              <Reveal as="li" key={c.url} delay={i * 80}>
                <WorkTile item={c} wide />
              </Reveal>
            ))}
          </ul>
        </section>

        <Included />
        <AiBand />
        <About className={GAP} />
        <Faq items={faqs.filter((f) => !servicesFaq(f.q))} />
        <Close />
      </main>
      <Footer />
    </>
  );
}
