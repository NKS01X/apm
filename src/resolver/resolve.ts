import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { parseManifest, type Manifest } from "../manifest/manifest.ts";

export interface ResolvedPackage {
  name: string;
  root: string;
  dependencies: Record<string, string>;
}

export async function resolve(rootDir: string): Promise<ResolvedPackage[]> {
  const visiting = new Map<string, string>();
  const done = new Set<string>();
  const output: ResolvedPackage[] = [];
  const seenNames = new Map<string, string>();

  async function visit(dir: string, chain: string[]): Promise<void> {
    try {
      await stat(dir);
    } catch {
      throw new Error(`directory not found: ${dir}`);
    }
    const root = await realpath(dir);

    if (done.has(root)) return;

    if (visiting.has(root)) {
      const cyclePath = [...chain, root].join(" → ");
      throw new Error(`dependency cycle detected: ${cyclePath}`);
    }

    const manifestPath = path.join(root, "axiom.toml");
    let text: string;
    try {
      text = await readFile(manifestPath, "utf8");
    } catch {
      throw new Error(`missing manifest: ${manifestPath}`);
    }
    const manifest = parseManifest(text);

    const existingRoot = seenNames.get(manifest.package.name);
    if (existingRoot && existingRoot !== root) {
      throw new Error(
        `duplicate package name "${manifest.package.name}": ${existingRoot} and ${root}`
      );
    }
    seenNames.set(manifest.package.name, root);

    visiting.set(root, manifest.package.name);
    const newChain = [...chain, `${manifest.package.name} (${root})`];

    for (const [alias, spec] of Object.entries(manifest.dependencies)) {
      const childDir = path.resolve(root, spec.path);
      try {
        await stat(childDir);
      } catch {
        throw new Error(`dependency "${alias}" not found: ${childDir}`);
      }
      await visit(childDir, newChain);
    }

    visiting.delete(root);
    done.add(root);
    output.push({
      name: manifest.package.name,
      root,
      dependencies: Object.fromEntries(
        Object.entries(manifest.dependencies).map(([alias, spec]) => [alias, path.resolve(root, spec.path)])
      ),
    });
  }

  await visit(rootDir, []);
  return output;
}