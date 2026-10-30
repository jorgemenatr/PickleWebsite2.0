import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import os from "os";
import path from "path";
import { validateContent } from "../validate-content";

const good = {
  title: "T",
  description: "D",
  date: "2026-09-15",
  issue: 1,
  order: 1,
  section: "News",
};

function setup(stories: Record<string, Record<string, unknown>>) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "validate-"));
  const mascot = path.join(root, "mascot");
  fs.mkdirSync(mascot);
  fs.writeFileSync(path.join(mascot, "pose-standing.png"), "");
  for (const [rel, fm] of Object.entries(stories)) {
    const file = path.join(root, "content", rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const yaml = Object.entries(fm)
      .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
      .join("\n");
    fs.writeFileSync(file, `---\n${yaml}\n---\n\nBody.\n`);
  }
  return validateContent(path.join(root, "content"), mascot);
}

const only = (errs: ReturnType<typeof setup>) =>
  errs.map((e) => `${e.file} ${e.field}`);

test("a good story passes", () => {
  assert.deepEqual(setup({ "gazette/a.mdx": { ...good, art: "pose-standing.png" } }), []);
});

test("a misspelt art file names the file and field", () => {
  const errs = setup({ "gazette/a.mdx": { ...good, art: "pose-standin.png" } });
  assert.deepEqual(only(errs), ["content/gazette/a.mdx art"]);
});

test("an art path is refused", () => {
  const errs = setup({ "gazette/a.mdx": { ...good, art: "../x.png" } });
  assert.deepEqual(only(errs), ["content/gazette/a.mdx art"]);
});

test("an unknown section fails", () => {
  const errs = setup({ "gazette/a.mdx": { ...good, section: "Opinion" } });
  assert.deepEqual(only(errs), ["content/gazette/a.mdx section"]);
});

test("a missing issue fails", () => {
  const { issue: _issue, ...rest } = good;
  void _issue;
  assert.deepEqual(only(setup({ "gazette/a.mdx": rest })), ["content/gazette/a.mdx issue"]);
});

test("an issue that is not a positive integer fails", () => {
  for (const bad of [0, -1, 1.5, "2"]) {
    const errs = setup({ "gazette/a.mdx": { ...good, issue: bad } });
    assert.deepEqual(only(errs), ["content/gazette/a.mdx issue"], String(bad));
  }
});

test("a duplicate order in one issue fails on both files; another issue is fine", () => {
  const errs = setup({
    "gazette/a.mdx": good,
    "gazette/b.mdx": good,
    "gazette/c.mdx": { ...good, issue: 2 },
  });
  assert.deepEqual(only(errs), [
    "content/gazette/a.mdx order",
    "content/gazette/b.mdx order",
  ]);
});

test("missing title or a bad date fails for any content type", () => {
  const errs = setup({
    "reports/r.mdx": { description: "D", date: "2026-09-15" },
    "case-studies/c.mdx": { title: "T", description: "D", date: "not a date" },
  });
  assert.deepEqual(only(errs), [
    "content/case-studies/c.mdx date",
    "content/reports/r.mdx title",
  ]);
});

test("gazette-only fields are not required of reports", () => {
  assert.deepEqual(
    setup({ "reports/r.mdx": { title: "T", description: "D", date: "2026-09-15" } }),
    []
  );
});
