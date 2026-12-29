import type { Metadata } from "next";
import { About } from "@/components/about";
import { Button } from "@/components/button";
import { Clients } from "@/components/clients";
import { Footer } from "@/components/footer";
import { HomeForm } from "@/components/home-form";
import { Included } from "@/components/home-sections";
import { PayLine } from "@/components/pay-line";
import { SectorTabs } from "@/components/sector-tabs";
import { ServiceMenu } from "@/components/service-menu";
import { SiteHeader } from "@/components/site-header";
import { SiteStack } from "@/components/site-stack";
import { GAP, HEAD, Head, TextLink, WRAP } from "@/components/ui";
import { contact, menu, quoted } from "@/content/site";
import { usd } from "@/lib/basket";
import { checkoutOn } from "@/lib/stripe";

export const metadata: Metadata = { title: "Homepage, option 2", robots: { index: false, follow: false } };

// A homepage that opens with the work.
export default function OptionTwo() {
  const checkout = checkoutOn();
  return (
    <>
      <SiteHeader />
      <main className="overflow-x-clip">
        <div className={`${WRAP} pt-10 text-center lg:pt-16`}>
          <h1 className="rise">
            <span className="block text-[15px] text-muted">AEO and SEO websites for US businesses</span>{" "}
            <span className="mt-4 block text-balance text-[36px] leading-[42px] tracking-[-0.02em] sm:text-[60px] sm:leading-[66px]">
              Websites that make you money
            </span>
          </h1>
          <div className="rise mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 [animation-delay:120ms]">
            <Button href="/start" arrow>
              Build my website
            </Button>
            <TextLink href={contact.calUrl}>Book a 15-minute call</TextLink>
          </div>
        </div>
        <div className={`${WRAP} rise [animation-delay:240ms]`}>
          <SiteStack />
        </div>

        <Clients className="mt-20 lg:mt-32" />
        <About className={GAP} />
        <Included title="Built to be found" />

        <section id="pricing" className={`${WRAP} ${GAP}`}>
          <Head title={`From ${usd(quoted.website)}`} sub="Half now, half when it's completed" link={<TextLink href="/pricing">What you get</TextLink>} />
          <div className="mt-12 lg:mt-16">
            <PayLine />
          </div>
        </section>

        <section id="services" className={`${WRAP} ${GAP}`}>
          <Head title="Already have a website?" sub="Order just what you need" link={<TextLink href="/services">Every service</TextLink>} />
          <ServiceMenu checkout={checkout} only={menu.filter((m) => !m.bundle).map((m) => m.title)} />
        </section>

        <section id="examples" className={`${WRAP} ${GAP}`}>
          <Head title="Yours could be next" sub="Examples by kind of business" />
          <div className="mt-12 lg:mt-16">
            <SectorTabs />
          </div>
        </section>

        <section id="start" className={`${WRAP} mt-24 grid grid-cols-[minmax(0,1fr)] gap-12 border-t border-ink/10 pb-16 pt-16 lg:mt-36 lg:grid-cols-[1fr_1.2fr] lg:gap-20 lg:pb-28 lg:pt-24`}>
          <h2 className={HEAD}>
            Start your website <span className="block text-muted">A few questions, then your price</span>
          </h2>
          <HomeForm checkout={checkout} />
        </section>
      </main>
      <Footer />
    </>
  );
}
