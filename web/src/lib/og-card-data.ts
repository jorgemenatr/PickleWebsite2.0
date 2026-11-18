import { getContentBySlug } from "@/lib/content";

export type CardData = { title?: string; industry?: string };

type Lookup = (slug: string) => { meta: { title: string; industry?: string } } | null;

/** Same cut as the gazette image: 120 characters, then "…". */
export function cutTitle(title: string): string {
  return title.length > 120 ? `${title.slice(0, 117)}…` : title;
}

/**
 * What a case study or report share card shows. A slug that is unknown or a
 * draft gives an empty card (brand line only). Unlisted items show, as the page does.
 */
export function cardData(
  type: "case-studies" | "reports",
  slug: string,
  lookup: Lookup = (s) => getContentBySlug(type, s)
): CardData {
  const item = lookup(slug);
  if (!item) return {};
  return {
    title: cutTitle(item.meta.title),
    industry: type === "case-studies" ? item.meta.industry || undefined : undefined,
  };
}
