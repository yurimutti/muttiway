---
name: engineering-principles
description: Engineering principles and working rules for any language or framework, including how to build on a library's official skill and documentation instead of restating or replacing them. Use before designing or reviewing a project, when working in a stack that has no convention written for it, or when two good options conflict.
---

# Engineering principles

They hold in any language and framework.

1. **Organise by what changes together.** Group by business module, then by request. Never by technical layer.
2. **Keep decisions pure and effects at the edges.** Business rules do not know HTTP, the framework or the provider.
3. **Pass dependencies explicitly.** Code receives what it needs as arguments. One place wires it.
4. **Give each module a small public surface.** Others use that and nothing deeper.
5. **Give every fact one owner.** This covers types, state, configuration and documentation.
6. **Validate where data is not trusted,** then rely on types.
7. **Return expected failures. Throw surprises.** The caller must see every outcome it has to handle.
8. **Start simple.** Use what the platform and the installed libraries already offer, and earn every abstraction with a real need. A project is born ready to grow, not oversized: add a capability when its need is real.
9. **Turn important rules into checks,** and prove that each check can fail.
10. **Test behaviour through a real entry point,** including refusals.
11. **Document by the reader's question,** and only what is true today. Record why, not what. Code speaks through names, types and tests. The only comment is one line above the code, in the language's own comment syntax, that starts with `Why:` and gives a reason from outside the code.
12. **Delete** what no longer has a use.
13. **Do with code what code can do.** Scaffolding, configuration and validation are deterministic, so a script or a check does them. Judgement is for requirements, design and adaptation.

## How strictly a convention binds

Know which kind a convention is before applying it.

| Kind | What it is | How it binds |
| --- | --- | --- |
| Requirement | A boundary, an owner or a direction of dependency, stated in a skill's `SKILL.md` | Always, in any stack and at any size. What binds is the boundary, not the path that draws it. |
| Preference | A technology or a tool, described in a `references/` file | When the project uses that technology. A reference never chooses it: the user and the project do. |
| Contextual | A capability, such as translation, containers, CI, sign-in, owners or a documentation tree | When the project needs it. The convention then says where it goes. |
| Native | How a framework or a library works | Its official guidance for the installed version decides |

Size decides the capabilities, never the requirements. A small exercise keeps every boundary and gets only what it asked for, not the capabilities of a product. Where a skill draws a boundary with packages and the project is a single app, the same boundary is a folder with one entry point.

A requirement you did not keep is reported with its reason. Size is not one.

## Reuse the ecosystem

A library teaches how to use its API. A project's conventions say where, when and under which rules to use it. The conventions complement the ecosystem's standards. They never replace them.

- For how a framework or a library works, the source of truth is its official skill, its version-matched documentation and its native conventions. Look in this order: inside the installed package, in its repository, on its website. [Finding official guidance](references/official-guidance.md) says how.
- When official guidance and a convention disagree about how to call an API, the official guidance wins. When they disagree about where code lives or what may depend on what, the convention wins.
- Do not restate official guidance in a project's documents or skills. Link to it.
- Do not write a wrapper, an abstraction or a tool for a problem the ecosystem already solves well. Use the framework's own generator, router, injection and configuration.
- A skill is a set of instructions an agent will follow. Read one before installing it, and commit it with the project.

## While working

- Ask only what changes the result and what the user has not said.
- Run the checks. Never report one that did not run.
- Say what you left out, and when it would be worth adding.
- Commit, push or publish only when asked.

## In a project that already exists

The project's own structure and rules come first. Follow them, apply the principles that fit inside them, and say which ones did not apply. Propose a change of structure. Do not make one to add a behaviour.

## When a framework disagrees

**The framework decides the mechanics. The principle decides the grouping.** Use the framework's own routing, injection and configuration, and group by module and request. Do not rebuild another framework inside it.

Where a framework separates the code that runs on the server from the code that runs in the browser, a module keeps one entry point for each side, as the framework requires.
