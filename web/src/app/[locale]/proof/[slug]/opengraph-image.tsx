import { routing } from "@/i18n/routing";
import { getAllSlugs } from "@/lib/content";
import { cardData } from "@/lib/og-card-data";
import { renderCard } from "@/lib/og-card";
import { OG_SIZE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "PickleLlama";

export function generateStaticParams() {
  const slugs = getAllSlugs("case-studies");
  return routing.locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  return renderCard(cardData("case-studies", slug));
}
