import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { parseManifest, type Manifest } from "./manifest.ts";

export interface Project {
  root: string;
  entryPath: string;
  manifest: Manifest;
}

export async function loadProject(dir: string): Promise<Project> {
  const root = await realpath(dir);
  const manifestPath = path.join(root, "axiom.toml");

  let text: string;
  try {
    text = await readFile(manifestPath, "utf8");
  } catch (error) {
    throw new Error(`cannot read ${manifestPath}`, { cause: error });
  }
  const manifest = parseManifest(text);

  let entryPath: string;
  try {
    // realpath also follows symlinks
    entryPath = await realpath(path.resolve(root, manifest.build.entry));
  } catch (error) {
    throw new Error(`entry not found: ${manifest.build.entry}`, { cause: error });
  }

  const rel = path.relative(root, entryPath);
  if (rel === ".." || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)) {
    throw new Error(`entry is outside the project: ${manifest.build.entry}`);
  }
  if (!(await stat(entryPath)).isFile()) {
    throw new Error(`entry is not a file: ${manifest.build.entry}`);
  }

  return { root, entryPath, manifest };
}
