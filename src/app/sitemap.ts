import type { MetadataRoute } from "next";
import { guides } from "@/content/guides";
import { caseStudies, site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/websites", "/search", "/ai", "/services", "/pricing", "/work", ...caseStudies.map((c) => `/work/${c.slug}`), "/guides", "/privacy"];
  // Only a guide knows when it last changed, so only guides say.
  return [...pages.map((path) => ({ url: `${site.url}${path}` })), ...guides.map((g) => ({ url: `${site.url}/guides/${g.slug}`, lastModified: g.updated }))];
}
