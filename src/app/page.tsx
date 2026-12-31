import type { Metadata } from "next";
import { Home } from "@/components/home";
import { quoted, services, site } from "@/content/site";
import { usd } from "@/lib/basket";
import { graph, pageMeta, serviceJsonLd } from "@/lib/meta";

const title = "Websites, SEO and AI automation";
const description = `${site.brand} is Chris Knight's independent studio. Websites, search and AI automation for growing businesses in the US, UK and Canada. Fixed prices, from ${usd(quoted.profile)}.`;
export const metadata: Metadata = { ...pageMeta({ title, share: "Websites that make you money", description, path: "/" }), title: { absolute: `${site.brand}: ${title} for growing businesses` } };

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph({ path: "/", title, description }, serviceJsonLd(services, "/services")) }} />
      <Home />
    </>
  );
}
