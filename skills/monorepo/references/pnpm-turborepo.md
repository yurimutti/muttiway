# pnpm and Turborepo

Where the [monorepo conventions](../SKILL.md) live with pnpm workspaces, Turborepo and TypeScript. The tools' own documentation says how to configure them.

## Versions

| Fact | Stated in |
| --- | --- |
| Node version | `.node-version` and `.nvmrc`, with the range in `engines` |
| pnpm version | `packageManager` in the root `package.json` |
| Refusing the wrong Node | `engineStrict` in `pnpm-workspace.yaml` |
| Which dependencies may run install scripts | `allowBuilds` in `pnpm-workspace.yaml`, with the reason beside each one |

## A package

- The workspace globs `apps/*`, `libs/*` and `libs/infra/*`, so a new folder needs no registration there.
- A library is consumed as TypeScript source. Its `package.json` points `main`, `types` and `exports` at `./index.ts`. There is no build step and no `dist/` in a library: the apps compile it.
- `exports` is the public surface. A business module exports only `.`.
- A technical library's package is named `infra-<name>`, so an import shows which side of the boundary it is on.
- A new package registers in `paths` of the root `tsconfig.json`, and as `workspace:*` in the dependencies of every package that imports it. It also goes in `aliases` of `vitest.shared.ts` when a test imports it from a package that does not declare it.
- Its own `vitest.config.ts` makes it a test project. The root configuration globs the workspace folders.
- A boundary of its own is a rule in `.dependency-cruiser.cjs`, with the reason in the rule's `comment`.

## Task graph

- Root scripts call `turbo run <task>`. The package that owns the work owns the script. A task that belongs to the root is declared as `//#<task>`.
- `transit` is a task with no script that depends on the same task in each dependency. `test`, `typecheck` and `build` depend on it. Since libraries have no build, this is what makes a change in a library invalidate the cached results of every package that imports it.
- A framework that generates files another task reads lists them in the outputs of the task that writes them.
- `dev`, `start` and the database tasks are never cached.
- A dependency between tasks states a required input, never a preferred order.
- A filtered run is feedback, not the gate. Finish with the root command.

## Official guidance

| For | Source |
| --- | --- |
| Turborepo | The documentation inside the installed package, `node_modules/turbo/docs/`, which matches the installed version |
| pnpm | <https://pnpm.io> |
