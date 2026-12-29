---
name: project-docs
description: Where each kind of project knowledge is written, covering Diátaxis docs, README, nested AGENTS.md files, agent skills in .agents/skills and their vendor symlinks. Use when creating, moving or reviewing documentation or agent guidance, or recording a decision.
---

# Documentation

## Pick the place by the reader's question

| The reader asks | Place |
| --- | --- |
| What is this, and how do I start it? | Root `README.md` |
| What is this package, and what does it depend on? | `README.md` in the package |
| Which rules always apply when I change this tree? | The nearest `AGENTS.md` |
| How do I carry out this kind of task? | A skill in `.agents/skills/<name>/SKILL.md` |
| Can you teach me? | `docs/tutorials/` |
| How do I do this? | `docs/how-to/` |
| What exactly is it? | `docs/reference/` |
| Why is it like this? | `docs/explanation/` |

`docs/` follows [Diátaxis](https://diataxis.fr/start-here/), one kind per page, and `docs/README.md` is its index. If a how-to starts explaining, link to an explanation.

| Folder | Pages |
| --- | --- |
| `docs/explanation/` | `architecture.md`, `data-boundaries.md`, `apps/<app>.md` for each app, `modules/<name>.md` for a package: what it owns, why it is separate, and which decisions inside it are deliberate |
| `docs/how-to/` | One goal per page. `verify-a-change.md` is where every other guide ends. |
| `docs/reference/` | `glossary.md` for the domain's words, `repository-layout.md` for where files go |
| `docs/tutorials/` | A guided path for a newcomer |

## AGENTS.md

- The root `AGENTS.md` holds what is always relevant: the product in a few lines, the repository map, how modules and slices work, the principles, the invariants a reviewer checks by name, the commands, and where the other guidance is.
- A subtree with rules of its own has its own `AGENTS.md` (each app, each business module, `libs/infra`, `libs/ui`). It starts with `Extends ../../AGENTS.md` and states only what is different or additional.
- A business module's `AGENTS.md` says what the module owns, what its `index.ts` exports, which modules it depends on and which depend on it.
- Beside every `AGENTS.md` there is a symbolic link `CLAUDE.md -> AGENTS.md`, for a tool that reads only that name. Never a copy.

## Skills in the project

- A procedure of this project that applies only to some tasks is a skill, `.agents/skills/<name>/SKILL.md`, with `name` and `description` in its front matter. The description says when to use it.
- For each of the project's own skills, `.claude/skills/<name>` and `.cursor/skills/<name>` are symbolic links to `../../.agents/skills/<name>`. The content exists once.
- A test checks the names, the descriptions, the local links and the symbolic links. `assets/agent-guidance.test.ts.template` is that test for Vitest. Copy it to the root `tests/` without the `.template` suffix. It treats every folder in `.agents/skills` as the project's own, and ignores what else a vendor folder holds, such as a skill installed from elsewhere.
- For how a library works, point to its own documentation or official skill. Do not restate it.

## Before adding guidance for agents

Start from evidence: a recurring mistake, a repeated review finding, an invariant that is not obvious, or a stable decision agents must rediscover. A topic or a technology name alone does not justify a page or a skill. Prefer updating, merging or deleting what already owns the subject.

| The knowledge is | Owner |
| --- | --- |
| Always relevant in a subtree | The nearest `AGENTS.md` |
| A recurring procedure for some tasks | A skill |
| A detail only some runs of that procedure need | A reference file of the skill |
| A repeated deterministic operation | A script |
| The behaviour of the product | Code, tests and `docs/` |
| An invariant a machine can enforce | A type, a schema, a constraint, a test or a lint rule |
| Obvious or generic | Nothing. Do not maintain it. |

Add no auxiliary file without a consumer.

## Rules

- Write what is true today. Plans belong in issues.
- Each fact has one page. Others link to it.
- Prefer a check over a sentence. If a tool enforces a rule, name the tool and the rule.
- Run every command, and follow every how-to, before publishing it.
- Change the page in the same pull request as the code.
- A guide exists because something went wrong without it. Do not write a step you would have to invent.

## Decisions

A small one goes in the commit body. One that shapes the project goes in `docs/explanation/`: the problem, the choice, its cost and what was rejected.
