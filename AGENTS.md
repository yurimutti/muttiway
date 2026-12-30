# Instructions for any agent

The skills in `skills/` work when installed, each one alone. They do not need this file. Use it when your tool did not load them: pick one by what the user wants and read its `SKILL.md`. Read a file in its `references/` only for the technology in use.

| The user wants | Skill |
| --- | --- |
| A task carried from the request to a verified result | [engineer](skills/engineer/SKILL.md) |
| A project that does not exist yet | [create-project](skills/create-project/SKILL.md) |
| A new behaviour | [add-feature](skills/add-feature/SKILL.md) |
| The reasoning behind the conventions | [engineering-principles](skills/engineering-principles/SKILL.md) |
| Apps, libraries, packages or the task graph | [monorepo](skills/monorepo/SKILL.md) |
| Backend structure | [backend-architecture](skills/backend-architecture/SKILL.md) |
| Frontend structure | [frontend-architecture](skills/frontend-architecture/SKILL.md) |
| A component or a screen state | [ui-before-you-build](skills/ui-before-you-build/SKILL.md) |
| Types, lint, boundaries, tests, hooks or CI | [code-quality](skills/code-quality/SKILL.md) |
| Documentation or agent guidance | [project-docs](skills/project-docs/SKILL.md) |
| A public repository | [open-source-repository](skills/open-source-repository/SKILL.md) |
| To place or move a behaviour | [architecture-review](skills/architecture-review/SKILL.md) |
| A review of a change | [code-review](skills/code-review/SKILL.md) |
| A review of security boundaries | [security-review](skills/security-review/SKILL.md) |

## Changing this repository

- A skill has one responsibility and works alone. A specialised skill says which rules apply. A workflow (`engineer`, `create-project`, `add-feature`, `code-review`) says how to carry a task: it names each skill it relies on in bold, carries enough of its own to be useful without them, and names no technology. No other skill depends on another.
- A convention is a requirement, a preference, contextual or native, as `engineering-principles` defines them. A requirement goes in a `SKILL.md`, and no wording about technology, size or an existing project makes it optional. A technology goes in a `references/` file, and nothing outside it makes that technology the choice. A capability is written as applying when the project needs it. How a framework works is left to its official guidance.
- A skill states conventions: where code belongs, what may depend on what, and which check proves it. It does not restate what a library's official skill or documentation teaches. It names the source.
- `SKILL.md` holds what does not depend on a technology. `references/` says where each convention lives in one technology. `assets/` holds a file a project copies, named with a `.template` suffix so that no tool reads it as source where the skill is installed. Add a folder only when a skill needs it.
- Only `name` and `description` go in the front matter, and the description says when to use the skill.
- Run `node --test "tests/*.test.ts"` after a change. It needs Node 24, and `npx` for the tests that run the tools. A change to the import rules asset comes with a case in `tests/import-rules.test.ts`.
- A change to how a workflow carries a task is compared with the version before it, as [evals/README.md](evals/README.md) says. More text is not an improvement: an addition stays when a run shows what it changed.
