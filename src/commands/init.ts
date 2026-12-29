import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseManifest } from "../manifest/manifest.ts";

const STARTER = `fn main() {
    print("Hello from Axiom")
}
`;

function alreadyExists(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "EEXIST";
}

export async function init(dir: string): Promise<void> {
  const root = path.resolve(dir);
  const name = path.basename(root);
  const manifest = `manifest-version = 1

[package]
name = ${JSON.stringify(name)}
version = "0.1.0"

[build]
entry = "src/main.ax"
`;
  // validate before touching the disk
  parseManifest(manifest);

  const manifestPath = path.join(root, "axiom.toml");
  try {
    await readFile(manifestPath);
    throw new Error("axiom.toml already exists");
  } catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
  }

  await mkdir(path.join(root, "src"), { recursive: true });
  try {
    await writeFile(path.join(root, "src", "main.ax"), STARTER, { flag: "wx" });
  } catch (error) {
    // keep the user's existing source
    if (!alreadyExists(error)) throw error;
  }
  // written last, so a failed init can be retried
  await writeFile(manifestPath, manifest, { flag: "wx" });
}
