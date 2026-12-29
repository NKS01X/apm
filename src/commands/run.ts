import { runAxiom } from "../compiler/axiom.ts";
import { loadProject } from "../manifest/load.ts";

export async function run(dir: string): Promise<number> {
  const project = await loadProject(dir);
  return runAxiom(["run", project.entryPath], project.root);
}
