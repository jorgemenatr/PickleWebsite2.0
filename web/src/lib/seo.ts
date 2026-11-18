import type { MetadataRoute } from "next";

export const SITE_URL = "https://www.picklellama.studio";

/**
 * Public pages that exist under src/app/[locale], by hand. Sign-in, admin,
 * profile, saved, projects, thunkbox and the Qualent prospect pages are left
 * out on purpose: they are dead, private or not for search.
 */
export const STATIC_ROUTES = [
  "",
  "about",
  "careers",
  "compass",
  "controversial-opinions",
  "gazette",
  "gazette/archive",
  "gazette/letters",
  "learn",
  "learn/tools",
  "learn/tools/problem-cost",
  "learn/tools/fives",
  "learn/tools/build-vs-buy",
  "pricing",
  "privacy",
  "proof",
  "services",
  "services/problem-identification",
  "services/understanding",
  "services/research",
  "services/implementation",
  "services/partnership",
  "talk",
  "terms",
  "who-we-work-with",
];

type Dated = { slug: string; date: string };

/** What the sitemap reads. Each function must already hide drafts and unlisted items. */
export interface SitemapSource {
  stories: () => Dated[];
  caseStudies: () => Dated[];
  reports: () => Dated[];
}

export function buildSitemap(
  source: SitemapSource,
  locales: readonly string[]
): MetadataRoute.Sitemap {
  const pages: { path: string; date?: string }[] = [
    ...STATIC_ROUTES.map((path) => ({ path })),
    ...source.stories().map((s) => ({ path: `gazette/${s.slug}`, date: s.date })),
    ...source.caseStudies().map((s) => ({ path: `proof/${s.slug}`, date: s.date })),
    ...source.reports().map((s) => ({ path: `learn/reports/${s.slug}`, date: s.date })),
  ];
  const href = (locale: string, p: string) =>
    `${SITE_URL}/${locale}${p ? `/${p}` : ""}`;

  return pages.flatMap(({ path, date }) =>
    locales.map((locale) => {
      const parsed = date ? new Date(date) : undefined;
      return {
        url: href(locale, path),
        ...(parsed && !Number.isNaN(parsed.getTime()) ? { lastModified: parsed } : {}),
        alternates: {
          languages: Object.fromEntries(locales.map((l) => [l, href(l, path)])),
        },
      };
    })
  );
}
