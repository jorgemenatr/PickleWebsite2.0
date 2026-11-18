import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  SITE_URL,
  STATIC_ROUTES,
  buildSitemap,
  type SitemapSource,
} from "../../src/lib/seo";
import { realSource } from "../../src/lib/seo-content";
import { getStories } from "../../src/lib/gazette";

const LOCALES = ["en", "es"];

// Fixture: one published story, and a draft that the content functions hide
// the way getAllContent does (published:false is filtered out before we see it).
function fixtureSource(): SitemapSource {
  const all = [
    { slug: "live-story", date: "2026-09-15", published: true },
    { slug: "draft-story", date: "2026-09-16", published: false },
  ];
  return {
    stories: () => all.filter((s) => s.published).map(({ slug, date }) => ({ slug, date })),
    caseStudies: () => [{ slug: "a-case", date: "2026-01-01" }],
    reports: () => [{ slug: "a-report", date: "2026-02-01" }],
  };
}

test("a published story is listed and a draft is left out", () => {
  const urls = buildSitemap(fixtureSource(), LOCALES).map((e) => e.url);
  assert.ok(urls.includes(`${SITE_URL}/en/gazette/live-story`));
  assert.ok(!urls.some((u) => u.includes("draft-story")));
});

test("every story, case study and report appears in both locales with alternates", () => {
  const entries = buildSitemap(fixtureSource(), LOCALES);
  for (const p of ["gazette/live-story", "proof/a-case", "learn/reports/a-report"]) {
    for (const l of LOCALES) {
      const e = entries.find((x) => x.url === `${SITE_URL}/${l}/${p}`);
      assert.ok(e, `${l}/${p} missing`);
      assert.equal(e.alternates?.languages?.en, `${SITE_URL}/en/${p}`);
      assert.equal(e.alternates?.languages?.es, `${SITE_URL}/es/${p}`);
    }
  }
});

test("static pages are listed in both locales; no sign-in, admin or API urls", () => {
  const urls = buildSitemap(fixtureSource(), LOCALES).map((e) => e.url);
  for (const l of LOCALES) assert.ok(urls.includes(`${SITE_URL}/${l}`));
  for (const bad of ["login", "admin", "profile", "saved", "projects", "thunkbox", "auth", "api", "qualent"]) {
    assert.ok(!urls.some((u) => u.includes(`/${bad}`)), bad);
  }
  assert.equal(new Set(urls).size, urls.length, "no duplicates");
});

test("every static route has a page in src/app/[locale]", () => {
  const root = path.join(__dirname, "../../src/app/[locale]");
  for (const r of STATIC_ROUTES) {
    const file = path.join(root, r, "page.tsx");
    assert.ok(fs.existsSync(file) || r === "", `${r} has no page`);
  }
});

test("the real content: published stories appear, in both locales", () => {
  const urls = buildSitemap(realSource(), LOCALES).map((e) => e.url);
  const stories = getStories();
  assert.ok(stories.length > 0);
  for (const s of stories) {
    for (const l of LOCALES) assert.ok(urls.includes(`${SITE_URL}/${l}/gazette/${s.slug}`));
  }
  assert.ok(!urls.some((u) => u.includes("tecnomundo-website")), "unlisted item left out");
});
