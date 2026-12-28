# pnpm and Turborepo

Where the [monorepo conventions](../SKILL.md) live with pnpm workspaces, Turborepo and TypeScript. The tools' own documentation says how to configure them.

## Versions

| Fact | Stated in |
| --- | --- |
| Node version | `.node-version` and `.nvmrc`, with the range in `engines` |
| pnpm version | `packageManager` in the root `package.json` |
| Refusing the wrong Node | `engine-strict=true` in `.npmrc`, while the pnpm version in use refuses the install from there. pnpm 11 only warns from that file, so from pnpm 11 it is `engineStrict` in `pnpm-workspace.yaml`. |
| Which dependencies may run install scripts | `allowBuilds` in `pnpm-workspace.yaml`, with the reason beside each one |

## A package

- The workspace globs `apps/*`, `libs/*`, `libs/infra/*` and `packages/*`, so a new folder needs no registration there.
- A library is consumed as TypeScript source. Its `package.json` points `main`, `types` and `exports` at `./index.ts`. There is no build step and no `dist/` in a library: the apps compile it.
- `exports` is the public surface. A business module exports only `.`.
- The root package is named `<project>` and every other one `@<project>/<folder>`. A technical library is `@<project>/infra-<name>`, so an import shows which side of the boundary it is on.
- A new package registers in `paths` of the root `tsconfig.json`, and as `workspace:*` in the dependencies of every package that imports it. It also goes in `aliases` of `vitest.shared.ts`, the root file the test configurations share, when a test imports it from a package that does not declare it.
- Its own `vitest.config.ts` makes it a test project. The root configuration globs the workspace folders.
- What a package must not depend on is declared with `no-restricted-imports` in `.oxlintrc.json`, scoped to its files, with the reason in the message. A boundary between folders is a rule in `.dependency-cruiser.cjs`, with the reason in the rule's `comment`.

## Task graph

- A root script calls `turbo run <task>` for work that packages own: `dev`, `build`, `test`, `typecheck` and the database tasks. The package that owns the work owns the script. A task that belongs to the root is declared as `//#<task>`, such as the one lint run.
- Format, import rules, unused code and the end-to-end suite run directly from their root script.
- Add task-graph configuration only for a real dependency, cache policy, output or environment input. Add a root script only when people or CI need a stable entry point.
- After changing a task, inspect the graph with `pnpm exec turbo run <task> --dry-run=json`, run it filtered, then run the root command.
- Never bypass a root gate in CI, and never make local work depend on remote caching.
- A framework that generates files another task reads lists them in the outputs of the task that writes them.
- `dev`, `start` and the database tasks are never cached.
- A dependency between tasks states a required input, never a preferred order.
- A filtered run is feedback, not the gate. Finish with the root command.

## Official guidance

| For | Source |
| --- | --- |
| Turborepo | The documentation inside the installed package, `node_modules/turbo/docs/`, which matches the installed version |
| pnpm | <https://pnpm.io> |
