---
name: frontend-architecture
description: Where code belongs in a frontend and what may depend on what, in any framework, covering domains with one public entry point, routing apart from business logic, one API client, one owner per kind of state, a shared presentational UI library and tests beside the behaviour. It does not teach a framework or a library. Its references say where each convention lives in React and in TanStack Start. Use when adding or reviewing a screen, a domain, state, data access, a shared component or a frontend test.
---

# Frontend architecture

## Conventions

- Organise source by what the code does: one folder per business domain, named for the user's job. Never by technical type, so there are no `components`, `hooks`, `stores`, `services`, `helpers`, `utils` or `shared` folders.
- Infrastructure that several domains use is a folder of its own, named for what it does, such as `api` or `query`. It never imports a domain.
- Each folder exposes one public entry point. Code outside imports only that. A folder inside a domain is internal: its entry point is a contract toward its domain, not toward the app. A file that sibling folders of a domain share sits at their common ancestor, not inside whichever one declared it first.
- Keep routing separate from business logic. A route file composes screens and holds no rules. Work a route exists to do starts when the route loads, not in an effect after the screen renders.
- Configure the API client in one place. A domain reaches the network only through it.
- The type the server exports is the API contract. Do not validate a response a second time. Where a shape must be declared again, tie the copy to the contract's type, so a drift fails the type check.
- Import a third-party client library through one facade file, so a version bump or a swap touches one file. A facade holds no business logic.
- Each kind of state has one owner, and owners do not overlap: data from the API in the server-state cache, selection and filters in the URL, client-only state that several components of a screen share in a store, and what dies with a component inside it. Derive a value instead of keeping a second copy: nothing is copied from the server-state cache into a store, and no effect keeps two copies in step.
- Data keeps the domain's name. Screens, routes and folders are named after the user's job. One file per domain maps one vocabulary to the other.
- Shared presentational components live in the shared UI library. It owns the design tokens and depends on no business domain, data or route. A screen styles with those tokens only. A one-off value in a screen means a token is missing.
- Structure enters a layout through a slot, and content through children. A screen returns content and never positions itself.
- Before writing a component, look for one in the UI library, then a combination of those, then the component registry. The **ui-before-you-build** skill has the full order.
- Where the product is translated, no literal text in a screen: every string a user reads goes through the message catalogue.
- A screen that asks for data shows each state it can reach, among loading, error, empty and data. Do not build a state the screen cannot be in.
- Colocate tests with the behaviour they verify. A test acts as the user would and replaces the network at the boundary, never one of the app's own modules.
- Import rules, in the tool the stack has for them, enforce entry points, facades and framework-free modules. Where no such tool is set up, review holds them, and the report says that no check does.

## Library guidance

Use official skills and version-matched documentation for how a framework or a library works. Apply these conventions when deciding where code belongs and how the parts interact. When the two disagree about where code goes, the convention wins. When they disagree about how to call an API, the library wins.

## References

- [React](references/react.md): where each convention lives in a React app.
- [TanStack Start](references/tanstack-start.md): what the framework adds.

In another framework, apply the conventions and use that framework's native structure for routing and state. Do not reproduce React.

In a project that already has another structure, keep it. Apply the conventions that fit inside it, and say which ones did not apply. Propose a change of structure. Do not make one to add a screen.
