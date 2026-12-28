---
name: create-project
description: The procedure for starting a new web project from a tested starter, by running a deterministic generator. It produces a monorepo with a Fastify and tRPC API, a React frontend in Vite, Next.js or TanStack Start, checks, CI, Docker and documentation. Use when the user wants to start, scaffold or bootstrap a project, an app, an API, an MVP or a proof of concept.
---

# Create a project

The generator writes the project. Do not write by hand what it writes.

## 1. Agree on the shape

Ask only what is missing:

- What is the first thing a user can do?
- The name: lowercase letters, digits and hyphens. It becomes the package scope, the database name and the prefix of environment variables.
- The frontend's framework: `vite`, `nextjs` or `tanstack-start`. The three have the same architecture, so the choice is the user's.
- Is there a public site beside the product? If so, `--site`.
- Will the repository be public? If so, `--open-source`, with the licence and the GitHub owner. The licence is a legal choice: ask, never pick.

A proof of concept, an MVP and a product start from the same starter. The conventions do not change with size.

**Finished when** the user has confirmed the answers and the folder.

## 2. Generate

It needs Node 24, pnpm and git. If this skill was installed with the whole toolkit, the generator is two folders up:

```sh
node <this skill's folder>/../../dist/create.js <folder> --starter <vite|nextjs|tanstack-start> [--name <name>] [--site] [--open-source --license <SPDX id> --owner <owner>]
```

If that file does not exist, run the same version from the repository:

```sh
npx --yes github:yurimutti/muttiway#v0.1.0 <folder> --starter <vite|nextjs|tanstack-start> [options]
```

It composes the starter, installs the locked dependencies and formats the result. The project it writes does not depend on this toolkit.

**Finished when** `pnpm check`, `pnpm test` and `pnpm build` pass in the new folder.

## 3. Build the first behaviour

`tasks` is an example that shows every convention once. Build the user's first real behaviour with the `add-feature` skill, following the project's own `AGENTS.md` and `docs/`. Then delete the example: its module, table, procedures, screens and tests, and generate the migrations again before anything is deployed.

**Finished when** a search for `tasks` finds only what the product needs, and the checks pass.

## 4. Make the documents true

Write the README's first sentence, and correct `AGENTS.md` and `docs/` for the real product. The `project-docs` skill says what belongs where.

**Finished when** someone with a clean checkout can start the project from the README alone.

## 5. Offer the official skills

The references of the `frontend-architecture`, `backend-architecture`, `code-quality` and `monorepo` skills name the official skill or documentation of each library in the stack. Offer them, and install only the ones the user accepts.

## Another stack

There is no starter. Use that framework's official generator, then apply the `engineering-principles`, `backend-architecture`, `frontend-architecture`, `monorepo`, `code-quality` and `project-docs` skills. Their conventions hold in any stack, and the framework decides the mechanics.
