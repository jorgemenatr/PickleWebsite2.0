import { getAllContent } from "@/lib/content";
import { getStories } from "@/lib/gazette";
import type { SitemapSource } from "@/lib/seo";

const dated = (items: { slug: string; meta: { date: string } }[]) =>
  items.map((i) => ({ slug: i.slug, date: i.meta.date }));

/** The real content, through the functions that hide drafts and unlisted items. */
export function realSource(): SitemapSource {
  return {
    stories: () => dated(getStories()),
    caseStudies: () => dated(getAllContent("case-studies")),
    reports: () => dated(getAllContent("reports")),
  };
}
