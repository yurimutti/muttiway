---
name: add-feature
description: Adds a behaviour to an existing project as a vertical slice, from the use case to the API, screen and tests. Use when the user wants to build, add or change a feature, endpoint, use case or screen.
---

# Add a feature

Read the project's `AGENTS.md` first. It wins over this skill.

1. **Name the behaviour** with a verb and a noun, such as `cancel-order`. Two verbs usually mean two slices.
2. **Find its module.** Use the one that owns the data it changes. Create a module only when none does.
3. **List the outcomes** before writing code: the success, and every refusal the caller must handle.
4. **Build from the inside out:** slice, wiring, procedure, screen. Follow the project's own how-to. Use the `backend-architecture` or `frontend-architecture` skill for a decision it does not cover, and the library's own skill for how to call it.
5. **Test through a real entry point:** the success and each refusal. If it touches user data, also test that another user cannot reach it.
6. **Run every check** in the project.
7. **Correct the documentation** that is no longer true.

**Finished when** the checks pass and you have seen the behaviour work, not only its tests.
