import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { type TestContext } from "node:test";
import { init } from "../../src/commands/init.ts";
import { loadProject } from "../../src/manifest/load.ts";

async function setup(t: TestContext, name = "hello") {
  const base = await mkdtemp(path.join(tmpdir(), "apm-"));
  t.after(() => rm(base, { recursive: true, force: true }));
  const root = path.join(base, name);
  await mkdir(root);
  return root;
}

test("creates a loadable project", async (t) => {
  const root = await setup(t);
  await init(root);
  const project = await loadProject(root);
  assert.equal(project.manifest.package.name, "hello");
});

test("fails when run twice", async (t) => {
  const root = await setup(t);
  await init(root);
  await assert.rejects(init(root), /already exists/);
});

test("keeps an existing main.ax", async (t) => {
  const root = await setup(t);
  await mkdir(path.join(root, "src"));
  await writeFile(path.join(root, "src/main.ax"), "mine");
  await init(root);
  assert.equal(await readFile(path.join(root, "src/main.ax"), "utf8"), "mine");
});

test("rejects an invalid folder name without writing", async (t) => {
  const root = await setup(t, "My App");
  await assert.rejects(init(root), /package\.name/);
  await assert.rejects(readFile(path.join(root, "axiom.toml")), /ENOENT/);
});
