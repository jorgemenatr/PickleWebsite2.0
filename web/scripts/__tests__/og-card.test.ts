import { test } from "node:test";
import assert from "node:assert/strict";
import { cardData, cutTitle } from "../../src/lib/og-card-data";

test("a case study card has the industry and title", () => {
  const card = cardData("case-studies", "buffalo-rail");
  assert.ok(card.title && card.title.length > 0);
  assert.ok(card.industry);
});

test("a case study without an industry has no industry line", () => {
  const card = cardData("case-studies", "x", () => ({ meta: { title: "T" } }));
  assert.equal(card.title, "T");
  assert.equal(card.industry, undefined);
});

test("a report card never shows an industry", () => {
  const card = cardData("reports", "x", () => ({ meta: { title: "R", industry: "Rail" } }));
  assert.equal(card.industry, undefined);
});

test("a title over 120 characters is cut with an ellipsis", () => {
  const long = "a".repeat(130);
  const cut = cutTitle(long);
  assert.equal(cut.length, 118);
  assert.ok(cut.endsWith("…"));
  assert.equal(cutTitle("a".repeat(120)), "a".repeat(120));
});

test("an unknown or draft slug gives the brand line only", () => {
  const card = cardData("reports", "nope", () => null);
  assert.deepEqual(card, {});
});

test("a real report is found and a missing slug is not", () => {
  assert.ok(cardData("reports", "data-readiness").title);
  assert.deepEqual(cardData("reports", "no-such-report-slug"), {});
});
