# TypeScript monorepo

The tool that owns each question of the [code quality conventions](../SKILL.md).

| Question | Tool and configuration | Command | Runs |
| --- | --- | --- | --- |
| Types | `tsc --noEmit`, with one root `tsconfig.json` plus each frontend app's own | `pnpm typecheck` | Push hook, CI |
| Likely bugs | oxlint, `.oxlintrc.json` | `pnpm lint` | Commit hook on staged files, CI |
| Format | oxfmt, `.oxfmtrc.json` | `pnpm fmt`, `pnpm fmt:check` | Commit hook fixes staged files, CI |
| Import boundaries | dependency-cruiser, `.dependency-cruiser.cjs` | `pnpm architecture`, which passes it the source files found under each app and library, leaving `node_modules` out | CI |
| Unused code | knip, `knip.json` | `pnpm knip` | CI |
| Behaviour | Vitest, one project per package | `pnpm test` | CI |
| End to end | Vitest, `e2e/*.spec.ts`, composing the apps in process on PGlite | `pnpm e2e` | CI |
| Browser | Playwright, `e2e/<area>/` | `pnpm e2e:<area>` | CI |
| Commit message | commitlint, `commitlint.config.mjs` | | Commit hook, CI on pull requests |

- `pnpm check` runs typecheck, lint, architecture and knip. Formatting is apart, because `pnpm fmt` is the fixer.
- Hooks are in `lefthook.yml`, and `pnpm install` installs them.
- The compiler is strict beyond `strict`: `noUncheckedIndexedAccess`, `noPropertyAccessFromIndexSignature`, `exactOptionalPropertyTypes`, `useUnknownInCatchVariables`, `noImplicitOverride` and `verbatimModuleSyntax`.
- A workspace with its own `tsconfig.json` is also checked on its own, with `pnpm exec tsc --noEmit` inside it, because the root pass can compile none of its files.
- dependency-cruiser owns the import boundaries. oxlint repeats the ones an editor should show: a cycle (`import/no-cycle`), and what one package must not depend on (`no-restricted-imports` scoped to its files, with the reason in the message).
- The comment rule is `comments/only-why`, an oxlint plugin in `tools/comments.ts`, registered under `jsPlugins` in `.oxlintrc.json` and tested in `tests/comments.test.ts`. Both are in this skill's `assets/`.
- A cast or a non-null assertion needs a concrete reason, such as a verified limitation of a third-party type. Prefer narrowing, a schema or the library's own type.
- Lint: `correctness` and `suspicious` are errors, and `perf` warns. No `any`, no `@ts-ignore`, and `@ts-expect-error` needs a description. No `todo` or `fixme` comments. An `oxlint-disable` needs `-- <reason>`, and an unused one is an error.
- Queries and API tests run on PGlite, an in-memory Postgres, with the real migrations. Screen tests replace the network with MSW.
- CI is one workflow, `.github/workflows/ci.yml`: static checks, tests and build, the browser suite, and a job on a real Postgres only for what an in-memory engine cannot answer, such as concurrency. The static job also fails on a high or critical dependency advisory (`pnpm audit --audit-level=high`). A newer push cancels the older run, and permissions start at `contents: read`. Node and pnpm versions come from `.node-version` and `packageManager`, through the composite action `.github/actions/setup`, which installs with `--frozen-lockfile --ignore-scripts`. A third-party action is pinned to a commit.

## Official guidance

| For | Source |
| --- | --- |
| oxlint and oxfmt | <https://oxc.rs/llms.txt> |
| dependency-cruiser | <https://github.com/sverweij/dependency-cruiser> |
| knip | <https://knip.dev> |
| Vitest | <https://vitest.dev/llms.txt> |
| Playwright | <https://playwright.dev/docs/intro> |
| lefthook | <https://lefthook.dev/llms.txt> |
| commitlint | Skill `committing-with-commitlint`, from [`conventional-changelog/commitlint`](https://github.com/conventional-changelog/commitlint) |
