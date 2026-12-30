---
name: code-quality
description: The quality base every project carries and which check answers which question in a repository, with the rules for tests, tool directives, commits, Git hooks and CI, in any language. It does not teach a tool. Its references name the tool, the command and the ready-made configuration for each question in a TypeScript project, single app or monorepo. Use when writing a test, deciding where a test belongs, adding a check, fixing one that fails, writing a commit message, or reviewing how a repository protects its architecture.
---

# Code quality

## The base

Every project carries the base of its stack: strict types, a linter, a formatter, an unused-code finder, import rules, Git hooks, a commit linter and a test runner, with a browser runner when the project is a web app. The reference for the stack names the tool for each and ships its configuration as an asset.

- A project that starts now gets the base before its first behaviour. One that starts from a generator, a boilerplate or the statement of a technical challenge is a project that starts now. A default the generator wrote for one of these questions is not a choice the project made, so the base replaces it.
- An explicit constraint wins, such as a statement of which tools to use or not to touch. The report names each part of the base it kept out.
- A mature project keeps its tools. It is mature when its checks were chosen and are in use: wired into scripts, hooks or CI that people run, with rules written for it. Propose the adoption or the migration, with what it would change, before touching its tooling.
- The base is wired where it runs: a script for each check and one that runs every static check, hooks for what is fast, and CI for the full suite when the repository has CI.
- A check is never turned off, loosened or bypassed to make an implementation pass. No rule is removed or lowered, no file excluded, no hook skipped, no assertion weakened, and no test deleted, skipped or retried until green. The code changes. An exception is a directive on the one line it covers, with its reason, and the report lists each one.
- The base is the minimum, and it does not shrink with the size of the project. What follows the size is how many tests, rules and files the behaviours need.

## Conventions

- Each question has one tool that owns it.
- A structural rule, such as which folder may import which, is a check and not a sentence in a document. Each rule carries its reason, so a failure says why.
- A rule about intent is written in the nearest `AGENTS.md` and held by review. Do not approximate it with a pattern: a false positive on a legitimate case is worse than an unenforced rule.
- When a rule fails, change the code. Change the rule only when the architecture changed.
- A directive that turns a rule off carries its reason, and one that silences nothing is an error. Whether the reason holds is for review, like every comment.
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

The base answers these from the first commit. Beyond it, a kind of check enters when a behaviour needs it, such as tests that compose the apps when there are several.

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

- Test the behaviours the change implements: the flow that matters, each refusal, and recovery after a failure. Assert on what a caller or a user observes, never on how the code is arranged inside.
- The number of tests follows the behaviours. No coverage percentage is a goal, and no test exists to raise one.
- A failing test is evidence. Fix the code, or fix the test when the behaviour it describes changed. Never weaken an assertion, widen a matcher, add a retry or a longer wait, or skip the test to turn it green.
- Replace only what the test cannot own: the network at its boundary, the clock, randomness. When the network must be replaced, intercept the request, and do not replace the function that makes it, the API client or the hook that calls it. A test that crosses the whole stack in a browser uses the real backend.
- The seam a backend test controls is the request. The seam a frontend test controls is the response. Do not mock the database or the project's own modules.
- Before creating test infrastructure, look for the helper the project already has.
- Each test stands alone. Nothing is shared down the file, so any test runs by name.
- Assert on what the caller observes: the response, or the screen. Not on a table the response already describes, and not on a request a screen made.
- Cover refusals: invalid input, each named outcome, and not found.
- Prove isolation with another user's real record. Its id answers exactly like an unknown one, and a list that leaves the stranger out still shows the caller's own data: an empty answer passes for a broken one.
- Find an element as a user does: by role and name, then by label, then by text. Never by a test id, a class or a data attribute. A control that is hard to reach by its accessible name is a finding in the component.
- A network handler lives with the domain or the behaviour whose requests it answers, and describes the network when nothing has gone wrong. One shared setup collects them, starts the interception and resets it after each test. A failure, a slow answer or another scenario one test needs is an override inside that test. A request nobody described fails the run.
- A fake that must know a rule writes it out a second time. Importing it from the code under test makes both agree by construction.
- What outlives a test is reset in the shared setup file, not in each test.
- Test-only data lives in `fixtures/` inside the owner's `tests/` folder.
- Test data that several packages share lives in one library. So do shared test helpers. A fixture is evidence only of the fields it contains.

## Commits

Conventional Commits. The scope is a workspace folder name, or one of a short fixed list for what has no folder (`docs`, `ci`, `deps`, `deps-dev`, `agents`, `repo`). A change across several packages may have no scope.

## Assets

The base of a TypeScript project, ready to copy. Each file ends in `.template`, so the tools of a project where this skill is installed do not read it as source. Copy one into the project under the name the table gives, change only what its comments or the reference say to adapt, and break the code once to watch the check fail. Never write one of these configurations from memory.

| File | Becomes | Holds |
| --- | --- | --- |
| `assets/typescript/base.json.template` | `tsconfig.base.json` | The strictness flags. The framework keeps target, module, resolution and JSX |
| `assets/oxlint/base.json.template` | `.oxlintrc.json` | Lint for any TypeScript code, with the rules that need type information |
| `assets/oxlint/react.json.template` | Extends the base, or is merged into it | The React rules and the guard on effects |
| `assets/oxfmtrc.json.template` | `.oxfmtrc.json` | Format |
| `assets/dependency-cruiser.single-app.cjs.template` | `.dependency-cruiser.cjs` | The import rules of a single app. It reads the domain folders, so a new domain needs no edit |
| `assets/dependency-cruiser.cjs.template` | `.dependency-cruiser.cjs` | The import rules of a monorepo. Two lists are written by hand: the domain libraries, and the frontend folders reached only through their entry point |
| `assets/lefthook.yml.template` | `lefthook.yml` | Format and lint on staged files, types before a push, the commit message |
| `assets/commitlint.config.mjs.template` | `commitlint.config.mjs` | Commit scopes read from the workspace folders, and only the fixed ones in a single app |
| `assets/vitest.config.mts.template` | `vitest.config.mts` | Unit and integration tests |
| `assets/playwright.config.ts.template` | `playwright.config.ts` | Browser tests of a web app |
| `assets/msw/server.ts.template` | `src/test/server.ts` | The network interception server, only in a project whose tests must replace the network |
| `assets/msw/vitest.setup.ts.template` | `vitest.setup.ts` | Its start, reset and stop around the tests |

The unused-code finder needs no configuration to start. It gets one when it reports something a framework reaches by convention.

## In a mature project

Keep its tools and layout. A new rule goes into a tool that is installed, or the report says that no check holds it. Adopting the base, or migrating a tool to it, is a proposal: say what would change and wait. Each question still has one owner, tests still go through the real entry point, and no check is loosened to pass.

## Library guidance

Use each tool's official skill or documentation for how to configure and run it. This skill decides which question each tool owns and where its evidence lives.

## References

- [TypeScript](references/typescript.md): the tool, the asset and the command for each question, in a single app and in a monorepo.
- [Oxlint](references/oxlint.md): how the lint assets compose by stack.
- [Testing](references/testing.md): the test runners, the browser runner and network interception.
