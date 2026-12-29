# Implementation roadmap

Each milestone needs tests and documentation before its status becomes complete.

1. Scaffold and documented specifications — initial repository.
2. Manifest parser and validation — malformed input, missing entry and format errors.
3. Project commands — init, check, build, run and test using the external compiler.
4. Compiler package interface — agree import and package isolation rules.
5. Local dependencies — resolve transitive paths, detect cycles and compile a fixture.
6. Git dependencies — exact commits, cache and reproducible lockfiles.
7. Locked and offline installs — consistent errors and interrupted-install recovery.
8. Version selection — tags, semantic ranges and explicit updates.
9. Registry and publishing — ownership and immutable releases.
10. Axiom port — run both implementations against the same compatibility fixtures.

No numbered milestone after the scaffold is implemented yet.
