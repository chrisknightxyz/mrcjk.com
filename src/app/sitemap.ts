import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/work", "/services", "/start", "/pricing", "/privacy"].map((path) => ({ url: `${site.url}${path}` }));
}
