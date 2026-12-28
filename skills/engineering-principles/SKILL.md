---
name: engineering-principles
description: The principles and working rules behind every other skill here, for any language or framework, including how to reuse a library's official guidance instead of restating it. Use before designing or reviewing a project, when applying this way of working to another stack, or when two good options conflict.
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
11. **Document by the reader's question,** and only what is true today. Record why, not what. Code speaks through names, types and tests, not comments.
12. **Delete** what no longer has a use.
13. **Do with code what code can do.** Scaffolding, configuration and validation are deterministic, so a script or a check does them. Judgement is for requirements, design and adaptation.

## Reuse the ecosystem

A library teaches how to use its API. These skills teach where, when and under which conventions to use it in a project.

- For how a framework or a library works, the source of truth is its official skill, its version-matched documentation and its native conventions. Look inside the installed package first, then in its repository, then on its website.
- Do not restate that guidance in a project's documents or skills. Link to it.
- Do not write a wrapper, an abstraction or a tool for a problem the ecosystem already solves well.
- A skill is a set of instructions an agent will follow. Read one before installing it, and commit it with the project.

## While working

- Ask only what changes the result and what the user has not said.
- Finish one step before starting the next.
- Run the checks. Never report one that did not run.
- Say what you left out, and when it would be worth adding.
- Commit, push or publish only when asked.

## When a framework disagrees

**The framework decides the mechanics. The principle decides the grouping.** Use the framework's own routing, injection and configuration, and group by module and request. Do not rebuild another framework inside it.
