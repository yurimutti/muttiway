---
name: monorepo
description: How to lay out and run one repository that holds several apps and shared libraries, covering what is an app and what is a library, which way dependencies point, how a package exposes itself, how the task graph and its cache stay correct, and owners by module. The principles apply to any workspace tool, and the pnpm and Turborepo conventions are in a reference. Use when creating or moving a package, changing workspace tasks or root scripts, chasing a stale cached result, or when several teams start to share the repository.
---

# Monorepo

## Principles

1. **An app is deployed. A library is imported.** Everything that runs on its own lives in `apps/`. Everything else is a library in `libs/`. A package meant to be published for others lives in `packages/`, as a product decision.
2. **Name an app for its responsibility, not its framework.** `server`, `web`, `site`. The framework can change and the name stays true.
3. **Split libraries by what they own.** A business module owns a vocabulary and its use cases. An infra library owns the conversation with something outside the process, such as the database or a provider. A shared library owns building blocks, such as UI components and test data.
4. **Dependencies point one way:** app, then business module, then infra. A library never imports an app. Infra never imports a business module. A check enforces it.
5. **A package has one public surface,** named in its manifest. Nothing outside imports a deeper file.
6. **Most changes do not need a new package.** A package earns its place when it owns a vocabulary the others should not reach into. Two implementations of something do not justify one. Splitting later is cheap, and merging is not.
7. **State each tool's version once.** The runtime, the package manager and the lockfile are pinned in the repository, and an install with the wrong runtime fails at once.
8. **Root commands are the stable interface.** People and CI run the same root commands. The package that owns the work owns the script.
9. **A cached result must be a true result.** A task declares what it depends on, what it writes and which environment variables it reads. A task that never ends or that changes something outside the repository is not cached.
10. **Checks that read the whole repository run once, at the root:** lint, format, import rules and unused code.
11. **Ownership follows modules.** When several teams share the repository, each module has an owner. If one team must approve most changes of another, the module boundary is wrong, so move the code before adding owners.

## Layout

```text
apps/<responsibility>/    something that is deployed
libs/<module>/            a business module
libs/infra/<name>/        a technical library: database, logger, a provider
libs/<shared>/            building blocks every app may use: ui, fixtures, test-utils
packages/<name>/          a package published for others
docs/  docker/  e2e/  tests/  tools/
```

A root folder exists once it has something to hold. `tests/` holds the rules of the repository itself. `e2e/` holds the flows that cross apps. Where the project uses containers, `docker/` holds the Docker files that several apps share, such as the local infrastructure, and an app's Dockerfile stays beside the app.

## References

Read the one for the tool in use. For another workspace tool, apply the principles and read that tool's documentation.

- [pnpm and Turborepo](references/pnpm-turborepo.md): the package manifest, where a new package registers, and the task graph.
- [CODEOWNERS on GitHub](references/codeowners.md): owners by module.
