---
name: code-quality
description: How to choose and maintain types, lint, format, import boundaries, tests, Git hooks and CI in a TypeScript monorepo. Also covers code comments. Use when adding a check, fixing one that fails, or reviewing how a repository protects its architecture.
---

# Quality

## One job per tool

| Question | Tool | Runs |
| --- | --- | --- |
| Do the types agree? | `tsc` | Push, CI |
| Is there a likely bug? | oxlint | Commit, CI |
| Is there a comment that should not exist? | oxlint, with the rule in `tools/comments.ts` | Commit, CI |
| Is it formatted? | oxfmt | Commit, CI |
| Does an import cross a boundary? | dependency-cruiser | CI |
| Is something unused? | knip | CI |
| Does it behave? | Vitest | CI |
| Is the commit message clear? | commitlint | Commit, CI |

`pnpm check` runs all of them except the commit message.

- Hooks stay fast, or people turn them off. CI is what protects `main`.
- Write scripts and configuration in `.ts`, and run scripts with `node`. Use `.cjs` only when a tool cannot read `.ts`, as with dependency-cruiser.
- Keep import rules only in dependency-cruiser. A second place drifts.

## Boundary rules

- Match folders with a pattern, never with a list of names, so a new module is protected on its first day.
- Give every rule a forbidden import in `tests/architecture.test.ts`. A rule that never fires looks the same as a clean repository.
- When a rule fails, change the import. Change the rule only when the architecture changed, and record why.

## Comments

Write none. A comment is not checked, so it stays after the code changes.

| What you want to say | Where it goes |
| --- | --- |
| What the code does | A better name, or a smaller piece |
| What a value may be | A type |
| How it behaves in a case | A test with that name |
| Why this design was chosen | `docs/explanation/` |
| What changed, and why | The commit body |
| A fact from outside, such as a provider's limit | One line above the code: `// Why: <reason>` |

Lint accepts only the last form. In an older project, delete the comments in their own commit before turning the rule on.

## Tests

| What | Through |
| --- | --- |
| A backend behaviour | The tRPC client, a real server and an in-memory Postgres with the real migrations |
| A screen | What the user sees, with MSW as the network |
| A pure rule with many cases | The function itself |
| A repository rule | A test in the root `tests/` |

- Do not mock the database or your own modules.
- Cover refusals: invalid input, declined, not found, another user's data.
- Before trusting a new test, break the code once and see it fail.

## CI

- One job runs `pnpm check` and `pnpm build`, the same commands as on a laptop. Split it when waiting for it becomes a problem.
- A newer push cancels the older run.
- Versions come from `.node-version` and `package.json`, never from the workflow.
- Permissions start at `contents: read`.
