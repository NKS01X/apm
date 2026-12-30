import assert from "node:assert/strict";
import test from "node:test";
import { resolve } from "../../src/resolver/resolve.ts";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const FIXTURES = join(__dirname, "..", "fixtures", "resolver");

test("resolves transitive dependencies in correct order", async () => {
  const result = await resolve(join(FIXTURES, "app"));
  assert.deepEqual(result.map((r) => r.name), ["log", "utils", "app"]);
});

test("detects cycle and reports chain", async () => {
  const cycleDir = join(FIXTURES, "cycle-a");
  await assert.rejects(
    () => resolve(cycleDir),
    /dependency cycle detected: cycle-a \(.*\) → cycle-b \(.*\) → .*cycle-a/
  );
});

test("rejects duplicate package name", async () => {
  const dupDir = join(FIXTURES, "dup-root");
  await assert.rejects(
    () => resolve(dupDir),
    /duplicate package name "dup-child"/
  );
});

test("rejects missing dependency path", async () => {
  const missingDir = join(FIXTURES, "missing-dep");
  await assert.rejects(
    () => resolve(missingDir),
    /dependency "missing" not found/
  );
});

test("rejects missing manifest", async () => {
  const missingManifestDir = join(FIXTURES, "no-manifest");
  await assert.rejects(
    () => resolve(missingManifestDir),
    /missing manifest/
  );
});