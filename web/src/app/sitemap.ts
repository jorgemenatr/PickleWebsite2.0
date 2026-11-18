import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { buildSitemap } from "@/lib/seo";
import { realSource } from "@/lib/seo-content";

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap(realSource(), routing.locales);
}
