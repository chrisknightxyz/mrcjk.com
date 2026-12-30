import type { Metadata } from "next";
import { Button } from "@/components/button";
import { Catalogue } from "@/components/catalogue";
import { Footer } from "@/components/footer";
import { IntegrationTabs } from "@/components/integration-tabs";
import { ServiceMenu } from "@/components/service-menu";
import { SiteHeader } from "@/components/site-header";
import { Close, Faq, GAP, Head, PageTop, WRAP } from "@/components/ui";
import { contact, faqsIn, services, servicesFaq } from "@/content/site";
import { faqJsonLd, offersJsonLd, pageMeta } from "@/lib/meta";
import { shownCurrency } from "@/lib/shown-currency";
import { checkoutOn } from "@/lib/stripe";

export const metadata: Metadata = pageMeta({
  title: "Services and prices: websites, SEO and AI",
  description: "Websites, SEO and AEO, Google Business Profile, AI and automation for businesses in the US, UK and Canada, with prices.",
  path: "/services",
});

// The menu first, then every service with a basket for anyone who wants several.
export default async function ServicesPage() {
  const currency = await shownCurrency();
  // Checkout shows once every payment setting is there (lib/stripe.ts), read when the site is built; until then an order goes to a request.
  const checkout = checkoutOn();
  const questions = faqsIn(currency).filter((f) => servicesFaq(f.q));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": [offersJsonLd("Services", services), faqJsonLd(questions)] }) }} />
      <SiteHeader />
      <main>
        <PageTop eyebrow="Services" title="Websites, search and AI" sub="Pick one, say yes">
          <Button href="/start" arrow>
            Build my website
          </Button>
          <Button href={contact.calUrl} variant="secondary">
            Book a 15-minute call
          </Button>
        </PageTop>
        <div className={WRAP}>
          <h2 className="sr-only">The menu</h2>
          <ServiceMenu checkout={checkout} className="mt-14 lg:mt-20" />
        </div>

        <section id="services" className={`${WRAP} ${GAP}`}>
          <Head title="Need more than one?" sub="Tick what you want, see the total" />
          <div className="mt-12 lg:mt-16">
            <Catalogue checkout={checkout} />
          </div>
        </section>

        <section id="integrations" className={`${WRAP} ${GAP}`}>
          <Head title="Keep the tools you use" sub="Booking, ordering and payments, connected" />
          <IntegrationTabs />
        </section>

        <Faq items={questions} />
        <Close />
      </main>
      <Footer />
    </>
  );
}
