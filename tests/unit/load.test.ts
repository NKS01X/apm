import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { type TestContext } from "node:test";
import { loadProject } from "../../src/manifest/load.ts";

function manifest(entry = "src/main.ax"): string {
  return `manifest-version = 1
[package]
name = "hello"
version = "0.1.0"
[build]
entry = "${entry}"
`;
}

// base/project is the project; base itself is "outside"
async function setup(t: TestContext, entry?: string) {
  const base = await mkdtemp(path.join(tmpdir(), "apm-"));
  t.after(() => rm(base, { recursive: true, force: true }));
  const root = path.join(base, "project");
  await mkdir(path.join(root, "src"), { recursive: true });
  await writeFile(path.join(root, "axiom.toml"), manifest(entry));
  return { base, root };
}

test("loads a valid project", async (t) => {
  const { root } = await setup(t);
  await writeFile(path.join(root, "src/main.ax"), "");
  const project = await loadProject(root);
  assert.equal(project.entryPath, path.join(project.root, "src", "main.ax"));
  assert.equal(project.manifest.package.name, "hello");
});

test("rejects a missing manifest", async (t) => {
  const { root } = await setup(t);
  await rm(path.join(root, "axiom.toml"));
  await assert.rejects(loadProject(root), /cannot read/);
});

test("rejects a missing entry", async (t) => {
  const { root } = await setup(t);
  await assert.rejects(loadProject(root), /entry not found/);
});

test("rejects a directory as entry", async (t) => {
  const { root } = await setup(t, "src");
  await assert.rejects(loadProject(root), /not a file/);
});

test("rejects an entry outside the root", async (t) => {
  const { base, root } = await setup(t, "../secret.ax");
  await writeFile(path.join(base, "secret.ax"), "");
  await assert.rejects(loadProject(root), /outside the project/);
});

test("rejects a symlink that leaves the root", async (t) => {
  const { base, root } = await setup(t);
  await writeFile(path.join(base, "secret.ax"), "");
  await symlink(path.join(base, "secret.ax"), path.join(root, "src/main.ax"));
  await assert.rejects(loadProject(root), /outside the project/);
});
