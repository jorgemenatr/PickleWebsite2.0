export type ProblemCostKey =
  | "people"
  | "hoursPerDay"
  | "hourlyCost"
  | "daysPerYear"
  | "errorsPerMonth"
  | "errorCost";

export type ProblemCostInputs = Record<ProblemCostKey, string>;

export const EXAMPLE_INPUTS: ProblemCostInputs = {
  people: "2",
  hoursPerDay: "2",
  hourlyCost: "35",
  daysPerYear: "250",
  errorsPerMonth: "4",
  errorCost: "250",
};

export const INPUT_KEYS = Object.keys(EXAMPLE_INPUTS) as ProblemCostKey[];

/** A blank, non-numeric or negative box counts as 0 and is flagged. */
export function parseAmount(raw: string): { value: number; flagged: boolean } {
  const cleaned = raw.trim().replace(/[$,\s]/g, "");
  if (cleaned !== "" && /^\d*\.?\d+$|^\d+\.$/.test(cleaned)) {
    const n = Number(cleaned);
    if (Number.isFinite(n)) return { value: n, flagged: false };
  }
  return { value: 0, flagged: true };
}

export function roundToNearest500(n: number): number {
  return Math.round(n / 500) * 500;
}

export function computeProblemCost(inputs: ProblemCostInputs) {
  const v = {} as Record<ProblemCostKey, number>;
  const flagged: ProblemCostKey[] = [];
  for (const key of INPUT_KEYS) {
    const p = parseAmount(inputs[key]);
    v[key] = p.value;
    if (p.flagged) flagged.push(key);
  }
  const labour = v.people * v.hoursPerDay * v.hourlyCost * v.daysPerYear;
  const errors = v.errorsPerMonth * v.errorCost * 12;
  const total = labour + errors;
  return { values: v, flagged, labour, errors, total, half: roundToNearest500(total / 2) };
}
