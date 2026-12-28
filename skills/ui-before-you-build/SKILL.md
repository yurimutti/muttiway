---
name: ui-before-you-build
description: Chooses the owner of a piece of interface and an existing component before a new one is written, in a project with a shared UI library. Use before implementing a component, a screen state, a panel, a badge, a form, a loading state or an empty state, and when deciding whether code belongs in the UI library or in an app.
---

# Choose the UI before building it

Read the app's `AGENTS.md` and the UI library's. Search the UI library's exports and the screens beside yours before adding anything.

Use the first that fits:

1. A component or a layout the UI library already has.
2. A combination of those, local to the domain that owns the behaviour.
3. A component from the registry the project uses, installed into the UI library after previewing its diff.
4. A new generic component, only when repeated use in the product has earned it. It starts beside the screen that uses it.

The UI library owns the design tokens and depends on no business domain, data or route. Its components do not translate: labels and other text enter through props from the app.

Check two things while choosing:

- A skeleton stands for data that is absent. It is not a progress indicator over content that already means something.
- Registry source lands in the UI library, never in an app.

For how to search, add or update a registry component, use the registry's official skill or documentation, such as the `shadcn` skill from [shadcn/ui](https://ui.shadcn.com/docs/skills).
