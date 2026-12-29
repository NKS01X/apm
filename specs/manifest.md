# Manifest draft

Status is proposed. APM does not parse this format yet.

The project file is axiom.toml. Manifest format version 1 requires an integer
manifest-version of 1, a package table with name and version, and an optional
build table. Names match [a-z][a-z0-9-]*. Package versions use semantic versioning.
build.entry defaults to src/main.ax and resolves relative to the manifest.
Entry files must remain inside the project root. Unknown fields are errors
for this initial draft.

See ../examples/hello/axiom.toml for the minimal example.
Dependency syntax and compiler compatibility constraints will be specified
before dependency support is implemented.
