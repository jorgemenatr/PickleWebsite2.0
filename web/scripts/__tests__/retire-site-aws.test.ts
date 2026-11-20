import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

// Runs the two bash scripts in infra/scripts against a stub `aws` on PATH.
// The stub keeps a small fake account in a JSON file and logs every call.

const SCRIPTS = path.join(__dirname, "../../../infra/scripts");
const RETIRE = path.join(SCRIPTS, "retire-site-aws-leftovers.sh");
const RESTORE = path.join(SCRIPTS, "restore-site-aws-leftovers.sh");

const STUB = String.raw`#!/usr/bin/env node
const fs = require("fs");
const S = process.env.STUB_STATE;
const a = process.argv.slice(2);
fs.appendFileSync(S + ".log", a.join(" ") + "\n");
if (process.env.FAIL_ON && a.join(" ").startsWith(process.env.FAIL_ON)) process.exit(1);
if (process.env.NOT_FOUND_ON && a.join(" ").startsWith(process.env.NOT_FOUND_ON)) {
  process.stderr.write("An error occurred (NotFoundException) when calling the operation: not found\n");
  process.exit(254);
}
const st = JSON.parse(fs.readFileSync(S, "utf8"));
const save = () => fs.writeFileSync(S, JSON.stringify(st));
const opt = (n) => { const i = a.indexOf("--" + n); return i < 0 ? undefined : a[i + 1]; };
const out = (x) => { process.stdout.write(typeof x === "string" ? x + "\n" : JSON.stringify(x) + "\n"); process.exit(0); };
const fail = () => process.exit(255);
const [svc, cmd] = a;
const bucket = opt("bucket");
const isArc = (b) => b === "picklellama-content-archive";
if (svc === "iam" && cmd === "list-access-keys") out(st.activeKeys.join(" "));
if (svc === "iam") out(st.iamJson);
if (svc === "s3" && cmd === "ls") out("Total Objects: 1\n   Total Size: " + st.sizeBytes);
if (svc === "s3" && cmd === "cp") {
  const [, , src, dst] = a;
  if (dst.startsWith("s3://")) st.arc[dst.replace("s3://picklellama-content-archive/", "")] = fs.readFileSync(src, "utf8");
  else fs.writeFileSync(dst, st.arc[src.replace("s3://picklellama-content-archive/", "")] ?? "null");
  save(); process.exit(0);
}
if (svc === "s3" && cmd === "sync") {
  const [, , src] = a;
  if (src === "s3://picklellama-content") { for (const k of Object.keys(st.objects)) st.arc["content/" + k] = st.objects[k]; }
  else { for (const k of Object.keys(st.arc)) if (k.startsWith("content/")) st.objects[k.slice(8)] = st.arc[k]; }
  save(); process.exit(0);
}
if (svc === "s3api") {
  const buckets = st.buckets;
  if (cmd === "head-bucket") (buckets[bucket] ? out("") : fail());
  if (cmd === "head-object") (st.arc[opt("key")] !== undefined ? out("{}") : fail());
  if (cmd === "create-bucket") { buckets[bucket] = {}; save(); out("{}"); }
  if (cmd === "delete-bucket") { delete buckets[bucket]; save(); out(""); }
  if (cmd.startsWith("put-")) { buckets[bucket][cmd] = true; save(); out(""); }
  if (cmd.startsWith("get-bucket-") || cmd === "get-public-access-block") {
    const s = st.settings[cmd]; (s === undefined ? fail() : out(s));
  }
  if (cmd === "list-object-versions") {
    out({ Versions: Object.keys(st.objects).map((k) => ({ Key: k, VersionId: "v1" })), DeleteMarkers: [] });
  }
  if (cmd === "delete-objects") {
    if (st.denyDelete) out({ Errors: [{ Key: "reports/a.pdf", VersionId: "v1", Code: "AccessDenied", Message: "Access Denied" }] });
    st.objects = {}; save(); out({});
  }
}
if (svc === "sesv2") {
  if (cmd === "list-email-identities") out("picklellama.studio hello@picklellama.studio");
  if (cmd === "get-configuration-set") (st.sesSet ? out({ ReputationOptions: { ReputationMetricsEnabled: true }, SendingOptions: { SendingEnabled: true }, DeliveryOptions: { TlsPolicy: "REQUIRE" } }) : fail());
  if (cmd === "get-configuration-set-event-destinations") out(a.includes("--query") ? (st.dests || []).join(" ") : { EventDestinations: [] });
  if (cmd === "delete-configuration-set") { st.sesSet = false; save(); out(""); }
  if (cmd === "create-configuration-set") { st.sesSet = true; save(); out(""); }
}
if (svc === "cognito-idp") {
  if (cmd === "list-user-pools") out(st.pool ? "pool-1" : "None");
  if (cmd === "describe-user-pool") out(a.includes("--query") ? "None" : { UserPool: { Name: "picklellama-users", UsernameAttributes: ["email"] } });
  if (cmd === "list-user-pool-clients") out(a.join(" ").includes("ClientName==") ? (st.client ? "c2" : "None") : "c1");
  if (cmd === "describe-user-pool-client") out({ UserPoolClient: { ClientName: "picklellama-web-client", CallbackURLs: ["https://picklellama.studio"], SupportedIdentityProviders: ["Google", "COGNITO"] } });
  if (cmd === "list-users") out({ Users: [{ Username: "u1" }, { Username: "u2" }] });
  if (cmd === "delete-user-pool") { st.pool = false; save(); out(""); }
  if (cmd === "create-user-pool") { st.pool = true; save(); out("pool-2"); }
  if (cmd === "create-user-pool-client") {
    const input = JSON.parse(fs.readFileSync(opt("cli-input-json").replace("file://", ""), "utf8"));
    if (input.SupportedIdentityProviders.includes("Google")) { process.stderr.write("InvalidParameterException: Google does not exist\n"); process.exit(254); }
    st.client = true; st.clientIn = input; save(); out("{}");
  }
}
out("");
`;

function fresh(over: Record<string, unknown> = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "retire-aws-"));
  fs.mkdirSync(path.join(dir, "bin"));
  fs.writeFileSync(path.join(dir, "bin/aws"), STUB, { mode: 0o755 });
  const state = path.join(dir, "state.json");
  fs.writeFileSync(
    state,
    JSON.stringify({
      activeKeys: [],
      iamJson: { UserDetailList: [] },
      sizeBytes: 1000,
      buckets: { "picklellama-content": {} },
      objects: { "reports/a.pdf": "A" },
      arc: {},
      sesSet: true,
      pool: true,
      settings: { "get-bucket-versioning": '"Enabled"', "get-bucket-cors": '{"CORSRules":[]}' },
      ...over,
    }),
  );
  const run = (script: string, env: Record<string, string> = {}) =>
    spawnSync("bash", [script], {
      encoding: "utf8",
      env: { ...process.env, PATH: `${dir}/bin:${process.env.PATH}`, STUB_STATE: state, ...env },
    });
  const read = () => JSON.parse(fs.readFileSync(state, "utf8"));
  const calls = () => fs.readFileSync(state + ".log", "utf8").split("\n");
  return { run, read, calls };
}

const mutating = (calls: string[]) =>
  calls.filter((c) => /^(sesv2 delete|s3api delete|cognito-idp delete)/.test(c));

test("refuses while the IAM user has an Active key, and changes nothing", () => {
  const w = fresh({ activeKeys: ["AKIA1"] });
  const r = w.run(RETIRE);
  assert.notEqual(r.status, 0);
  assert.match(r.stdout, /REFUSED.*Active keys/);
  assert.deepEqual(mutating(w.calls()), []);
  assert.equal(w.calls().some((c) => c.startsWith("s3api create-bucket")), false);
});

test("refuses when an IAM policy names the configuration set", () => {
  const w = fresh({ iamJson: { Policy: "arn:aws:ses:ca-central-1:1:configuration-set/picklellama-emails" } });
  const r = w.run(RETIRE);
  assert.notEqual(r.status, 0);
  assert.match(r.stdout, /REFUSED: an IAM policy names picklellama-emails/);
  assert.deepEqual(mutating(w.calls()), []);
});

test("prints the bucket size and refuses above 2 GB", () => {
  const w = fresh({ sizeBytes: 3 * 1024 ** 3 });
  const r = w.run(RETIRE);
  assert.notEqual(r.status, 0);
  assert.match(r.stdout, /Size of picklellama-content.*3221225472 bytes/);
  assert.match(r.stdout, /over 2 GB/);
  assert.deepEqual(mutating(w.calls()), []);
});

test("archives before it deletes, keeps both SES identities, and removes all three", () => {
  const w = fresh();
  const r = w.run(RETIRE);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const calls = w.calls();
  const firstDelete = calls.findIndex((c) => /^(sesv2 delete|s3api delete|cognito-idp delete)/.test(c));
  const manifest = calls.findIndex((c) => c.includes("MANIFEST.json"));
  assert.ok(manifest >= 0 && manifest < firstDelete, "archive manifest written before the first delete");
  const s = w.read();
  assert.equal(s.buckets["picklellama-content"], undefined);
  assert.ok(s.buckets["picklellama-content-archive"]);
  assert.equal(s.sesSet, false);
  assert.equal(s.pool, false);
  assert.equal(s.arc["content/reports/a.pdf"], "A");
  assert.ok(s.arc["cognito/users.json"]);
  assert.ok(s.arc["settings/bucket-versioning.json"]);
  assert.equal(calls.some((c) => /delete-email-identity/.test(c)), false);
});

test("a retire that stopped half way is finished by running it again", () => {
  const w = fresh();
  const first = w.run(RETIRE, { FAIL_ON: "s3api delete-bucket" });
  assert.notEqual(first.status, 0);
  assert.equal(w.read().sesSet, false);
  const second = w.run(RETIRE);
  assert.equal(second.status, 0, second.stdout + second.stderr);
  assert.match(second.stdout, /Already archived/);
  const s = w.read();
  assert.equal(s.buckets["picklellama-content"], undefined);
  assert.equal(s.pool, false);
});

test("an event destination or set that is already gone is skipped, and the retire finishes", () => {
  for (const missing of ["sesv2 delete-configuration-set-event-destination", "sesv2 delete-configuration-set "]) {
    const w = fresh({ dests: ["to-sns"] });
    const r = w.run(RETIRE, { NOT_FOUND_ON: missing });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /already gone/);
    const s = w.read();
    assert.equal(s.buckets["picklellama-content"], undefined);
    assert.equal(s.pool, false);
  }
});

test("any other failure deleting an event destination still stops the script", () => {
  const w = fresh({ dests: ["to-sns"] });
  const r = w.run(RETIRE, { FAIL_ON: "sesv2 delete-configuration-set-event-destination" });
  assert.notEqual(r.status, 0);
  assert.ok(w.read().buckets["picklellama-content"]);
});

test("the undo rebuilds all three, and running it twice changes nothing more", () => {
  const w = fresh();
  assert.equal(w.run(RETIRE).status, 0);
  const u1 = w.run(RESTORE);
  assert.equal(u1.status, 0, u1.stdout + u1.stderr);
  let s = w.read();
  assert.ok(s.buckets["picklellama-content"]);
  assert.equal(s.objects["reports/a.pdf"], "A");
  assert.ok(s.buckets["picklellama-content"]["put-bucket-versioning"]);
  assert.ok(s.buckets["picklellama-content"]["put-bucket-cors"]);
  assert.equal(s.sesSet, true);
  assert.equal(s.pool, true);
  assert.deepEqual(s.clientIn.SupportedIdentityProviders, ["COGNITO"]);
  assert.ok(s.buckets["picklellama-content-archive"], "archive bucket stays");
  const before = w.calls().length;
  const u2 = w.run(RESTORE);
  assert.equal(u2.status, 0, u2.stdout + u2.stderr);
  const added = w.calls().slice(before);
  assert.equal(added.some((c) => /create-bucket|create-configuration-set|create-user-pool/.test(c)), false);
  s = w.read();
  assert.ok(s.buckets["picklellama-content-archive"]);
});

test("the undo finishes the client and bucket settings after a run that stopped part way", () => {
  const w = fresh();
  assert.equal(w.run(RETIRE).status, 0);
  const first = w.run(RESTORE, { FAIL_ON: "cognito-idp create-user-pool-client" });
  assert.notEqual(first.status, 0);
  assert.equal(w.read().pool, true);
  assert.equal(w.read().client, undefined);
  const second = w.run(RESTORE);
  assert.equal(second.status, 0, second.stdout + second.stderr);
  assert.equal(w.read().client, true);
  // and a run that stopped right after create-bucket still gets its settings
  const w2 = fresh();
  assert.equal(w2.run(RETIRE).status, 0);
  assert.notEqual(w2.run(RESTORE, { FAIL_ON: "s3api put-bucket-versioning" }).status, 0);
  assert.equal(w2.run(RESTORE).status, 0);
  assert.ok(w2.read().buckets["picklellama-content"]["put-bucket-versioning"]);
});

test("the retire stops with an error when S3 refuses to delete objects", () => {
  const w = fresh({ denyDelete: true });
  const r = w.run(RETIRE, { TIMEOUT: "1" });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /AccessDenied/);
  assert.equal(w.calls().filter((c) => c.startsWith("s3api delete-objects")).length, 1);
});

test("the undo does nothing when the archive was never finished", () => {
  const w = fresh({ buckets: { "picklellama-content": {} } });
  const r = w.run(RESTORE);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Nothing to restore from/);
  assert.equal(w.calls().some((c) => /create-/.test(c)), false);
});
