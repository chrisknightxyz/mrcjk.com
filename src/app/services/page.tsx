import type { Metadata } from "next";
import { Close } from "@/components/close";
import { Button } from "@/components/button";
import { Floor } from "@/components/floor";
import { Footer } from "@/components/footer";
import { IntegrationTabs } from "@/components/integration-tabs";
import { ServiceCards } from "@/components/service-cards";
import { ServiceMenu } from "@/components/service-menu";
import { SiteHeader } from "@/components/site-header";
import { FoundCards } from "@/components/found-cards";
import { Faq, Head, PageTop, WRAP } from "@/components/ui";
import { contact, faqsOn, services } from "@/content/site";
import { faqJsonLd, offersJsonLd, pageMeta } from "@/lib/meta";
import { shownCurrency } from "@/lib/shown-currency";

export const metadata: Metadata = pageMeta({
  title: "Services and prices: websites, SEO and AI",
  description: "Websites, AI automation and a monthly retainer for businesses in the US, UK and Canada, with prices in US dollars.",
  path: "/services",
});

// The three things sold here, then what goes with a website and what suits a site they already have.
export default async function ServicesPage() {
  const questions = faqsOn("services", await shownCurrency());
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": [offersJsonLd("Services", services), faqJsonLd(questions)] }) }} />
      <SiteHeader />
      <main>
        <Floor flush className="pb-24 lg:pb-40">
        <PageTop eyebrow="Services" title="Websites, search and AI" sub="Pick one to start">
          <Button href="/start" arrow>
            Build my website
          </Button>
          <Button href={contact.calUrl} variant="secondary">
            Book a 15-minute call
          </Button>
        </PageTop>
        <div className={WRAP}>
          <h2 className="sr-only">The menu</h2>
          <ServiceCards />
        </div>
        </Floor>

        <Floor id="included" tone="paper">
          <div className={WRAP}>
            <Head title="Built to be found" sub="With every website" />
            <FoundCards />
          </div>
        </Floor>

        <Floor id="search" tone="set" color="#2c0d09">
          <div className={WRAP}>
          <Head title="Already have a website?" sub="Get it found" />
          <ServiceMenu ids={["seo", "profile"]} />
          <p className="mt-6 text-[16px] leading-6 text-muted">Both are included with a new website.</p>
          </div>
        </Floor>

        <Floor id="integrations">
          <div className={WRAP}>
          <Head title="Keep the tools you use" sub="Booking, ordering and payments, connected" />
          <IntegrationTabs />
          </div>
        </Floor>

        <Faq items={questions} />
        <Close />
      </main>
      <Footer />
    </>
  );
}
