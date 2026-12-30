# muttiway

An opinionated engineering toolkit for AI coding agents.

A set of skills that carry one way of building software: where code belongs, what may depend on what, which check proves it, how it is documented and how a change is reviewed. They apply to a new project or to one that already exists, in any tool that reads the [Agent Skills](https://agentskills.io) format.

## Install

Once per computer.

**Claude Code**

```sh
claude plugin marketplace add yurimutti/muttiway
claude plugin install muttiway@muttiway
```

**Codex**

```sh
codex plugin marketplace add yurimutti/muttiway
codex plugin add muttiway@muttiway
```

**Any other tool**

```sh
npx skills add yurimutti/muttiway --skill '*' -g
```

Then open a new session and ask for what you want:

> Add password reset to this API.

The tool loads the skill whose description fits. To have the whole task carried the way an engineer would, from understanding it to checks, evidence and review, start with the entry point:

> /muttiway:engineer add password reset to this API.

That is the name in Claude Code. In Codex it is `$muttiway:engineer`, and installed with `npx skills` it is `/engineer`. Without installing, tell the agent to read `AGENTS.md` in this folder.

### Update

| Tool | Command |
| --- | --- |
| Claude Code | `claude plugin marketplace update muttiway && claude plugin update muttiway@muttiway` |
| Codex | `codex plugin marketplace upgrade muttiway` |
| Any other | `npx skills update -g` |

## Skills

| Kind | Skill | Answers |
| --- | --- | --- |
| Workflows: how to carry a task | `engineer` | The entry point. How much process does this task deserve, which skills does it need and what evidence proves it? |
| | `create-project` | How to start a project with the framework's official generator and the conventions. |
| | `add-feature` | How to add a behaviour as a vertical slice, inside the project's own structure. |
| | `code-review` | Does a change keep the conventions? Read-only, with findings by severity. |
| Specialised: which rules apply | `engineering-principles` | What holds in any stack, how strictly each convention binds, and where official guidance is found. |
| | `monorepo` | What is an app, what is a library, and which way do dependencies point? |
| | `backend-architecture` | Where does backend code belong? References: TypeScript, Fastify and tRPC, Drizzle and Postgres, InversifyJS. |
| | `frontend-architecture` | Where does frontend code belong? References: React, TanStack Start. |
| | `code-quality` | Which check answers which question, and the rules for tests, tool directives, commits, hooks and CI. Reference: a TypeScript monorepo. Assets: import rules, commit rule. |
| | `project-docs` | Where is each kind of knowledge written: Diátaxis docs, README, `AGENTS.md`, project skills. |
| | `open-source-repository` | What does a public repository need? Reference: GitHub. |
| | `ui-before-you-build` | Who owns a piece of interface, and which component already exists? |
| | `architecture-review` | Where does a behaviour or a data conversion belong, and does a boundary earn its place? |
| | `security-review` | Do origins, secrets, user isolation and outbound requests hold? |

Ten skills stand alone. The four workflows coordinate them and name each one they rely on. Each still works when installed alone, and none chooses a stack.

## How a skill is built

A library teaches how to use its API. These skills say where, when and under which conventions to use it.

- `SKILL.md` holds the conventions, which do not depend on a technology.
- `references/` says where each convention lives in one technology. A reference applies when the project uses that technology and never chooses it. In a stack with no reference, apply the conventions and let the framework decide the mechanics.
- `assets/` holds a check a project copies, such as the import rules. Each asset ends in `.template`, so installed skills do not disturb a project's lint, type check or tests.

For how a framework or a library works, each skill names the official skill or the version-matched documentation and restates nothing.

## Change it

```sh
node --test "tests/*.test.ts"
```

It needs Node 24, and `npx` for the tests that run the tools.

- `tests/skills.test.ts` checks the front matter, that a skill links only inside its own folder, that every file a skill ships is reachable from its `SKILL.md`, that no skill depends on this repository, and that no workflow names a technology.
- `tests/import-rules.test.ts` runs the import rules against a small tree: every import the conventions allow passes, and each forbidden one is reported under its own rule.
- `tests/quality-assets.test.ts` runs the lint, compiler and import assets against code they must accept and code they must refuse.
- `tests/evals.test.ts` grades the reference solution of each eval case, and a broken one.

Those tests prove the skills are well formed. [`evals/`](evals/README.md) proves what they change: it runs an agent on the same task without the skills, with the previous version and with the new one, and compares the result, the conventions kept, the regressions, the size of the change, the delegation and the cost.

Add a rule only after the same problem has happened twice.

## License

[MIT](LICENSE). Use it in your projects, teams and tools.
