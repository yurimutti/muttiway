---
name: engineering-principles
description: The principles and working rules behind every other skill here, for any language or framework. Use before designing or reviewing a project, when translating this style to another stack, or when two good options conflict.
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
8. **Start simple.** Use what the platform offers, and earn every abstraction with a real need.
9. **Turn important rules into checks,** and prove that each check can fail.
10. **Test behaviour through a real entry point,** including refusals.
11. **Document by the reader's question,** and only what is true today. Record why, not what. Code speaks through names, types and tests, not comments.
12. **Delete** what no longer has a use.

## While working

- Ask only what changes the result and what the user has not said.
- Finish one step before starting the next.
- Run the checks. Never report one that did not run.
- Say what you left out, and when it would be worth adding.
- Commit, push or publish only when asked.

## When a framework disagrees

**The framework decides the mechanics. The principle decides the grouping.** In NestJS, use controllers and Nest's own injection, but group by module and request. Do not rebuild another framework inside it.
