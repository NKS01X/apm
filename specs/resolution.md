# Dependency resolution draft

Implement local paths first, then Git dependencies pinned to full commits.
Resolve paths relative to the declaring manifest. Detect cycles and report the
dependency chain. Initially reject incompatible duplicate package identities.

Compiler integration requires a package context for every source module,
dependency aliases scoped to that context, and original source paths in
diagnostics. The compiler package-map interface must be agreed with Axiom's
module-loader migration before external package compilation is implemented.

Do not assume that copying source files into a shared directory provides
package isolation. Registry resolution and multiple-version support are later
milestones. Compilation must not implicitly download dependencies.
