---
name: create-project
description: Creates a new web project from a tested template, with a Fastify and tRPC API, optional React frontends in Vite or Next.js, checks, CI and documentation. Use when the user wants to start, scaffold or bootstrap a project, app, API, MVP or proof of concept, including in another stack.
---

# Create a project

## 1. Agree on the shape

First read the `engineering-principles` skill. Then ask only what is missing:

- What does it do, and what is the first thing a user can do?
- Is there a frontend? A product behind a login suits Vite. Public pages that need search engines suit Next.js.
- Will the code be kept, or is it a proof of concept? Both start from the same template. A proof of concept needs one main path tested and a README, and nothing more.
- Will it be public? If so, add `--open-source`.
- Which stack? Offer the default: Fastify, tRPC, Zod, Inversify, Postgres, and React with shadcn/ui and Tailwind CSS.

**Finished when** the user confirms the answers, the name and the folder.

## 2. Create it

**Default stack.** Run the script in this skill's folder. It needs Node 24, pnpm and git:

```sh
node <this skill>/scripts/create.ts <folder> --name <name> --web <vite|next|both|none> [--open-source]
```

**Another stack.** There is no template. Start from the framework's official setup, read its current documentation, and translate:

| Practice | Default stack | NestJS | Python (FastAPI) |
| --- | --- | --- | --- |
| Slice | Function in its own folder | Provider in its own folder | Function in its own module |
| Thin transport | tRPC procedure | Controller | Router |
| Injection | Inversify, in `composition.ts` | Nest modules | `Depends` or arguments |
| Validation | Zod | Pipes and DTOs | Pydantic |
| Import rules | dependency-cruiser | dependency-cruiser | import-linter |
| Lint and format | oxlint, oxfmt | The same | Ruff |
| Tests | Vitest | Nest's testing module | pytest |

Copy the shape of `AGENTS.md` and `docs/` in `assets/template`, and write what is true in that stack.

**Finished when** `pnpm check`, or that stack's equivalent, passes.

Then offer the libraries' official skills. `docs/reference/library-skills.md` in the new project lists them with the command. Install only the ones the user accepts.

## 3. Replace the example

`orders` and `payments` show the pattern. Build the user's first real behaviour with the `add-feature` skill, then delete the example: its modules, table, procedures, screens and tests. Before anything is deployed, also delete the migrations folder and generate it again.

**Finished when** a search for `orders` and `payments` finds only what the product needs, and the checks pass. `tests/architecture.test.ts` can keep them, because there they are invented names.

## 4. Make the documents true

Write the README's first sentence, and correct `AGENTS.md` and `docs/`. The `project-docs` skill says what belongs where.

**Finished when** someone with a clean checkout can start the project from the README alone.
