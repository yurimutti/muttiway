---
name: frontend-architecture
description: Where code belongs in a frontend and what may depend on what, in any framework, covering domains with one public entry point, routing apart from business logic, one API client, one owner per kind of state, a shared presentational UI library and tests beside the behaviour. It does not teach a framework or a library. Its references say where each convention lives in React and in TanStack Start. Use when adding or reviewing a screen, a domain, state, data access, a shared component or a frontend test.
---

# Frontend architecture

## Conventions

- Organise source by what the code does: one folder per business domain, named for the user's job. Never by technical type, so there are no `components`, `hooks`, `stores`, `services`, `helpers`, `utils` or `shared` folders.
- A technical capability that several domains use is a folder in `libs/`, named for what it does, such as `libs/api` or `libs/query`. It never imports a domain.
- Inside a domain, each behaviour has its own folder, named with a verb and a noun. It holds what that behaviour needs: its logic, its interface, its adapters, its states and its tests. A loading, an empty or an error state sits with the behaviour that produces it. What several behaviours share sits at the domain's root.
- Each folder exposes one public entry point. Code outside imports only that. A domain's entry is `index.ts`: it exports the screens, and what else a route needs to show one, such as a loader, only when it does. A folder inside a domain is internal: its entry point is a contract toward its domain, not toward the app. A file that sibling folders of a domain share sits at their common ancestor, not inside whichever one declared it first.
- A domain may use what another domain exports. It imports that domain's `index.ts`, never a file inside it, and no cycle closes between domains. Reuse does not move code: what several domains use stays in the domain that defines it. A generic visual component belongs to the UI library, a technical capability to `libs/`, and a business rule several domains apply to a domain library. Having several consumers is not a reason to extract. Prefer a screen that composes sibling slices to a slice that reaches into another's behaviour. Where the framework runs part of a domain on the server, its build decides whether a file that runs in the browser may import that domain's entry. Where it refuses, the screen imports the entry and passes the piece down, the way the framework's guidance says. No second entry file is added.
- A provider lives with what it provides: a domain's in that domain, the theme's in the UI library, a technical capability's with that capability. The composition puts the global ones together and owns none of them. There is no folder for providers.
- Keep routing separate from business logic. A route file renders a screen that a domain exports. It holds no rule and no content of a domain. A domain's states are shown from inside its screen, with the framework's own mechanism. A file the framework names in its routing folder, such as its error or loading file, keeps the framework's name, and a domain never gets another entry file to feed one. Work a route exists to do starts when the route loads, not in an effect after the screen renders.
- Configure the API client in one place. A domain reaches the network only through it.
- The type the server exports is the API contract. Do not validate a response a second time. Where a shape must be declared again, tie the copy to the contract's type, so a drift fails the type check.
- Import a third-party client library through one facade file, so a version bump or a swap touches one file. A facade holds no business logic. The framework itself gets no facade: a domain's interface and hooks use its native components, links and navigation directly. What stays free of the framework is the business logic, not the interface.
- Each kind of state has one owner, and owners do not overlap: data from the API in the server-state cache, selection and filters in the URL, client-only state that several components of a screen share in a store, and what dies with a component inside it. Derive a value instead of keeping a second copy: nothing is copied from the server-state cache into a store, and no effect keeps two copies in step.
- Code that runs after rendering to keep something in step, and memoisation, are never the first form reached for, and neither is forbidden. Look first for the form that needs none: a value computed while rendering, the handler of the event that causes the work, or a mechanism the platform or the framework already has. The simplest form that keeps the required behaviour wins. The reference for the library in use names the forms and the official guidance that tells them apart.
- Keep interface, state and business logic apart. A rule is a plain function that imports no interface library, and a component calls it. Where a frontend owns business logic and persistence, with no backend behind it, that logic keeps the principles: dependencies passed explicitly and effects at the edges. The use case shape of a backend is not required of a frontend.
- Data keeps the domain's name. Screens, routes and folders are named after the user's job. One file per domain maps one vocabulary to the other. A file inside a domain is named as the engineering principles say: for its context and its responsibility.
- Shared presentational components live in the shared UI library. It owns the design tokens and depends on no business domain, data or route. A screen styles with those tokens only. A one-off value in a screen means a token is missing.
- Structure enters a layout through a slot, and content through children. A screen returns content and never positions itself.
- Before writing a component, look for one in the UI library, then a combination of those, then the component registry. The **ui-before-you-build** skill has the full order.
- Where the product is translated, no literal text in a screen: every string a user reads goes through the message catalogue.
- A screen that asks for data shows each state it can reach, among loading, error, empty and data. Do not build a state the screen cannot be in.
- Colocate tests with the behaviour they verify. A test acts as the user would and replaces the network at the boundary, never one of the app's own modules.
- Import rules enforce entry points, facades and framework-free modules, where a tool the project has can express them. A new project sets them up in the simplest tool that can. A project that exists gets a new tool only when the user agrees. Where no check holds a rule, review does, and the report says so.

## Library guidance

Use official skills and version-matched documentation for how a framework or a library works. Apply these conventions when deciding where code belongs and how the parts interact. When the two disagree about where code goes, the convention wins. When they disagree about how to call an API, the library wins.

## References

Read the reference for the library in use before writing or reviewing interface code, however small the change. It holds what this file leaves out.

- [React](references/react.md): where each convention lives in a React app.
- [TanStack Start](references/tanstack-start.md): what the framework adds.

In another framework, every convention above still holds: domains, entry points, facades and one owner per kind of state. The framework's native structure decides routing, rendering and where the server and the browser split. Do not reproduce React.

In a project that exists, its explicit constraints win, and so does an architecture it already has: where behaviours are built in a consistent shape of its own, new code goes where that shape puts it, keeps these principles inside it and copies no bad practice it carries. In a project that has just started, new code follows these conventions whole. Code that is already there is not moved to add a screen: propose that change, and report each convention you could not apply, with what kept you from it.
