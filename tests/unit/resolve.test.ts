import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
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

async function tempDir(t: TestContext): Promise<string> {
  const dir = await realpath(await mkdtemp(join(tmpdir(), "apm-")));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}

async function pkg(base: string, name: string, deps: string[] = []): Promise<void> {
  await mkdir(join(base, name));
  const lines = deps.map((dep) => `${dep} = { path = "../${dep}" }`).join("\n");
  await writeFile(
    join(base, name, "axiom.toml"),
    `manifest-version = 1\n[package]\nname = "${name}"\nversion = "0.1.0"\n[dependencies]\n${lines}\n`
  );
}

test("rejects missing manifest", async (t) => {
  const dir = await tempDir(t);
  await assert.rejects(resolve(dir), /missing manifest/);
});

test("resolves a shared dependency once", async (t) => {
  const base = await tempDir(t);
  await pkg(base, "d");
  await pkg(base, "b", ["d"]);
  await pkg(base, "c", ["d"]);
  await pkg(base, "a", ["b", "c"]);
  const result = await resolve(join(base, "a"));
  assert.deepEqual(result.map((r) => r.name), ["d", "b", "c", "a"]);
});

test("records the real root of a symlinked dependency", async (t) => {
  const base = await tempDir(t);
  await pkg(base, "real");
  await symlink(join(base, "real"), join(base, "link"));
  await pkg(base, "app", ["link"]);
  const result = await resolve(join(base, "app"));
  assert.equal(result.at(-1)?.dependencies.link, join(base, "real"));
});
