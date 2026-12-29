import type { Metadata } from "next";
import Image from "next/image";
import { plans, quoted, services, site, social } from "@/content/site";
import { Band, BandHead, H2, LEAD } from "@/components/band";
import { Button } from "@/components/button";
import { Footer } from "@/components/footer";
import { HomeForm } from "@/components/home-form";
import { SiteHeader } from "@/components/site-header";
import { LogoStrip, WorkPictures } from "@/components/work";
import { offersJsonLd, pageMeta } from "@/lib/meta";
import { checkoutOn } from "@/lib/stripe";
import { usd } from "@/lib/basket";

const [build, care] = plans;

export const metadata: Metadata = pageMeta({
  title: "Websites for businesses worldwide",
  share: "Websites that make you money",
  description: `Your homepage draft within 24 hours. From ${usd(build.price!)} (US dollars), then ${usd(care.price!)} a month. Pay half on approving the draft, half before launch.`,
  path: "/",
});


const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${site.url}/#business`,
      name: site.name,
      url: `${site.url}/`,
      email: site.email,
      sameAs: social.filter((s) => s.url).map((s) => s.url),
      areaServed: site.serves,
      knowsAbout: ["Web design", "Search engine optimisation", "Answer engine optimisation"],
      hasOfferCatalog: offersJsonLd("Websites", services.filter((s) => s.category === "Website and hosting")),
    },
  ],
};

// The five main services, in Chris's order.
const offer = [
  ["Website", `Designed, written and built for you. Hosting and care is ${usd(quoted.care)} a month`, `From ${usd(quoted.website)}`, "/pricing"],
  ["AEO and SEO setup", "Found on Google and recommended by AI assistants", usd(quoted.seoSetup), "/services?add=aeo-and-seo-setup#services"],
  ["Google Business Profile setup", "Details, photos, hours and a review link, done right", usd(quoted.profile), "/services?add=google-business-profile-setup#services"],
  ["AI transformation", "Assistants, automation and training for your team", `From ${usd(quoted.ai)}`, "/ai"],
  ["Automation", "One job done for you: quotes, invoices, chasing or reports", `From ${usd(quoted.automation)}`, "/ai#pricing"],
];

// A quiet homepage: one line about the offer, the work, the request form and the prices.
// How it works, example drafts and common questions are on /pricing.
export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />

      <main>
        <Band className="px-5 pb-20 pt-24 sm:px-8 lg:pb-32 lg:pt-44">
          <h1 className="rise">
            <span className="block text-[14px] text-muted sm:text-[15px]">Websites for businesses worldwide</span>{" "}
            <span className="mt-4 block max-w-[13ch] text-balance font-display text-[44px] font-light leading-[1.05] tracking-[-0.03em] sm:text-[64px] lg:text-[80px]">
              Websites that make you money
            </span>
          </h1>
          <p className={`rise mt-7 max-w-md [animation-delay:120ms] ${LEAD}`}>Your homepage draft within 24 hours. Pay half when you approve it, half before launch.</p>
          <div className="rise mt-8 [animation-delay:240ms]">
            <Button href="/start">Build my website</Button>
          </div>
        </Band>

        <Band id="work" className="px-5 py-14 sm:px-8 lg:py-20">
          <div className="mb-10 flex items-center justify-between gap-4 lg:mb-14">
            <h2 className={H2}>Recent work</h2>
            <Button href="/work" variant="secondary">
              See all
            </Button>
          </div>
          <WorkPictures />
        </Band>

        <LogoStrip link={false} />

        {/* The request form, one question at a time, ending with prices. */}
        <Band id="start" className="grid grid-cols-[minmax(0,1fr)] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1.2fr] lg:gap-20 lg:py-28">
          <div>
            <p className={H2}>Start your website</p>
            <p className={`mt-4 max-w-sm ${LEAD}`}>A few short questions, then your price. About two minutes.</p>
            <div className="mt-10 flex items-center gap-4 max-lg:hidden">
              <Image src="/chris-knight.jpg" alt="" width={1518} height={1012} sizes="150px" className="h-14 w-14 rounded-full object-cover object-[50%_10%]" />
              <p className="text-[15px]">
                Chris Knight
                <span className="block text-muted">Designer and developer</span>
              </p>
            </div>
          </div>
          <HomeForm checkout={checkoutOn()} />
        </Band>

        <Band id="prices">
          <BandHead title="Services and prices" intro="All prices in US dollars (USD). No VAT to add." />
          <ul className="px-5 pb-6 sm:px-8">
            {offer.map(([name, line, price, href]) => (
              <li key={name} className="border-t border-ink/10">
                <a href={href} className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-6 sm:py-7">
                  <span className="text-[18px]">
                    <span className="group-hover:underline group-hover:underline-offset-4">{name}</span>
                    <span className="block text-[15px] text-muted">{line}</span>
                  </span>
                  <span className="font-display text-[24px] font-light tracking-[-0.02em] sm:text-[30px]">{price}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="px-5 pb-16 text-[16px] sm:px-8 lg:pb-24">
            <a href="/services#services" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-muted">
              Every service and price
            </a>
          </div>
        </Band>
      </main>

      <Footer />
    </>
  );
}
