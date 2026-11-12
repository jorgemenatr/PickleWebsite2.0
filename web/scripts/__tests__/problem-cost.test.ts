import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseAmount,
  computeProblemCost,
  roundToNearest500,
  EXAMPLE_INPUTS,
} from "../../src/lib/problem-cost";

test("example values give $47,000 and about $23,500", () => {
  const r = computeProblemCost(EXAMPLE_INPUTS);
  assert.equal(r.labour, 35000);
  assert.equal(r.errors, 12000);
  assert.equal(r.total, 47000);
  assert.equal(r.half, 23500);
});

test("half rounds to the nearest $500", () => {
  assert.equal(roundToNearest500(23500), 23500);
  assert.equal(roundToNearest500(23749), 23500);
  assert.equal(roundToNearest500(23750), 24000);
  assert.equal(roundToNearest500(0), 0);
});

test("changing any box changes the result", () => {
  const base = { ...EXAMPLE_INPUTS };
  assert.equal(computeProblemCost({ ...base, people: "3" }).total, 52500 + 12000);
  assert.equal(computeProblemCost({ ...base, errorsPerMonth: "0" }).total, 35000);
  assert.equal(computeProblemCost({ ...base, errorCost: "500" }).total, 35000 + 24000);
});

test("blank or non-numeric counts as 0 and is flagged", () => {
  assert.deepEqual(parseAmount(""), { value: 0, flagged: true });
  assert.deepEqual(parseAmount("abc"), { value: 0, flagged: true });
  assert.deepEqual(parseAmount("-3"), { value: 0, flagged: true });
  assert.deepEqual(parseAmount("12"), { value: 12, flagged: false });
  assert.deepEqual(parseAmount("$1,250.50"), { value: 1250.5, flagged: false });
  const r = computeProblemCost({ ...EXAMPLE_INPUTS, people: "" , hoursPerDay: "x" });
  assert.equal(r.labour, 0);
  assert.equal(r.total, 12000);
  assert.deepEqual(r.flagged.sort(), ["hoursPerDay", "people"]);
});
