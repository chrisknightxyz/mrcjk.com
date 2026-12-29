import type { Metadata } from "next";
import Link from "next/link";
import { Doors } from "@/components/doors";
import { Wordmark } from "@/components/shell";
import { build, care, contact, mailto, services, site, social } from "@/content/site";
import { gbp } from "@/lib/basket";
import { offersJsonLd, pageMeta } from "@/lib/meta";

export const metadata: Metadata = {
  ...pageMeta({
    title: "Websites and AI for UK local businesses",
    description: `Websites that make you money, and AI that does the admin. Your homepage draft within 24 hours, then from ${gbp(build.once!)} to finish and launch and ${gbp(care.monthly!)} a month. You pay once you've approved the draft.`,
    path: "/",
    share: "Websites that make you money",
  }),
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": `${site.url}/#business`,
      name: site.name,
      alternateName: "MRCJK",
      url: `${site.url}/`,
      email: site.email,
      sameAs: social.filter((s) => s.url).map((s) => s.url),
      areaServed: { "@type": "Country", name: site.location },
      knowsAbout: ["Web design", "AI for small businesses", "Search engine optimisation", "Answer engine optimisation"],
      hasOfferCatalog: offersJsonLd("Services", services),
    },
  ],
};

// One screen, nothing to scroll: what I do, and four tabs to open.
export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="wrap flex min-h-dvh flex-col">
        <header className="relative z-10 pt-2 sm:pt-4">
          <Wordmark />
        </header>
        <main className="flex flex-1 flex-col justify-between gap-6 pt-[5vh] sm:pt-[6vh]">
          <div className="relative z-10 w-[80vw] lg:w-[44vw]">
            <h1 className="text-balance text-[16px] text-muted">Websites for UK trades, salons, cafés and shops</h1>
            <p className="mt-3 text-[clamp(2.375rem,min(4.6vw,6.6vh),4.75rem)] font-medium leading-[1] tracking-[-0.035em] text-balance">
              Websites that make you money. <span className="text-muted">AI that does the admin.</span>
            </p>
            <div className="mt-[clamp(1.25rem,3.6vh,2rem)] flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/start" className="btn btn-lamp">
                Build my website
              </Link>
              <a href={contact.calUrl} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center">
                Book a call
              </a>
            </div>
          </div>
          <Doors />
        </main>
        <footer className="relative z-10 flex gap-x-6 py-3 text-body">
          <a href={mailto("Hello")} className="inline-flex min-h-11 items-center hover:text-ink">
            {site.email}
          </a>
          <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-ink">
            Privacy
          </Link>
        </footer>
      </div>
    </>
  );
}
