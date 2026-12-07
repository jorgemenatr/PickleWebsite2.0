import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

// Node 20 reached end of life. The build spec in web/ must not pin it.
const SPEC = path.join(__dirname, "../../amplify.yml");

test("web/amplify.yml builds on Node 22, not Node 20", () => {
  const text = fs.readFileSync(SPEC, "utf8");
  assert.match(text, /nvm use 22\b/);
  assert.doesNotMatch(text, /nvm use 20\b/);
});
