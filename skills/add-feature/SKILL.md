---
name: add-feature
description: The procedure for adding or changing a behaviour in a project, new or existing, from persistence to the API, the screen and the tests, inside the project's own structure. Use when the user wants to build, add or change a feature, an endpoint, a use case or a screen.
---

# Add a feature

This procedure coordinates other skills. The steps below are complete without them, and each named skill adds the detail of its own subject.

Read the project's `AGENTS.md` first, when it has one, and the code around the change. The project's own structure and rules win over this skill: follow them, apply the conventions that fit inside them, and report the ones that did not apply. Propose a change of structure. Do not make one to add a behaviour.

1. **Name the behaviour** with a verb and a noun, such as `complete-task`. Two verbs usually mean two slices.
2. **Find its module.** Use the one that owns the data it changes. Create a module only when none does.
3. **List the outcomes** before writing code: the success, and every refusal the caller must handle.
4. **Build from the inside out:** persistence, use case, wiring, transport, screen. Follow the project's own how-to guides. For where a piece belongs, use the **backend-architecture** skill and the **frontend-architecture** skill. For tests, comments and checks, use the **code-quality** skill. Write no comment, except one line above the code that starts with `Why:`, in the language's own comment syntax, for a reason that comes from outside the code. For how to call a library, use its official skill or the documentation of the installed version. Where no convention covers the stack, or two good options conflict, use the **engineering-principles** skill.
5. **Test through a real entry point:** the success and each refusal. If it touches a user's data, also test that another user cannot reach it. Break the code once and watch the test fail.
6. **Run every check** the project has.
7. **Correct the documentation** that is no longer true.
8. **Review the diff** before reporting, tests and migrations included, and fix what you find. The **code-review** skill has the lenses. Say in the report what the review covered and what it changed.

**Finished when** the checks pass, you have seen the behaviour work and not only its tests, and your report says which conventions did not fit this project, or that all did.

A capability that is not one behaviour, such as sign-in, payments, background jobs or file uploads, is not a feature. Add it when it is needed, from the library's official guidance, in the place the architecture skills give it. With cookie-based sign-in, add the CSRF protection the library's documentation recommends.
