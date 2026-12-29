import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmod, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { type TestContext } from "node:test";
import { init } from "../../src/commands/init.ts";

const cli = path.resolve("src/cli.ts");

async function setup(t: TestContext) {
  const base = await mkdtemp(path.join(tmpdir(), "apm-"));
  t.after(() => rm(base, { recursive: true, force: true }));
  const root = path.join(base, "hello");
  await mkdir(root);
  await init(root);
  // fake compiler: prints its arguments and exits with 3
  const compiler = path.join(base, "fake-axiom");
  await writeFile(compiler, `#!${process.execPath}\nconsole.log(process.argv.slice(2).join(" "));\nprocess.exit(3);\n`);
  await chmod(compiler, 0o755);
  return { root, compiler };
}

function apmRun(root: string, compiler: string) {
  return spawnSync(process.execPath, ["--experimental-strip-types", cli, "run"], {
    cwd: root,
    env: { ...process.env, APM_AXIOM: compiler },
    encoding: "utf8",
  });
}

test("passes the entry to the compiler and keeps its exit code", async (t) => {
  const { root, compiler } = await setup(t);
  const result = apmRun(root, compiler);
  assert.equal(result.status, 3);
  assert.match(result.stdout, /^run .*main\.ax$/m);
});

test("reports a missing compiler", async (t) => {
  const { root } = await setup(t);
  const result = apmRun(root, path.join(root, "nope"));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /cannot start Axiom compiler/);
});
