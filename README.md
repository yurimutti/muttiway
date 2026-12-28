# muttiway

An opinionated engineering toolkit for AI coding agents.

It is a set of skills that carry one way of building software: where code belongs, what may depend on what, which check proves it, how it is documented and how a change is reviewed. An agent applies them to a new project or to one that already exists.

The skills follow the [Agent Skills](https://agentskills.io) format, with no extension of any tool. A tool loads a skill by its description, and each skill works when installed alone.

## What a skill says, and what it leaves out

A library teaches how to use its API. These skills say where, when and under which conventions to use it.

- For how a framework or a library works, the source is its official skill and its version-matched documentation. Each skill names them and restates nothing.
- `SKILL.md` holds the conventions, which do not depend on a technology. `references/` says where each one lives in a supported technology. `assets/` holds a check a project can copy. Each asset ends in `.template`, so installing the skills inside a project does not disturb that project's lint, type check or tests.
- In a stack with no reference, apply the conventions and let the framework decide the mechanics.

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

Without installing, tell the agent to read `AGENTS.md` in this folder.

### Update

| Tool | Command |
| --- | --- |
| Claude Code | `claude plugin marketplace update muttiway && claude plugin update muttiway@muttiway` |
| Codex | `codex plugin marketplace upgrade muttiway` |
| Any other | `npx skills update -g` |

## Skills

| Kind | Skill | Answers |
| --- | --- | --- |
| Principles | `engineering-principles` | What holds in any stack, and how to build on official guidance? |
| Architecture | `monorepo` | What is an app, what is a library, and which way do dependencies point? |
| | `backend-architecture` | Where does backend code belong? References: TypeScript, Fastify and tRPC, Drizzle and Postgres, InversifyJS. |
| | `frontend-architecture` | Where does frontend code belong? References: React, TanStack Start. |
| | `code-quality` | Which check answers which question, and the rules for comments, tests, commits, hooks and CI. Reference: a TypeScript monorepo. Assets: import rules, comment rule, commit rule. |
| | `project-docs` | Where is each kind of knowledge written: Diátaxis docs, README, `AGENTS.md`, project skills. |
| | `open-source-repository` | What does a public repository need? Reference: GitHub. |
| Procedures | `create-project` | How to start a project with the framework's official generator and the conventions. |
| | `add-feature` | How to add a behaviour as a vertical slice. |
| | `ui-before-you-build` | Who owns a piece of interface, and which component already exists? |
| Reviews | `architecture-review` | Where does a behaviour or a data conversion belong, and does a boundary earn its place? |
| | `code-review` | Does a change keep the conventions? Read-only, with findings by severity. |
| | `security-review` | Do origins, secrets, user isolation and outbound requests hold? |

Ten skills stand alone: each one states its conventions in full and needs nothing else installed. Three are composed procedures: `create-project`, `add-feature` and `code-review` coordinate the others and name each one they rely on. A composed procedure still works alone, from the summary it carries, and does more with the skills it names installed.

## Not here

Project generation. The skills use each framework's official generator. A generator and starters of our own are paused, and what exists is in the `scaffolding` branch.

Sign-in, billing, background jobs and file storage have no skill. A project adds each one when it needs it, from the library's official guidance, in the place the architecture skills give it.

## Change it

```sh
node --test
```

It needs Node 24. `tests/skills.test.ts` needs nothing installed. It checks the front matter, that a skill links only inside its own folder, that every file a skill ships is reachable from its `SKILL.md`, and that no skill depends on this repository. `tests/import-rules.test.ts` runs the import rules a project copies against a small tree, through `npx`: every import the conventions allow passes, and each forbidden one is reported under its own rule.

Add a rule only after the same problem has happened twice.

## License

[MIT](LICENSE). Use it in your projects, teams and tools.
