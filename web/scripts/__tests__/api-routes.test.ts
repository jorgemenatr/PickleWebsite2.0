import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

// The site has no database. These tests keep it that way: no API route may
// import a database client, the db module and prisma directory must be gone,
// and the package manifest and next config must not bring the old stack back.

const WEB_ROOT = path.join(__dirname, "../..");
const API_DIR = path.join(WEB_ROOT, "src/app/api");
const ROUTE_FILE = /^route\.(ts|tsx|js)$/;

const DB_IMPORT =
  /@\/lib\/db|@prisma\/client|@prisma\/adapter|from ["']pg["']|from ["']prisma/;

const BANNED_PACKAGES = [
  "prisma",
  "@prisma/client",
  "@prisma/adapter-pg",
  "pg",
  "@types/pg",
  "aws-jwt-verify",
  "oidc-client-ts",
  "react-oidc-context",
  "@google/genai",
  "@anthropic-ai/sdk",
  "ai",
];

const BANNED_PACKAGE_PREFIXES = ["@aws-sdk/", "@ai-sdk/"];

// Recursively collect route.ts / route.tsx / route.js files under a directory.
// A missing directory yields an empty list.
function findRouteFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const found: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...findRouteFiles(full));
    } else if (entry.isFile() && ROUTE_FILE.test(entry.name)) {
      found.push(full);
    }
  }
  return found;
}

test("no API route imports a database client", () => {
  const routes = findRouteFiles(API_DIR);
  for (const file of routes) {
    const source = fs.readFileSync(file, "utf8");
    const match = source.match(DB_IMPORT);
    assert.equal(
      match,
      null,
      `${file} imports a database client (matched ${match ? match[0] : ""})`,
    );
  }
});

test("web/src/lib/db.ts and web/prisma do not exist", () => {
  assert.equal(
    fs.existsSync(path.join(WEB_ROOT, "src/lib/db.ts")),
    false,
    "web/src/lib/db.ts still exists",
  );
  assert.equal(
    fs.existsSync(path.join(WEB_ROOT, "prisma")),
    false,
    "web/prisma still exists",
  );
});

test("package.json has no database, auth, or AI SDK dependencies and no prisma in build scripts", () => {
  const pkg = JSON.parse(
    fs.readFileSync(path.join(WEB_ROOT, "package.json"), "utf8"),
  ) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
    scripts?: Record<string, string>;
  };

  const names = [
    ...Object.keys(pkg.dependencies ?? {}),
    ...Object.keys(pkg.devDependencies ?? {}),
  ];

  for (const banned of BANNED_PACKAGES) {
    assert.equal(
      names.includes(banned),
      false,
      `package.json still depends on ${banned}`,
    );
  }
  for (const prefix of BANNED_PACKAGE_PREFIXES) {
    const hit = names.find((n) => n.startsWith(prefix));
    assert.equal(hit, undefined, `package.json still depends on ${hit}`);
  }

  for (const script of ["build", "postinstall"]) {
    const body = pkg.scripts?.[script];
    if (body === undefined) continue;
    assert.equal(
      body.includes("prisma"),
      false,
      `package.json scripts.${script} still references prisma`,
    );
  }
});

test("next.config.ts does not reference the database, S3 secret, or Cognito env", () => {
  const source = fs.readFileSync(path.join(WEB_ROOT, "next.config.ts"), "utf8");
  for (const banned of ["S3_SECRET" + "_ACCESS_KEY", "DATABASE_URL", "COGNITO"]) {
    assert.equal(
      source.includes(banned),
      false,
      `next.config.ts still mentions ${banned}`,
    );
  }
});
