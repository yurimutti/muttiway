---
name: create-project
description: The procedure for starting a new project, in any stack. The framework's official generator writes the first files, and the conventions decide the layout, the boundaries and the checks from the first commit. Use when the user wants to start, scaffold or bootstrap a project, an app, an API, an MVP or a proof of concept.
---

# Create a project

This procedure coordinates other skills and names the one that owns each convention. The last section is what to apply when they are not installed.

Do not write by hand what a generator writes. Do not keep what the generator wrote where the conventions put it elsewhere.

## 1. Agree on the shape

Ask only what is missing:

- What is the first thing a user can do?
- Which parts it has: a frontend, an API, a database. Start with the parts the first behaviour needs.
- The stack of each part. The choice is the user's.
- Will the repository be public? The licence is a legal choice: ask, never pick.

A proof of concept, an MVP and a product start the same way. The conventions do not change with size.

**Finished when** the user has confirmed the answers and the folder. When nobody can answer, take the request as the shape, decide the rest by the conventions, and list each decision in the final report.

## 2. Generate with the official tools

Create each part with its framework's own generator, in its current version, and each shared configuration with the tool's own `init` command where it has one. Where a skill ships a configuration as an asset, copy the asset. A part with no generator that fits is written from the conventions. Read the generator's options before running it, and prefer its minimal output to a demo.

When the project has more than one part, or will have, make it one repository with the apps and libraries apart. The **monorepo** skill has the layout.

**Finished when** each part starts with its own command, untouched.

## 3. Apply the conventions

Move and wire what was generated. Do not rewrite it.

| Decide | With |
| --- | --- |
| Apps, libraries and which way dependencies point | The **monorepo** skill |
| Where backend code belongs | The **backend-architecture** skill |
| Where frontend code belongs | The **frontend-architecture** skill |
| Which checks exist, hooks and CI | The **code-quality** skill |
| README, `AGENTS.md` and `docs/` | The **project-docs** skill |
| A component or a screen state | The **ui-before-you-build** skill |
| The files of a public repository | The **open-source-repository** skill |
| The principles behind all of them | The **engineering-principles** skill |

Add a check with the rule it protects, and break the code once to watch it fail.

**Finished when** every check passes from the root, and a clean checkout starts from the README alone.

## 4. Build the first behaviour

Build it as one vertical slice, from persistence to the screen, with its tests. The **add-feature** skill has the steps. Do not keep the generator's demo beside it.

**Finished when** you have seen the behaviour work, not only its tests.

## 5. Offer the official skills

Each library in the stack may ship a skill, inside its installed package or in its repository. Offer them, and install only the ones the user accepts, after reading them.

## Without the other skills

If only this skill is installed, the conventions it relies on are these: group code by business module and by request, never by technical layer; keep business rules free of the framework; wire dependencies in one place; give each module one public entry point; turn each important rule into a check.
