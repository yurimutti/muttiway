---
name: backend-architecture
description: Where code belongs in a backend and what may depend on what, in any framework, covering business modules, use cases as plain functions that receive their dependencies, named outcomes, persistence in one library with queries passed in as functions, one composition root and a thin transport. It does not teach a framework or a library. Its references say where each convention lives with TypeScript, Fastify, tRPC, Drizzle and InversifyJS. Use when adding or reviewing a module, a use case, an endpoint, a query, a migration or an API error.
---

# Backend architecture

These conventions hold for backend code wherever it runs: a server app, or the server side of a full-stack framework that owns business logic and data. Code that renders on the server, or that calls an API another system owns, does not become a use case because of where it runs.

## Conventions

- Business code lives in modules, one per vocabulary. Each use case has its own folder, named with a verb and a noun, with a file of the same name. The folder holds whatever that behaviour needs: one file for a simple read, several for a complex process. There is no mandatory template inside it, and a richer pattern is earned by observed complexity. There are no `controllers`, `services`, `repositories`, `use-cases`, `core`, `common`, `shared` or `utils` folders: a folder is named for what the code does.
- A use case is a plain function, `useCase(deps, input)`. It declares the functions it needs as narrow types of its own, gathered in one `deps` object. It never receives the framework or a container, and it never imports a query: each query reaches it as a declared dependency. When several writes must happen together, it declares a transaction dependency and passes the transaction it receives to the queries that take one.
- Repeating a dependency's type in each use case that needs it is expected. Repeating its implementation is not.
- A use case returns a named outcome when the caller must tell results apart, refusals included. A read with one answer returns the value. Bugs and outages throw, and the client sees only a generic error.
- Everything that knows the database lives in one infra library: schema, migrations and queries. A query is a function that takes the database client as its first argument. The library exports the types of its rows, and a module imports those types. The app's entry point opens the client and passes it in, or the pool or factory where the driver's connections cannot be shared. Use the driver's own, not a wrapper around it.
- A schema change is a migration: a committed file, applied once by the stack's migration tool as its own step of a release, and never when the app starts. Do not write a runner. Read a generated migration before committing it, and name it for the change, not for the table. A column stores a fact, never something a query can derive.
- Prefer the library's or the platform's own primitive to a wrapper, and write no abstraction over a provider for an implementation that does not exist. A constraint, a transaction or a policy in the database is the truth. A sentence in a document does not replace it.
- One composition root, inside the app, joins modules to infra. It has one builder per use case, which closes over the database client and returns that use case's dependencies. The builders run once, when the app is built, and each transport receives the finished dependencies of its module through the framework's own mechanism: an argument where code builds the app, the framework's dependency injection where it has one, or an import of the composition root where the framework loads the route file itself. Where the project wires them with a dependency-injection container, the container is used only there.
- Configuration enters through the composition root, validated when the app starts, so a missing or malformed value stops it there. A library receives it as an argument and never reads the environment.
- Transport is thin: validate, call the use case, map each outcome to the protocol. Its schema checks shape. A business rule is decided in the use case. Framework imports stay in the app. The transport of a module receives that module's dependencies and nothing else.
- In a single full-stack app, where the framework lets a handler live in any file, the handler of a use case sits in that use case's folder as its adapter, beside the use case and its interface. The schema of the use case's input sits in that folder too, written once. The adapter applies it, takes the dependencies from the composition root, calls the use case and maps the outcome. Validation and conversion that belong to the protocol stay in the adapter. Where the API is a separate app, its contract stays with the transport, as above. An adapter may also be a piece of interface that the framework runs on the server to load data: it holds no business rule, and it becomes two files only when it gains a second responsibility. Only an adapter may import the composition root from inside a module. The use case file and the module's root files still import no framework and no composition root. The composition root imports no domain there: a domain's entry exports its screens, so importing it would reach the interface and close a cycle through the adapter. Its builders take their types from infra, and the adapter's call to the use case is where they are checked against the dependencies that use case declares. What a use case needs of another domain's behaviour still arrives as a dependency it declares, and there the adapter passes it: it imports from the other domain's `index.ts` the function that runs that behaviour, and hands it to the use case with the rest. The behaviour stays in the domain that owns it. It never moves to infra or to the composition root to satisfy an import rule, and no cycle closes between the two domains. The framework's own boundary between server and browser code is kept, and the checks the project has prove both: its build, and its import rules where they can express them.
- The API contract is one type or schema that the server exports. A client imports only that.
- Validate at every untrusted edge: request input, environment variables, and what a provider returns. Inside, trust the types. Do not validate a value whose type already comes from the declaration that produced it, such as a row the database constrains or a response the API contract types. Validation added for symmetry is a finding. A type written on a column or on a query is a claim, not a check.
- A value changes shape in one named place, owned by the module that owns the concept.
- Data that belongs to a user is read and written scoped to that user. Identity comes from the session, never from a value the client sends. Another user's id answers exactly like an unknown one.
- In a single app whose domain folder also holds screens, `index.ts` stays the domain's only entry. It exports what the routing folder shows. The composition root never imports it, and neither does a use case or a rule of another domain. An adapter or the interface of another domain may.
- A module's entry point is its only public surface, and it is not a convenience barrel: an export exists because the transport calls it or the composition root needs it. A use case never imports another use case's behaviour. From one of its own module it may import a type, such as an outcome. A module never imports another module: one declares a function type, and composition passes the other's function.
- When code seems shared, test in this order. It changes with one request: it stays in that use case, even if a near-copy exists. It is a technical mechanism: infra. It is a stable domain concept that several modules use: a named domain library, with the reason written down. It has no I/O, and the import rules list it by name, apart from the business modules. It is meant to be public: a published package.
- Where a schema validates a concept, the schema is the source and the type is inferred from it. Where consumers need the list at run time, the list is the source and the type is derived from it. A list written a second time in the same package is duplication, and so is a type: before declaring one, look for the type that the schema, the query, the module or the library already gives, and import it, extend it or derive from it. When a second file needs a shape, its owner exports it under a name, so nobody rebuilds it from a function's parameters. Two repetitions are right. Each use case declares its own dependencies, and two shapes with different owners stay apart even when they match today, such as what a request accepts and what a table stores: the type check at the call between them reports a drift.
- No magic text or number. A closed set of values the code returns, stores or compares, such as the statuses of an outcome or the kinds of an event, is one constant that holds every option, and its type is derived from it, so no second list has to be kept in step. The code that produces a value and the code that compares it both use the constant, never the text. A limit, a duration or a separator is a named constant, even when it is used once. A constant lives with its owner: in the slice when one slice uses it, at the module's root when several do. No file gathers the constants of the whole app. What a protocol, the platform or a library already defines stays as it writes it, such as a request method or a protocol's status code, and so do zero, one and the empty text where they mean just that. A key that two processes must spell identically is always shared.
- Import rules enforce every prohibition in the table below that a tool the project has can express, and forbid cycles with type imports counted: a cycle that only types close today is closed by a value tomorrow. A new project sets them up in the simplest tool that can. A project that exists gets a new tool only when the user agrees. Where no check holds a prohibition, review does, and the report says so. A boundary about intent is written in the nearest `AGENTS.md` and held by review, never approximated by a rule.

## Where code lives

The paths are those of the TypeScript reference, in a repository with several packages. In another language, keep the shape and use that language's own file names. In a single app, the same folders sit inside its source root, each with one entry point and none of them a package: `src/<module>/`, `src/infra/` and `src/composition/`. The framework's routing folder keeps only the files the framework requires there.

| Path | Holds |
| --- | --- |
| `libs/<module>/` | One business module, with a folder per use case and its tests inside |
| `libs/<module>/index.ts` | The module's entry point: use cases and their types |
| `libs/infra/db/` | Schema, migrations and every query |
| `libs/infra/<name>/` | Another technical library, such as a logger or a provider's client |
| `apps/server/src/composition/` | The composition root, one file per module |
| `apps/server/src/routes/` | Transport, one file per group of routes. Each receives the dependencies of one module. |
| `apps/server/src/server.ts` | Builds the app: calls each builder once, mounts the transport and exports the API contract |
| `apps/server/src/main.ts` | Reads the configuration, opens the database client and starts the app |
| `apps/server/tests/` | Tests through the real app |

## Adding a use case

Work from the inside out.

1. Persistence: change the schema, create the migration and read it, add the query, and test the query against the real schema, in the database library's own tests.
2. The use case. One with decisions of its own may be tested directly, with plain functions as its dependencies.
3. Export it from the module's entry point.
4. Wire it in the composition root.
5. Expose it in the transport, and test it through the real app: the success and each refusal. Every use case has this test.
6. Run every check the project has.

## Decisions

| Question | Answer |
| --- | --- |
| A rule two use cases share? | A pure function at the module's root, with its own test |
| Two use cases look alike? | Leave them |
| Which failures are outcomes? | The ones a caller can act on |
| A check before a write? | Prefer one statement that does both, so two requests cannot race |
| The transport needs a value list the database owns? | It keeps its own copy, since transport does not import infra, and a test compares the two. Any other copy is duplication to remove. |
| A response states a conversion, such as a date to text? | The schema performs it and the handler calls it, so reading and writing cannot disagree |
| The transport needs something a module does not export? | The module's entry point grows an explicit export, or the behaviour belongs elsewhere. Never a deeper import. |
| A SQL condition repeats a rule the code owns? | It says which rule it expresses, and a test through the transport holds it to that rule |
| An external provider? | An infra library of its own. The use case declares a function type, and the provider's responses are validated at that edge. |

## Who may import what

| From | May import |
| --- | --- |
| Transport | A module's entry point, and the composition root where the framework gives it no other way to receive its dependencies. Never infra, never a file inside a module. |
| Composition root | Every module's entry point, and infra. In a single app whose domains hold screens, infra only and no domain, so it never reaches a piece of interface. |
| A use case | Its module's root files, infra and domain libraries. From the database library only types: a query arrives as a dependency. From a sibling use case only a type, never its behaviour. |
| A module | Never another module, not even its entry point or a type, and no app. What it needs from another module arrives as a dependency, wired from that module's entry point: by the composition root, or by the adapter in a single app whose domains hold screens. |
| Infra | No business module |
| A domain library | No business module and no infra |
| The routing folder, in a single app | A domain's `index.ts`, and nothing else of a domain. Never the composition root or infra. |
| An adapter inside a use case's folder, in a single full-stack app | Its own use case, the framework, the composition root and another domain's `index.ts` |
| Framework and container packages | Only inside the app, and the container only in the composition root. In a single app, never in a use case file or a module's root file. |
| A frontend | From the server, only the type of the API contract. Never the database library, not even for a type. |

## Library guidance

Use official skills and version-matched documentation for how a framework or a library works. Apply these conventions when deciding where code belongs and how the parts interact.

## References

- [TypeScript](references/typescript.md): the shape of a use case and of a module.
- [Fastify and tRPC](references/fastify-trpc.md): transport and the API contract.
- [Drizzle and Postgres](references/drizzle.md): persistence.
- [InversifyJS](references/inversify.md): the container.

In another stack, every convention above still holds, and the framework decides the mechanics.

In a project that exists, its explicit constraints win, and so does an architecture it already has: where behaviours are built in a consistent shape of its own, new code goes where that shape puts it, keeps these principles inside it and copies no bad practice it carries. In a project that has just started, new code follows these conventions whole. Code that is already there is not moved to add a behaviour: propose that change, and report each convention you could not apply, with what kept you from it.
