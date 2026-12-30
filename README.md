<p align="center">
  <img src="https://raw.githubusercontent.com/NKS01X/apm/main/assets/logo.png" alt="APM logo" width="280">
</p>

# APM — Axiom Package Manager

APM is project and dependency tooling for the [Axiom programming language](https://github.com/NKS01X/axiom). It is being developed in TypeScript while Axiom's compiler moves toward self-hosting. A future Axiom implementation will use the same specifications and compatibility fixtures.

**Current status is early development.** The CLI provides help, version, `apm init` and `apm run`. Local path dependencies can be parsed and resolved, but no command uses them yet. Dependency installation is planned. APM has not been published to npm.

## Develop locally

Install Node.js 24 or newer and npm.

```sh
git clone https://github.com/NKS01X/apm.git
cd apm
npm ci
npm run check
npm test
npm run build
node dist/cli.js --help
node dist/cli.js --version
```

For development without compiling TypeScript first, use:

```sh
npm run dev -- --help
```

`apm run` needs the Axiom compiler: put `axiom` on your PATH or set `APM_AXIOM` to its path. APM itself can be checked, tested and built without it.

## Proposed project format

An Axiom application will use axiom.toml to describe its package and entry file.

```toml
manifest-version = 1

[package]
name = "hello"
version = "0.1.0"

[build]
entry = "src/main.ax"
```

The [hello example](examples/hello) illustrates this layout. It can be run today using an existing Axiom compiler directly:

```sh
axiom run examples/hello/src/main.ax
```

`apm run` reads this manifest and passes the entry file to the compiler. The [manifest draft](specs/manifest.md) describes the proposed validation rules.

## Planned workflow

The first release will create projects, validate manifests and invoke the compiler. Local path dependencies will follow once the package import interface is agreed with the compiler. Git dependencies will initially use exact commits.

| Planned command | Purpose |
| --- | --- |
| apm init | Create a manifest and starter source |
| apm check | Check the project's source |
| apm build | Compile the configured entry |
| apm run | Run the application |
| apm test | Run Axiom tests |
| apm install | Resolve and obtain dependencies |
| apm install --locked | Require the recorded dependency graph |
| apm install --offline | Use cached sources |
| apm update | Explicitly update resolved dependencies |

Only `apm init` and `apm run` are implemented. Other commands return a nonzero exit status.

## Design

APM will read manifests, resolve a dependency graph, obtain immutable Git sources, maintain a cache and lockfile, and pass resolved package locations to Axiom. The compiler will remain independently usable.

Dependency aliases must resolve within the importing package's context. The compiler integration must enforce public exports, declared dependencies and package boundaries. Downloading a package into a cache alone does not make it importable by the current compiler.

Local path packages are editable. Git dependencies will record exact commits. Registry hosting, publishing and automatic version selection are later milestones.

## Repository layout

```text
src/
  cli.ts          CLI entry point
  index.ts        Shared version and help text
  commands/       Project commands (init, run)
  manifest/       Manifest parsing and validation
  resolver/       Dependency graph resolution
  lockfile/       Lockfile format and persistence
  sources/        Path and Git providers
  cache/          Source cache
  compiler/       Axiom compiler integration
specs/            Draft formats and implementation roadmap
tests/
  unit/           CLI checks
  integration/    Future project integration tests
  fixtures/       Future compatibility cases for both implementations
examples/hello/   Proposed Axiom project layout
```

Directories containing README files are placeholders for future implementation.

## Implementation plan

Follow the [roadmap](specs/roadmap.md) in order. The first useful milestone is a manifest-driven application built by the existing compiler. The next is one application importing one local library through a documented package interface.

Read the [lockfile draft](specs/lockfile.md) and [resolution draft](specs/resolution.md) before implementing dependencies. Keep the formats versioned and test expected graphs, diagnostics and lockfiles with portable fixtures. Those fixtures will support the later TypeScript-to-Axiom port.

See [CONTRIBUTING.md](CONTRIBUTING.md) for development checks.

## License

A license has not been selected yet.
