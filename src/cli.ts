#!/usr/bin/env node
import { help, version } from "./index.ts";

const argument = process.argv[2];
if (argument === "--version") {
  console.log(version);
} else if (argument === undefined || argument === "--help" || argument === "-h") {
  console.log(help);
} else {
  console.error(`apm: command '${argument}' is not implemented. Run apm --help.`);
  process.exitCode = 1;
}
