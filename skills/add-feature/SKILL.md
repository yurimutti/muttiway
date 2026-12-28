---
name: add-feature
description: The procedure for adding a behaviour to an existing project as a vertical slice, from the use case to the API, the screen and the tests. Use when the user wants to build, add or change a feature, an endpoint, a use case or a screen.
---

# Add a feature

Read the project's `AGENTS.md` first. It wins over this skill.

1. **Name the behaviour** with a verb and a noun, such as `complete-task`. Two verbs usually mean two slices.
2. **Find its module.** Use the one that owns the data it changes. Create a module only when none does.
3. **List the outcomes** before writing code: the success, and every refusal the caller must handle.
4. **Build from the inside out:** persistence, use case, wiring, transport, screen. Follow the project's own how-to guides. For where a piece belongs, use the **backend-architecture** skill and the **frontend-architecture** skill. For how to call a library, use its official skill or documentation.
5. **Test through a real entry point:** the success and each refusal. If it touches a user's data, also test that another user cannot reach it.
6. **Run every check** the project has.
7. **Correct the documentation** that is no longer true.

**Finished when** the checks pass and you have seen the behaviour work, not only its tests.

A capability that is not one behaviour, such as sign-in, payments, background jobs or file storage, is not a feature. Add it when it is needed, from the library's official guidance, in the place the architecture skills give it. With cookie-based sign-in, add the CSRF protection the library's documentation recommends.
