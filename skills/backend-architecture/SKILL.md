---
name: backend-architecture
description: Where code belongs in a backend and what may depend on what, in any framework, covering business modules, use cases as plain functions that receive their dependencies, named outcomes, persistence in one library with queries passed in as functions, one composition root and a thin transport. It does not teach a framework or a library. Its references say where each convention lives with TypeScript, Fastify, tRPC, Drizzle and InversifyJS. Use when adding or reviewing a module, a use case, an endpoint, a query, a migration or an API error.
---

# Backend architecture

## Conventions

- Business code lives in modules, one per vocabulary. Each use case has its own folder. There are no `controllers`, `services`, `repositories` or `utils` folders: a folder is named for what the code does.
- A use case is a plain function, `useCase(deps, input)`. It declares the functions it needs as narrow types of its own. It never receives the database, the framework or a container.
- Repeating a dependency's type in each use case that needs it is expected. Repeating its implementation is not.
- A use case returns a named outcome for every result the caller can act on, refusals included. Bugs and outages throw, and the client sees only a generic error.
- Everything that knows the database lives in one infra library: schema, migrations and queries. A query is a function that takes the database as its first argument.
- Prefer the library's or the platform's own primitive to a wrapper, and write no abstraction over a provider for an implementation that does not exist. A constraint, a transaction or a policy in the database is the truth. A sentence in a document does not replace it.
- One composition root, inside the app, joins modules to infra. It has one builder per use case, which closes over the database and returns that use case's dependencies. A dependency-injection container is imported only there.
- Configuration enters through the composition root, validated. A library receives it as an argument and never reads the environment.
- Transport is thin: validate, call the use case, map each outcome to the protocol. Framework imports stay in the app. The transport of a module receives that module's dependencies and nothing else.
- The API contract is one type or schema that the server exports. A client imports only that.
- Validate at every untrusted edge: request input and output, environment variables, and what a provider returns. Inside, trust the types. A type written on a column or on a query is a claim, not a check.
- A value changes shape in one named place, owned by the module that owns the concept.
- Every read and write is scoped to the user it belongs to. Identity comes from the session, never from a value the client sends.
- A module's entry point is its only public surface, and it is not a convenience barrel: an export exists because the transport calls it or the composition root needs it. A use case never imports another use case. A module never imports another module: one declares a function type, and composition passes the other's function.
- A check enforces the import table below.

## Where code lives

| Path | Holds |
| --- | --- |
| `libs/<module>/` | One business module, with a folder per use case and its tests inside |
| `libs/<module>/index.ts` | The module's entry point: use cases and their types |
| `libs/infra/db/` | Schema, migrations and every query |
| `libs/infra/<name>/` | Another technical library, such as a logger or a provider's client |
| `apps/server/src/composition/` | The composition root, one file per module |
| `apps/server/src/routes/` | Transport, one file per module |
| `apps/server/src/server.ts` | Builds the app from its dependencies and exports the API contract |

## Adding a use case

Work from the inside out, and finish each step with its test.

1. Persistence: change the schema, generate the migration, add the query.
2. The use case, tested with plain functions as its dependencies. It needs no database.
3. Export it from the module's entry point.
4. Wire it in the composition root.
5. Expose it in the transport, and test it through the real app.
6. Run every check.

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
| An external provider? | An infra library of its own. The use case declares a function type, and the provider's responses are validated at that edge. |

## Who may import what

| From | May import |
| --- | --- |
| Transport | A module's entry point. Never infra, never a file inside a module. |
| Composition root | Every module's entry point, and infra |
| A use case | Its module's root files, and types from infra |
| A module | No other module's inner files, and no app |
| Infra | No business module |
| Framework and container packages | Only inside the app |
| A frontend | Only the type of the API contract |

## Library guidance

Use official skills and version-matched documentation for how a framework or a library works. Apply these conventions when deciding where code belongs and how the parts interact.

## References

- [TypeScript](references/typescript.md): the shape of a use case and of a module.
- [Fastify and tRPC](references/fastify-trpc.md): transport and the API contract.
- [Drizzle and Postgres](references/drizzle.md): persistence.
- [InversifyJS](references/inversify.md): the container.

In another stack, apply the conventions and let the framework decide the mechanics.
