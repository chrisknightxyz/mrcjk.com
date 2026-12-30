import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/services", "/ai", "/retainer", "/pricing", "/work", "/privacy"].map((path) => ({ url: `${site.url}${path}` }));
}
