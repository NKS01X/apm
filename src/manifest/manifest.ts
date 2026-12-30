import { parse } from "smol-toml";

export interface Manifest {
  manifestVersion: 1;
  package: { name: string; version: string };
  build: { entry: string };
  dependencies: Record<string, { path: string }>;
}

const NAME_PATTERN = /^[a-z][a-z0-9-]*$/;
const VERSION_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

function isTable(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  );
}

function checkKeys(table: Record<string, unknown>, allowed: string[], where: string): void {
  /*
   *for checking that there is not random fields
   */
  for (const key of Object.keys(table)) {
    if (!allowed.includes(key)) {
      throw new Error(`unknown field "${key}" in ${where}`);
    }
  }
}

export function parseManifest(text: string): Manifest {
  const raw = parse(text, { integersAsBigInt: true });
  
  checkKeys(raw, ["manifest-version", "package", "build", "dependencies"], "manifest");

  if (raw["manifest-version"] !== 1n) {
    throw new Error("manifest-version must be 1");
  }

  const pkg = raw.package;
  if (!isTable(pkg)) {
    throw new Error("[package] table is required");
  }
  checkKeys(pkg, ["name", "version"], "[package]");

  const { name, version } = pkg;
  if (typeof name !== "string" || !NAME_PATTERN.test(name)) {
    throw new Error("package.name is invalid");
  }
  if (typeof version !== "string" || !VERSION_PATTERN.test(version)) {
    throw new Error("package.version must look like 1.2.3");
  }

  const build = raw.build ?? {};
  if (!isTable(build)) {
    throw new Error("[build] must be a table");
  }
  checkKeys(build, ["entry"], "[build]");

  const entry = build.entry ?? "src/main.ax";
  if (typeof entry !== "string" || entry === "") {
    throw new Error("build.entry must be a non-empty string");
  }

  const deps = raw.dependencies ?? {};
  if (!isTable(deps)) throw new Error("[dependencies] must be a table");

  const dependencies: Manifest["dependencies"] = {};
  for (const [alias, spec] of Object.entries(deps)) {
    if (!NAME_PATTERN.test(alias)) {
      throw new Error(`invalid dependency alias: "${alias}"`);
    }
    if (!isTable(spec)) {
      throw new Error(`dependency "${alias}" must be a table`);
    }

    //to check if only path field is present 
    checkKeys(spec, ["path"], `dependency "${alias}"`);
    const path = spec.path;
    if (typeof path !== "string" || path === "") {
      throw new Error(`dependency "${alias}".path must be a non-empty string`);
    }
    dependencies[alias] = { path };
  }

  return {
    manifestVersion: 1,
    package: { name, version },
    build: { entry },
    dependencies,
  };
}
