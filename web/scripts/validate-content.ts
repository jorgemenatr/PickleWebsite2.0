/**
 * Checks every story under content/ before it can be built or merged.
 * Run with `npm run validate`; `npm run build` runs it first.
 */
import fs from "fs";
import path from "path";
import matter from "gray-matter";

/** The five sections of the Daily Llama (see CLAUDE.md). */
export const GAZETTE_SECTIONS = [
  "News",
  "Investigation",
  "Sighting",
  "Archive",
  "From the desk of",
];

export interface ValidationError {
  file: string;
  field: string;
  message: string;
}

const isBlank = (v: unknown) =>
  v === undefined || v === null || (typeof v === "string" && v.trim() === "");

function dateParses(v: unknown) {
  if (v instanceof Date) return !Number.isNaN(v.getTime());
  return typeof v === "string" && !Number.isNaN(new Date(v).getTime());
}

export function validateContent(
  contentDir: string,
  mascotDir: string
): ValidationError[] {
  const errors: ValidationError[] = [];
  if (!fs.existsSync(contentDir)) return errors;

  // issue number -> order -> files, to find two stories with one placement
  const placements = new Map<number, Map<number, string[]>>();

  for (const type of fs.readdirSync(contentDir).sort()) {
    const typeDir = path.join(contentDir, type);
    if (!fs.statSync(typeDir).isDirectory()) continue;

    for (const name of fs.readdirSync(typeDir).sort()) {
      if (!name.endsWith(".mdx")) continue;
      const file = `${path.basename(contentDir)}/${type}/${name}`;
      const fail = (field: string, message: string) =>
        errors.push({ file, field, message });

      let data: Record<string, unknown>;
      try {
        data = matter(fs.readFileSync(path.join(typeDir, name), "utf8")).data;
      } catch (e) {
        fail("(front matter)", `cannot be read: ${(e as Error).message}`);
        continue;
      }

      for (const f of ["title", "description", "date"]) {
        if (isBlank(data[f])) fail(f, "is required");
      }
      if (!isBlank(data.date) && !dateParses(data.date)) {
        fail("date", `"${String(data.date)}" is not a date`);
      }
      if (data.published !== undefined && typeof data.published !== "boolean") {
        fail("published", "must be true or false");
      }

      if (type !== "gazette") continue;

      for (const f of ["issue", "order", "section"]) {
        if (isBlank(data[f])) fail(f, "is required for a gazette story");
      }
      const issue = data.issue;
      const issueOk = typeof issue === "number" && Number.isInteger(issue) && issue > 0;
      if (!isBlank(issue) && !issueOk) {
        fail("issue", `"${String(issue)}" is not a positive whole number`);
      }
      const order = data.order;
      const orderOk = typeof order === "number" && Number.isInteger(order) && order > 0;
      if (!isBlank(order) && !orderOk) {
        fail("order", `"${String(order)}" is not a positive whole number`);
      }
      if (
        !isBlank(data.section) &&
        !GAZETTE_SECTIONS.includes(data.section as string)
      ) {
        fail(
          "section",
          `"${String(data.section)}" is not one of: ${GAZETTE_SECTIONS.join(", ")}`
        );
      }
      if (!isBlank(data.art)) {
        const art = String(data.art);
        // basename check: the page builds /brand/mascot/${art}, so no paths
        if (art !== path.basename(art) || !fs.existsSync(path.join(mascotDir, art))) {
          fail("art", `"${art}" is not a file in the mascot folder`);
        }
      }
      if (issueOk && orderOk) {
        const byOrder = placements.get(issue) ?? new Map<number, string[]>();
        byOrder.set(order, [...(byOrder.get(order) ?? []), file]);
        placements.set(issue, byOrder);
      }
    }
  }

  for (const [issue, byOrder] of placements) {
    for (const [order, files] of byOrder) {
      if (files.length < 2) continue;
      for (const file of files) {
        errors.push({
          file,
          field: "order",
          message: `${order} is also used in issue ${issue} by ${files
            .filter((f) => f !== file)
            .join(", ")}`,
        });
      }
    }
  }

  return errors;
}

function main() {
  const root = process.cwd();
  const errors = validateContent(
    path.join(root, "content"),
    path.join(root, "public", "brand", "mascot")
  );
  if (errors.length > 0) {
    for (const e of errors) console.error(`${e.file}: ${e.field} ${e.message}`);
    console.error(`\n${errors.length} problem(s) found in content.`);
    process.exit(1);
  }
  console.log("Content OK.");
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  main();
}
