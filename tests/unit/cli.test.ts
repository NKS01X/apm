import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

function run(...args: string[]) {
  return spawnSync(process.execPath, ["--experimental-strip-types", "src/cli.ts", ...args], { encoding: "utf8" });
}
test("help explains the current scaffold status", () => {
  const result = run("--help");
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Development scaffold/);
});
test("unsupported commands fail without claiming success", () => {
  const result = run("install");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /not implemented/);
});
