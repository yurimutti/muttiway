# TypeScript monorepo

The tool that owns each question of the [code quality conventions](../SKILL.md).

| Question | Tool and configuration | Command | Runs |
| --- | --- | --- | --- |
| Types | `tsc --noEmit`, with one root `tsconfig.json` plus each frontend app's own | `pnpm typecheck` | Push hook, CI |
| Likely bugs | oxlint, `.oxlintrc.json` | `pnpm lint` | Commit hook on staged files, CI |
| Format | oxfmt, `.oxfmtrc.json` | `pnpm fmt`, `pnpm fmt:check` | Commit hook fixes staged files, CI |
| Import boundaries | dependency-cruiser, `.dependency-cruiser.cjs` | `pnpm architecture` | CI |
| Unused code | knip, `knip.json` | `pnpm knip` | CI |
| Behaviour | Vitest, one project per package | `pnpm test` | CI |
| End to end | Vitest over the real server, `e2e/*.spec.ts` | `pnpm e2e` | CI |
| Browser | Playwright, `e2e/<area>/` | `pnpm e2e:<area>` | CI |
| Commit message | commitlint, `commitlint.config.mjs` | | Commit hook, CI on pull requests |

- `pnpm check` runs typecheck, lint, architecture and knip. Formatting is apart, because `pnpm fmt` is the fixer.
- Hooks are in `lefthook.yml`, and `pnpm install` installs them.
- Import rules live only in dependency-cruiser, with one exception: oxlint also stops a library from importing an app, so the editor shows it.
- The comment rule is `comments/only-why`, an oxlint plugin in `tools/comments.ts`, tested in `tests/comments.test.ts`. Both are in this skill's `assets/`.
- A cast or a non-null assertion needs a concrete reason, such as a verified limitation of a third-party type. Prefer narrowing, a schema or the library's own type.
- Lint: `correctness` and `suspicious` are errors. No `any`, no `@ts-ignore`, and `@ts-expect-error` needs a description. No `todo` or `fixme` comments. An `oxlint-disable` needs `-- <reason>`, and an unused one is an error.
- Queries and API tests run on PGlite, an in-memory Postgres, with the real migrations. Screen tests replace the network with MSW.
- CI is one workflow, `.github/workflows/ci.yml`: static checks, tests and build, the browser suite, and the database suite on a real Postgres. A newer push cancels the older run, and permissions start at `contents: read`. Node and pnpm versions come from `.node-version` and `packageManager`, through the composite action `.github/actions/setup`.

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
