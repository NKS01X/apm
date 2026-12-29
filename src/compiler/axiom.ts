import { spawn } from "node:child_process";

// Runs the compiler without a shell and returns its exit code.
export function runAxiom(args: string[], cwd: string): Promise<number> {
  const command = process.env.APM_AXIOM || "axiom";
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, stdio: "inherit" });
    child.on("error", (error) => {
      reject(new Error(`cannot start Axiom compiler '${command}': ${error.message}`, { cause: error }));
    });
    child.on("close", (code) => resolve(code ?? 1));
  });
}
