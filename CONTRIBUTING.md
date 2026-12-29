# Contributing

Use Node.js 24 or newer. Run npm ci, npm run check, npm test and npm run build.
Keep specifications and implementation status consistent. Add fixtures for
manifest and resolver behavior so a future Axiom implementation can run the
same compatibility cases. Compiler interface changes should be coordinated
with https://github.com/NKS01X/axiom.

Dependency installation must not execute package-provided build scripts.
Use subprocess argument arrays rather than shell command construction.
