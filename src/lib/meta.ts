import type { Metadata } from "next";
import { site, social, type Service } from "@/content/site";

// A page's title, description, canonical and share card in one place, so no page goes without one.
export function pageMeta({ title, description, path, share = title }: { title: string; description: string; path: string; share?: string }): Metadata {
  const images = [{ url: "/og.jpg", width: 1200, height: 630, alt: `${site.brand}: ${site.what}` }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { siteName: site.brand, locale: "en_US", type: "website", url: path, title: share, description, images },
    twitter: { card: "summary_large_image", title: share, description, images: ["/og.jpg"] },
  };
}

// Structured data. The studio, its founder and the website are the same three things on every page, joined by their ids.
const id = (name: string) => `${site.url}/#${name}`;
const ref = (name: string) => ({ "@id": id(name) });
const entities = [
  {
    "@type": "Organization",
    "@id": id("studio"),
    name: site.brand,
    description: site.what,
    url: `${site.url}/`,
    logo: `${site.url}/icon.svg`,
    email: site.email,
    founder: ref("chris"),
    areaServed: site.serves.map((name) => ({ "@type": "Country", name })),
    knowsAbout: ["Web design", "Web development", "Search engine optimization", "Answer engine optimization", "Google Business Profile", "AI automation"],
  },
  {
    "@type": "Person",
    "@id": id("chris"),
    name: site.name,
    jobTitle: site.role,
    worksFor: ref("studio"),
    image: `${site.url}/chris-knight.jpg`,
    sameAs: social.filter((s) => s.url).map((s) => s.url),
  },
  { "@type": "WebSite", "@id": id("website"), name: site.brand, url: `${site.url}/`, inLanguage: "en-US", publisher: ref("studio") },
];

// A page's whole graph, ready to print. `trail`: the pages above it. "<" is escaped so no text can close the script tag.
export function graph(page: { path: string; title: string; description: string; trail?: { name: string; path: string }[] }, ...more: object[]) {
  const url = `${site.url}${page.path}`;
  const home = page.path === "/";
  const crumbs = [{ name: "Home", path: "/" }, ...(page.trail ?? []), { name: page.title, path: page.path }];
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      ...entities,
      { "@type": "WebPage", "@id": url, url, name: page.title, description: page.description, isPartOf: ref("website"), about: ref("studio"), inLanguage: "en-US", ...(!home && { breadcrumb: { "@id": `${url}#trail` } }) },
      ...(home ? [] : [{ "@type": "BreadcrumbList", "@id": `${url}#trail`, itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${site.url}${c.path}` })) }]),
      ...more,
    ],
  }).replace(/</g, "\\u003c");
}

type Faq = { q: string; a: string };
export const faqJsonLd = (faqs: Faq[]) => ({
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

const offer = (s: Service) => ({
  "@type": "Offer",
  priceCurrency: "USD",
  priceSpecification: [
    ...(s.once !== undefined ? [{ "@type": "PriceSpecification", priceCurrency: "USD", ...(s.from ? { minPrice: s.once } : { price: s.once }) }] : []),
    ...(s.monthly !== undefined ? [{ "@type": "UnitPriceSpecification", priceCurrency: "USD", price: s.monthly, unitCode: "MON" }] : []),
  ],
});

// Services with the prices their page shows.
export const serviceJsonLd = (list: Service[], path: string) => ({
  "@type": "ItemList",
  itemListElement: list.map((s, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: { "@type": "Service", name: s.title, description: s.line, url: `${site.url}${path}`, provider: ref("studio"), areaServed: site.serves, offers: offer(s) },
  })),
});

export const articleJsonLd = (a: { title: string; description: string; path: string; updated: string }) => ({
  "@type": "Article",
  headline: a.title,
  description: a.description,
  mainEntityOfPage: `${site.url}${a.path}`,
  datePublished: a.updated,
  dateModified: a.updated,
  author: ref("chris"),
  publisher: ref("studio"),
  inLanguage: "en-US",
});
