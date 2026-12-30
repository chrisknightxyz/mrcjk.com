import type { Metadata } from "next";
import { Home } from "@/components/home";
import { quoted, services, site, social } from "@/content/site";
import { usd } from "@/lib/basket";
import { offersJsonLd, pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "AEO and SEO websites for the US, UK and Canada",
  share: "Websites that make you money",
  description: `Websites built to be found on Google and ChatGPT. From ${usd(quoted.website)} (US dollars), then ${usd(quoted.care)} a month. Half to start, half when it's completed.`,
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
      founder: { "@type": "Person", name: site.name, jobTitle: site.role },
      sameAs: social.filter((s) => s.url).map((s) => s.url),
      areaServed: site.serves,
      knowsAbout: ["Web design", "Search engine optimization", "Answer engine optimization", "AI automation"],
      hasOfferCatalog: offersJsonLd("Websites", services.filter((s) => s.category === "Website and hosting")),
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Home />
    </>
  );
}
