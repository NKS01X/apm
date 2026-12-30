import assert from "node:assert/strict";
import test from "node:test";
import { parseManifest } from "../../src/manifest/manifest.ts";

const PKG = `[package]
name = "hello"
version = "0.1.0"
`;
const VALID = `manifest-version = 1\n${PKG}`;

test("parses a minimal manifest and applies the default entry", () => {
  assert.deepEqual(parseManifest(VALID), {
    manifestVersion: 1,
    package: { name: "hello", version: "0.1.0" },
    build: { entry: "src/main.ax" },
    dependencies: {},
  });
});

test("keeps a custom entry", () => {
  const manifest = parseManifest(`${VALID}[build]\nentry = "app.ax"`);
  assert.equal(manifest.build.entry, "app.ax");
});

const invalid: [string, string, RegExp][] = [
  ["malformed TOML", "name = ", /Invalid TOML/],
  ["missing manifest-version", PKG, /manifest-version/],
  ["wrong manifest-version", `manifest-version = 2\n${PKG}`, /manifest-version/],
  ["float manifest-version", `manifest-version = 1.0\n${PKG}`, /manifest-version/],
  ["string manifest-version", `manifest-version = "1"\n${PKG}`, /manifest-version/],
  ["missing package", "manifest-version = 1", /\[package\]/],
  ["package is not a table", "manifest-version = 1\npackage = 5", /\[package\]/],
  ["missing name", VALID.replace('name = "hello"', ""), /package\.name/],
  ["uppercase name", VALID.replace("hello", "Hello"), /package\.name/],
  ["name starts with digit", VALID.replace("hello", "1hello"), /package\.name/],
  ["missing version", VALID.replace('version = "0.1.0"', ""), /package\.version/],
  ["short version", VALID.replace("0.1.0", "0.1"), /package\.version/],
  ["leading zero version", VALID.replace("0.1.0", "01.1.0"), /package\.version/],
  ["build is not a table", `manifest-version = 1\nbuild = "x"\n${PKG}`, /\[build\]/],
  ["entry is not a string", `${VALID}[build]\nentry = 5`, /build\.entry/],
  ["empty entry", `${VALID}[build]\nentry = ""`, /build\.entry/],
  ["unknown top-level field", `manifest-version = 1\nfoo = 1\n${PKG}`, /unknown field "foo"/],
  ["unknown package field", `${VALID}foo = 1`, /unknown field "foo"/],
  ["unknown build field", `${VALID}[build]\nfoo = 1`, /unknown field "foo"/],
];

for (const [label, text, expected] of invalid) {
  test(`rejects ${label}`, () => {
    assert.throws(() => parseManifest(text), expected);
  });
}
