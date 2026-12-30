# TypeScript

The tool that owns each question of the [code quality conventions](../SKILL.md), and the asset that configures it. This is the base of a TypeScript or JavaScript project, in a single app as in a monorepo.

| Question | Tool | Asset, under `assets/` | Script |
| --- | --- | --- | --- |
| Types | `tsc --noEmit` | `typescript/base.json.template` | `typecheck` |
| Likely bugs | oxlint, with `oxlint-tsgolint` for the rules that need types | `oxlint/base.json.template`, `oxlint/react.json.template` | `lint` |
| Format | oxfmt | `oxfmtrc.json.template` | `fmt`, `fmt:check` |
| Import boundaries | dependency-cruiser | `dependency-cruiser.single-app.cjs.template`, `dependency-cruiser.cjs.template` | `architecture` |
| Unused code | knip | None to start | `knip` |
| Behaviour | Vitest | `vitest.config.mts.template` | `test` |
| Browser | Playwright | `playwright.config.ts.template` | `e2e` |
| Git hooks | lefthook | `lefthook.yml.template` | `prepare` |
| Commit message | commitlint, with `@commitlint/config-conventional` | `commitlint.config.mjs.template` | |

[Oxlint](oxlint.md) says how the lint assets compose by stack. [Testing](testing.md) covers the runners and network interception.

## Setting up the base

1. Install the tools as development dependencies, in their current versions. Where the base replaces a linter or a formatter the generator wrote, remove that tool and its configuration. The official migration skills in the table below carry over a configuration that has rules of its own.
2. Copy each asset to the name the [asset table](../SKILL.md#assets) gives. Adapt only what its comments name: the routing folder in the import rules, the command that serves the app in the browser runner, the package manager in the hooks.
3. Make the project's `tsconfig.json` extend `./tsconfig.base.json`. The framework keeps its own target, module, module resolution, JSX and `noEmit`. Where the framework's file already extends another, `extends` takes both, the base last.
4. Add the scripts. `check` runs `typecheck`, `lint`, `architecture` and `knip`. Formatting is apart, because `fmt` is the fixer: `fmt:check` runs in CI. `prepare` installs the hooks only where lefthook is present, `if command -v lefthook >/dev/null; then lefthook install; fi`, so an install without development dependencies still succeeds. A framework that generates types runs its generator inside `typecheck`, before `tsc`.
5. Run `fmt` once, then every script. Break the code once for each check and watch it fail.

- The test runner fails while the project has no test. That is the state to leave behind with the first behaviour, not one to hide with a flag that accepts an empty run.
- A dependency that refuses to install because of a peer is fixed at the peer, such as a `@types/node` older than the runtime in use. Never with a flag that ignores peers.
- knip starts with no configuration. Add `knip.json` only for what a framework reaches by convention and knip reports as unused, with the reason beside the entry.
- In a single app, the commit linter accepts the fixed scopes and no scope. In a monorepo, it reads the workspace folders.

## Conventions

- The compiler is strict beyond `strict`: `noUncheckedIndexedAccess`, `noPropertyAccessFromIndexSignature`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch` and `verbatimModuleSyntax`. A type error is fixed in the code: no flag is turned off, and no `any`, cast or suppression silences it.
- A cast or a non-null assertion needs a concrete reason, such as a verified limitation of a third-party type. Prefer narrowing, a schema or the library's own type.
- dependency-cruiser owns the import boundaries. oxlint repeats the ones an editor should show: a cycle (`import/no-cycle`), and what one package must not depend on (`no-restricted-imports` scoped to its files, with the reason in the message).
- Hooks are in `lefthook.yml`, and installing the dependencies installs them.

## In a monorepo

- One root `tsconfig.base.json`, extended by each app and library. A workspace with its own `tsconfig.json` is also checked on its own, with `tsc --noEmit` inside it, because the root pass can compile none of its files.
- `architecture` passes dependency-cruiser the source files found under each app and library, leaving `node_modules` out.
- Vitest has one project per package. Tests that compose the apps are `e2e/*.spec.ts`, run by Vitest in one process. Browser tests are `e2e/<area>/`, with a script per area.
- CI is one workflow, `.github/workflows/ci.yml`: static checks, tests and build, the browser suite, and a job on a real Postgres only for what an in-memory engine cannot answer, such as concurrency. The static job also fails on a high or critical dependency advisory. A newer push cancels the older run, and permissions start at `contents: read`. Runtime and package manager versions come from `.node-version` and `packageManager`, through the composite action `.github/actions/setup`, which installs with a frozen lockfile and without scripts. A third-party action is pinned to a commit.

## Official guidance

| For | Source |
| --- | --- |
| TypeScript: strictness, project setup, references, updates | Skills `typescript-strict`, `typescript-project-setup`, `typescript-build-references` and `typescript-update`, from [`microsoft/typescript-skills`](https://github.com/microsoft/typescript-skills) |
| oxlint and oxfmt | <https://oxc.rs/llms.txt>, and [Coding agents](https://oxc.rs/docs/guide/usage/coding-agents.html) |
| Moving a project to oxlint or oxfmt | Skills `migrate-oxlint` and `migrate-oxfmt`, from [`oxc-project/oxc`](https://github.com/oxc-project/oxc) |
| dependency-cruiser | <https://github.com/sverweij/dependency-cruiser> |
| knip | <https://knip.dev> |
| lefthook | <https://lefthook.dev/llms.txt> |
| commitlint | Skill `committing-with-commitlint`, from [`conventional-changelog/commitlint`](https://github.com/conventional-changelog/commitlint) |
