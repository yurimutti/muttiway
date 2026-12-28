# Instructions for any agent

If your tool did not load these skills by itself, pick one by what the user wants and read its `SKILL.md`. Read a file in its `references/` only for the technology in use. When a skill names another one, read that one too.

| The user wants | Skill |
| --- | --- |
| A project that does not exist yet | [create-project](skills/create-project/SKILL.md) |
| A new behaviour | [add-feature](skills/add-feature/SKILL.md) |
| To know the reasoning behind all of it | [engineering-principles](skills/engineering-principles/SKILL.md) |
| Apps, libraries, packages or the task graph | [monorepo](skills/monorepo/SKILL.md) |
| Backend structure | [backend-architecture](skills/backend-architecture/SKILL.md) |
| Frontend structure | [frontend-architecture](skills/frontend-architecture/SKILL.md) |
| Types, lint, boundaries, tests or CI | [code-quality](skills/code-quality/SKILL.md) |
| Documentation | [project-docs](skills/project-docs/SKILL.md) |
| A public repository | [open-source-repository](skills/open-source-repository/SKILL.md) |

## Changing this repository

- Read [README.md](README.md) for the layout and [EXCEPTIONS.md](EXCEPTIONS.md) before touching `starters/`. A starter changes only by the rule in that file.
- A skill states conventions: where code belongs and what may depend on what. It does not restate what a library's official skill or documentation already teaches. It links to it.
- What a script can do is not written as an instruction for an agent.
- Never edit `dist/` by hand, and never install dependencies inside `starters/`.
- Run `pnpm build` and `pnpm test` after a change.
