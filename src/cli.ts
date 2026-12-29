#!/usr/bin/env node
import { init } from "./commands/init.ts";
import { run } from "./commands/run.ts";
import { help, version } from "./index.ts";

const argument = process.argv[2];
try {
  if (argument === "--version") {
    console.log(version);
  } else if (argument === undefined || argument === "--help" || argument === "-h") {
    console.log(help);
  } else if (argument === "init") {
    if (process.argv.length > 3) throw new Error("init takes no arguments");
    await init(process.cwd());
    console.log("Created axiom.toml");
  } else if (argument === "run") {
    if (process.argv.length > 3) throw new Error("run takes no arguments");
    process.exitCode = await run(process.cwd());
  } else {
    throw new Error(`command '${argument}' is not implemented. Run apm --help.`);
  }
} catch (error) {
  console.error(`apm: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
