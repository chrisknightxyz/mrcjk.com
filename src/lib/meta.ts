import type { Metadata } from "next";
import { site, type Service } from "@/content/site";

// A page's title, description, canonical and share card in one place, so no page goes without one.
export function pageMeta({ title, description, path, share = title }: { title: string; description: string; path: string; share?: string }): Metadata {
  const images = [{ url: "/og.jpg", width: 1200, height: 630, alt: "Chris Knight: websites that make you money" }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { siteName: site.name, locale: "en_US", type: "website", url: path, title: share, description, images },
    twitter: { card: "summary_large_image", title: share, description, images: ["/og.jpg"] },
  };
}

type Faq = { q: string; a: string };
export const faqJsonLd = (faqs: Faq[]) => ({
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

// Services with the prices their page shows; work quoted on a call has no price here.
export const offersJsonLd = (name: string, list: Service[]) => ({
  "@type": "OfferCatalog",
  name,
  itemListElement: list.map((s) => ({
    "@type": "Offer",
    itemOffered: { "@type": "Service", name: s.title, description: s.body },
    ...(!s.call && {
      priceCurrency: "USD",
      priceSpecification: [
        ...(s.once !== undefined ? [{ "@type": "PriceSpecification", priceCurrency: "USD", ...(s.from ? { minPrice: s.once } : { price: s.once }) }] : []),
        ...(s.monthly !== undefined ? [{ "@type": "UnitPriceSpecification", priceCurrency: "USD", price: s.monthly, unitCode: "MON" }] : []),
      ],
    }),
  })),
});
