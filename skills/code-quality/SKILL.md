---
name: code-quality
description: Which check answers which question in a repository, and the rules for comments, tests, commits, Git hooks and CI, in any language. It does not teach a tool. Its reference names the tool, the configuration file and the command used for each question in a TypeScript monorepo. Use when writing a test or a comment, deciding where a test belongs, adding a check, fixing one that fails, writing a commit message, or reviewing how a repository protects its architecture.
---

# Code quality

## Conventions

- Each question has one tool that owns it.
- A structural rule, such as which folder may import which, is a check and not a sentence in a document. Each rule carries its reason, so a failure says why.
- A rule about intent is written in the nearest `AGENTS.md` and held by review. Do not approximate it with a pattern: a false positive on a legitimate case is worse than an unenforced rule.
- When a rule fails, change the code. Change the rule only when the architecture changed.
- Rules that list modules read the folders where the tool allows it, so a new module is protected on its first day.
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
| Does the system work end to end? | Tests that compose the apps |
| Does it work in a browser? | Browser tests |
| Is the commit message clear? | Commit linter |

A project answers only the questions it has. A kind of check enters when a behaviour needs it: browser tests when only a browser can answer, tests that compose the apps when there are several.

## Comments

Write none. A comment is not checked, so it stays after the code changes.

| What you want to say | Where it goes |
| --- | --- |
| What the code does | A better name, or a smaller piece |
| What a value may be | A type |
| How it behaves in a case | A test with that name |
| Why this design was chosen | The project's explanation documents |
| What changed, and why | The commit body |
| A reason that comes from outside the code, such as a provider's limit or a race | One line above the code that starts with `Why:`, in the language's own comment syntax: `// Why: <reason>` in TypeScript, `# Why: <reason>` in Python |

Only the last form is accepted, as one line that is never beside code and never followed by a second one. Tool directives stay, and each one that turns a rule off gives its reason.

## Tests

| What | Test it through | Lives |
| --- | --- | --- |
| A backend behaviour | A request to the real app, on a real database engine with the real migrations | In the server app |
| A use case with decisions of its own | The function, with plain functions as its dependencies | Inside the use case's folder |
| A rule with many cases | The pure function | In the module |
| A query | The query, on a real database engine with the real migrations | In the persistence library |
| A screen | What the user sees, with the network replaced at the boundary | Inside the domain's folder |
| A flow that crosses apps or libraries | The apps composed in one test process, on the same database engine as the other suites | Root `e2e/` |
| What only a browser can answer | A browser | Root `e2e/<area>/` |
| A rule of the repository itself | A test | Root `tests/` |

- The seam a backend test controls is the request. The seam a frontend test controls is the response. Do not mock the database or the project's own modules.
- Before creating test infrastructure, look for the helper the project already has.
- Each test stands alone. Nothing is shared down the file, so any test runs by name.
- Assert on what the caller observes: the response, or the screen. Not on a table the response already describes, and not on a request a screen made.
- Cover refusals: invalid input, each named outcome, and not found.
- Prove isolation with another user's real record. Its id answers exactly like an unknown one, and a list that leaves the stranger out still shows the caller's own data: an empty answer passes for a broken one.
- Find an element as a user does: by role and name, then by label, then by text. Never by a test id, a class or a data attribute. A control that is hard to reach by its accessible name is a finding in the component.
- The shared network handlers describe the network when nothing has gone wrong, grouped by the server route file they mirror. A failure one test needs is an override beside that test. A request nobody described fails the run.
- A fake that must know a rule writes it out a second time. Importing it from the code under test makes both agree by construction.
- What outlives a test is reset in the shared setup file, not in each test.
- Test-only data lives in `fixtures/` inside the owner's `tests/` folder.
- Test data that several packages share lives in one library. So do shared test helpers. A fixture is evidence only of the fields it contains.

## Commits

Conventional Commits. The scope is a workspace folder name, or one of a short fixed list for what has no folder (`docs`, `ci`, `deps`, `deps-dev`, `agents`, `repo`). A change across several packages may have no scope.

## Assets

Ready-made checks for a TypeScript monorepo with this layout. Each file ends in `.template`, so the tools of a project where this skill is installed do not read it as source. Copy one into the project without that suffix, adapt its paths, and break the code once to watch it fail.

| File | Check |
| --- | --- |
| `assets/dependency-cruiser.cjs.template` | The import rules of the backend and frontend conventions, with the reason in each rule. It reads the business module folders, so a new module needs no edit. Two lists are written by hand: the domain libraries, and the frontend folders reached only through their entry point. |
| `assets/comments.ts.template` | The comment rule, as an oxlint plugin |
| `assets/comments.test.ts.template` | Proof that the comment rule rejects and accepts what it should |
| `assets/commitlint.config.mjs.template` | Commit scopes read from the workspace folders |

## In a project with other tools

Keep the project's tools and layout, and add no tool without the user's agreement: a new rule goes into a tool that is installed, or the report says that no check holds it. Each question still has one owner, tests still go through the real entry point, and the comment rule still holds, unless the project states its own.

## Library guidance

Use each tool's official skill or documentation for how to configure and run it. This skill decides which question each tool owns and where its evidence lives.

## References

- [TypeScript monorepo](references/typescript.md): the tool, configuration and command for each question.
