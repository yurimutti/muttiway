---
name: code-quality
description: Which check answers which question in a repository, and the rules for comments, tests, commits, Git hooks and CI, in any language. It does not teach a tool. Its reference names the tool, the configuration file and the command used for each question in a TypeScript monorepo. Use when adding a check, fixing one that fails, writing a test, deciding where a test belongs, or reviewing how a repository protects its architecture.
---

# Code quality

## Conventions

- One question, one check, one tool. Two tools never answer the same question.
- An important rule is a check, not a sentence in a document. Each rule carries its reason, so a failure says why.
- When a rule fails, change the code. Change the rule only when the architecture changed.
- Rules that list modules read the folders. A new module is protected on its first day.
- Before trusting a new check or a new test, break the code once and watch it fail.
- Hooks are fast and see only what changed. The full suite belongs to CI, because a hook that takes a minute is a hook people disable.
- CI runs the same commands as a laptop, with one job per kind of evidence.
- Tool versions come from the files that pin them, never from the workflow.
- Everything committed is in English: code, comments, documents, test names, commit messages and the source text of the interface.

## Questions

| Question | Kind of check |
| --- | --- |
| Do the types agree? | Type checker |
| Is there a likely bug? | Linter |
| Is it formatted? | Formatter, which is also the fixer |
| Does an import cross a boundary? | Import rules |
| Is something unused? | Unused-code finder |
| Does it behave? | Tests |
| Does the system work end to end? | Tests against the real server |
| Does it work in a browser? | Browser tests |
| Is the commit message clear? | Commit linter |

## Comments

Write none. A comment is not checked, so it stays after the code changes.

| What you want to say | Where it goes |
| --- | --- |
| What the code does | A better name, or a smaller piece |
| What a value may be | A type |
| How it behaves in a case | A test with that name |
| Why this design was chosen | The project's explanation documents |
| What changed, and why | The commit body |
| A reason that comes from outside the code, such as a provider's limit or a race | One line above the code: `// Why: <reason>` |

Only the last form is accepted, as one line that is never beside code and never followed by a second one. Tool directives stay, and each one that turns a rule off gives its reason.

## Tests

| What | Test it through | Lives |
| --- | --- | --- |
| A use case's decisions | The function, with plain functions as its dependencies | Inside the use case's folder |
| A rule with many cases | The pure function | In the module |
| A query | The query, on a real database engine with the real migrations | In the persistence library |
| An API behaviour | A typed client against the real app | In the server app |
| A screen | What the user sees, with the network replaced at the boundary | Inside the domain's folder |
| A flow across the system | The real server | Root `e2e/` |
| What only a browser can answer | A browser | Root `e2e/<area>/` |
| A rule of the repository itself | A test | Root `tests/` |

- Do not mock the database or the project's own modules. A use case's dependencies are the one seam, and they are plain functions.
- Assert on what the caller observes: the response, or the screen. Not on a table the response already describes, and not on a request a screen made.
- Cover refusals: invalid input, each named outcome, and not found.
- Test data that several packages share lives in one library. So do shared test helpers. A fixture is evidence only of the fields it contains.

## Commits

Conventional Commits. The scope is a workspace folder name, or one of a short fixed list for what has no folder (`docs`, `ci`, `deps`, `repo`). A change across several packages may have no scope.

## Assets

Ready-made checks for a TypeScript monorepo with this layout. Copy one, adapt its paths, and break the code once to watch it fail.

| File | Check |
| --- | --- |
| `assets/dependency-cruiser.cjs` | The import rules of the backend and frontend conventions, with the reason in each rule. It reads the module folders, so a new module needs no edit. |
| `assets/comments.ts` | The comment rule, as an oxlint plugin |
| `assets/comments.test.ts` | Proof that the comment rule rejects and accepts what it should |
| `assets/commitlint.config.mjs` | Commit scopes read from the workspace folders |

## Library guidance

Use each tool's official skill or documentation for how to configure and run it. This skill decides which question each tool owns and where its evidence lives.

## References

- [TypeScript monorepo](references/typescript.md): the tool, configuration and command for each question.
