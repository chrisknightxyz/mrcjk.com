import type { Metadata } from "next";
import { HomeStart } from "@/components/home-start";
import { contact, mailto, plans, services, site, social } from "@/content/site";
import { gbp } from "@/lib/basket";
import { offersJsonLd, pageMeta } from "@/lib/meta";
import { checkoutOn } from "@/lib/stripe";

const [build, care] = plans;

export const metadata: Metadata = pageMeta({
  title: "Websites for UK local businesses",
  share: "Websites that make you money",
  description: `Your homepage draft within 24 hours. From ${gbp(build.price!)} to finish and launch, then ${gbp(care.price!)} a month. You pay once you've approved the draft.`,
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
      areaServed: { "@type": "Country", name: site.location },
      knowsAbout: ["Web design", "Search engine optimisation", "Answer engine optimisation"],
      hasOfferCatalog: offersJsonLd("Websites", services.filter((s) => s.category === "Website and hosting")),
    },
  ],
};

const tabs = [
  ["Work", "/work"],
  ["Services", "/services"],
  ["AI", "/ai"],
  ["Pricing", "/pricing"],
];
const link = "inline-flex min-h-11 items-center whitespace-nowrap transition-colors hover:text-ink";

// One screen: tabs to the other pages, the name, one line and the start of the form.
// Everything there is to read lives on the pages behind the tabs.
export default function HomePage() {
  return (
    <div data-quiet className="flex min-h-svh flex-col px-5 sm:px-9">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="pt-4 sm:pt-6">
        <nav aria-label="Pages" className="flex justify-center gap-7 text-[15px] text-body sm:gap-10">
          {tabs.map(([label, href]) => (
            <a key={href} href={href} className={link}>
              {label}
            </a>
          ))}
        </nav>
      </header>

      <main className="flex flex-1 flex-col">
        <HomeStart checkout={checkoutOn()}>
          <h1 className="rise">
            <span className="block text-[14px] text-muted sm:text-[15px]">Websites for UK trades, salons, cafés and shops</span>{" "}
            <span aria-hidden="true" className="-mr-[0.06em] mt-4 block font-display text-[clamp(76px,18vw,248px)] font-light leading-[0.95] tracking-[0.06em]">
              MRCJK
            </span>{" "}
            <span className="mt-5 block font-display text-[22px] font-light leading-8 sm:mt-7 sm:text-[26px]">Websites that make you money</span>
          </h1>
        </HomeStart>
      </main>

      <footer className="flex flex-wrap justify-center gap-x-6 pb-3 text-[14px] text-muted sm:justify-between sm:pb-5">
        <a href={contact.calUrl} target="_blank" rel="noopener noreferrer" className={link}>
          Book a call
        </a>
        <span className="flex gap-6">
          <a href={mailto("Hello")} className={link}>
            {site.email}
          </a>
          <a href="/privacy" className={link}>
            Privacy
          </a>
        </span>
      </footer>
    </div>
  );
}
