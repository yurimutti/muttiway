# Agent Guide — `apps/server`

Extends `../../AGENTS.md`. This app is the Fastify HTTP composition root and
the only place transport concerns belong.

- Routes validate and translate HTTP, invoke one business-module slice
  (through its module's `index.ts`), and map its outcome. Business
  workflows do not live here.
- HTTP-shape Zod stays in the route so the exported `AppRouter` client remains
  typed. A refusal is a `TRPCError` with the code the route chose;
  `apps/server/src/trpc.ts` replaces the message of an unexpected failure, and
  everything outside `/trpc` follows `apps/server/src/server.ts`'s `{ error }`
  contract.
- tRPC applies both schemas of a procedure: `.input()` parses the request and
  `.output()` parses the response. A response schema that only describes a
  conversion the handler writes by hand is two declarations that can disagree.
  When a response schema states a conversion, such as `Date` to ISO text, make
  the schema perform it (`wireDate` in `apps/server/src/validation.ts`) and let
  the handler return the value untouched: one declaration, read and write in
  agreement.
- A route's duplicated `z.enum` is mandated, not sloppy: `routes-no-direct-infra`
  forbids importing `libs/infra/*` here, with no type-only exemption. Give the
  mirror a drift guard in `apps/server/tests/` (which may import infra) instead
  of forcing the import. See `docs/explanation/data-boundaries.md`.
- Every product route is a tRPC procedure built on `publicProcedure`
  (`src/trpc.ts`) and mounted through `buildAppRouter` in `src/server.ts`,
  never a plain `.get`/`.post`/`.delete` — the `AppRouter` type is inferred
  from those declarations, not hand-written. Only `/health/*` is plain Fastify.
- Composition reads environment and constructs dependencies. Libraries receive
  validated injected configuration rather than reading ambient environment.
- Read `docs/explanation/apps/api.md` before changing the HTTP surface or the
  plugin order.

## Composition root files

`src/composition/<module>.ts` — one file per business module that needs
wiring (currently `tasks`), plus `health`, which builds the readiness
checks `GET /health/ready` runs. Each exports one `build<UseCase>Deps(db)`
function per route handler that adapts real infra (`deps.db`, ...) and
other modules' `index.ts` capabilities into the exact narrow dependency
shape that module's slice declared — this is the composition root, in the
sense root `AGENTS.md`'s "Modules and slices" section defines it.
`src/composition/container.ts` binds each builder to its own token in an
InversifyJS container, resolved from the `Database` binding, and
`server.ts` reads the composed object at the route-mount line
(`tasks: tasksRoutes({ list: container.get(LIST_TASKS_DEPS), ... })`) — a
route file receives only the narrow composed object, never `deps` (the
whole `ApiDeps` bag) or the container itself.

When a module needs something from another module, its composition
builder imports that module's `index.ts` (never a deep path) and adapts
the real function into the declared type — same rule as any other
consumer, composition root included. Adding a new route for a module
means adding to (or creating) its composition file and binding the builder
in `container.ts`, not constructing dependencies ad hoc inside the route.

## Route → module usage

`pnpm architecture` blocks a route from reaching `libs/infra` directly
(`routes-no-direct-infra`) and from deep-importing a business module's
internals (`routes-no-module-internals`) — a module's `index.ts` is the
only structurally reachable file, both by package `exports` and by
`tsconfig.json`'s non-wildcard `paths` entry, so there is no `"./*"` escape
hatch to review around.

- A module may deliberately expose more than one entry point — a route
  composing several is normal, not a violation.
- If a route needs something not currently exported, that's a module-design
  decision, not a route workaround: the module's `index.ts` grows an
  explicit new export, or the behavior belongs somewhere else entirely. See
  the target module's own `AGENTS.md` and `architecture-review`.

Use `security-review` for CORS, trusted origins, secrets, or outbound URLs.
Use `architecture-review` when a route needs new behavior rather than
transport translation.
