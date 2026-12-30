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
- The stack of each part. The choice is the user's, and no convention makes it.
- Will the repository be public? The licence is a legal choice: ask, never pick.

A proof of concept, an MVP and a product start the same way: the structure and the conventions do not change with size or with the stack. What changes is how much exists on the first day. Build what the first behaviour needs, and add a capability such as sign-in, CI, containers, translation or a documentation tree when the request or the project needs it. The quality base is not such a capability: it is there before the first behaviour.

**Finished when** the user has confirmed the answers and the folder. When nobody can answer, take the request as the shape, decide the rest by the conventions, and list each decision in the final report.

## 2. Generate with the official tools

Create each part with its framework's own generator, in its current version, and each shared configuration with the tool's own `init` command where it has one. Where a skill ships a configuration as an asset, copy the asset. A part with no generator that fits is written from the conventions. Read the generator's options before running it, and prefer its minimal output to a demo.

When the project has more than one part, make it one repository with the apps and libraries apart. The **monorepo** skill has the layout. A single app stays a single app, with the same folders inside its source root.

**Finished when** each part starts with its own command, untouched.

## 3. Apply the conventions

Move and wire what was generated. Do not rewrite it.

| Decide | With | When |
| --- | --- | --- |
| The principles, and how strictly each convention binds | The **engineering-principles** skill | Always |
| Which checks exist, and later hooks and CI | The **code-quality** skill | Always |
| README and `AGENTS.md`, and later `docs/` | The **project-docs** skill | Always |
| Where backend code belongs | The **backend-architecture** skill | It has a backend |
| Where frontend code belongs | The **frontend-architecture** skill | It has a frontend |
| A component or a screen state | The **ui-before-you-build** skill | It has screens |
| Apps, libraries and which way dependencies point | The **monorepo** skill | It has more than one part |
| The files of a public repository | The **open-source-repository** skill | It will be public |

A reference file applies once its technology is the one chosen. It is never a reason to choose it.

Set up the quality base of the stack before the first behaviour: strict types, lint, format, unused code, import rules, hooks, the commit linter and the test runners. The **code-quality** skill says what the base is and ships each configuration as an asset, so copy the assets and write none from memory. A default the generator wrote for one of these questions gives way to the base. An explicit constraint of the request wins, and the report names what it kept out. Break the code once to watch each check fail.

**Finished when** every check passes from the root, and a clean checkout starts from the README alone.

## 4. Build the first behaviour

Build it as one vertical slice, from persistence to the screen, with its tests. The **add-feature** skill has the steps. Do not keep the generator's demo beside it.

**Finished when** you have seen the behaviour work, not only its tests.

## 5. Offer the official skills

Each library in the stack may ship a skill, inside its installed package or in its repository. Offer them, and install only the ones the user accepts, after reading them.

## Without the other skills

If only this skill is installed, the conventions it relies on are these: group code by business module and by request, never by technical layer; keep business rules free of the framework; wire dependencies in one place; give each module one public entry point; turn each important rule into a check.
