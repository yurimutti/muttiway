# Architecture

## The shape

```text
apps/                       how a process runs
  api/src/
    main.ts                 environment, listen, shutdown
    server.ts               Fastify, health checks, tRPC
    composition.ts          dependency injection, with Inversify
    router.ts               the API contract
    transport/              tRPC procedures, one file per module
<!-- web -->
  web/src/                  React with Vite
    routes.tsx
    features/<domain>/      screens and their state
<!-- /web -->
<!-- site -->
  site/src/                 Next.js
    app/                    routing only
    features/<domain>/      pages, server actions, UI
<!-- /site -->
libs/                       what the system does
  modules/<module>/
    index.ts                the only public surface
    <slice>/                one behaviour
  infra/<mechanism>/        database and other tools, with no business rules
<!-- ui -->
  ui/src/                   shadcn/ui components and the theme
<!-- /ui -->
tests/                      checks that belong to the whole repository
tools/                      this repository's own lint rule
```

## How a request travels

```text
HTTP, tRPC procedure, use case, database
```

1. The procedure validates the input with Zod.
2. It calls one use case from the context.
3. The use case returns a named outcome.
4. The procedure turns the outcome into a result or a `TRPCError`.

Only step 1 and step 4 know tRPC. A use case can be called from a script or a scheduled task without change.

## Why vertical slices

Code that changes together sits together. Adding a behaviour adds a folder instead of editing a controller, a service and a repository.

A slice owns its queries and receives the database directly. There is no repository layer, because one with a single caller only moves the query away from its reader.

## Why explicit dependency injection

Every use case is a function that receives its dependencies as arguments. Inversify connects them in [`composition.ts`](../../apps/api/src/composition.ts), where each binding lists what it needs.

- **No decorators.** Node runs this TypeScript without a build and cannot execute them. It also keeps Inversify out of the business code.
- **Typed tokens.** Binding or injecting the wrong type is a compile error.
- **Resolved at the start.** TypeScript cannot see a missing binding, so `buildUseCases` resolves every use case. A mistake stops the process and every API test, not a user's request.

A slice declares a function type for anything outside its module, such as `ChargePayment`. It never learns which module or provider supplies it.

<!-- ui -->
## Why one UI package

`libs/ui` holds the shadcn/ui components, so every frontend looks the same and an update happens once. They are source code copied into this repository, and you can change them.

Lint and format skip them, so that they stay equal to the originals. `pnpm ui:add` can then add a component without asking whether to overwrite another. For the same reason, `libs/ui/tsconfig.json` turns off two strict options that some components do not pass. The frontends extend it, because they compile the same files.

The package draws what it receives. It imports no module, no database and no API. A component that knows about orders belongs to `features/orders/`.

<!-- /ui -->
## Why types cross the network without generation

`apps/api/src/router.ts` exports `AppRouter`, a type. Frontends import that type and nothing else from the API. Renaming a field breaks their typecheck, not production.

The cost is that only TypeScript clients benefit. Other clients would need an additional contract, such as OpenAPI.

## How the boundaries hold

`.dependency-cruiser.cjs` holds the import rules. `tests/architecture.test.ts` gives each rule a forbidden import and expects it to be rejected, because a rule that never fires looks the same as a clean repository.

## Why there are no comments

A comment is not checked, so it stays after the code changes. `tools/comments.ts` is a lint rule that accepts one form: `// Why: <reason>`, on its own line, for a fact the code cannot show, such as a provider's limit. `tests/comments.test.ts` proves that it rejects everything else.

## What is missing on purpose

- **Sign-in.** Every procedure is public. Add authentication before storing anything that belongs to a user, and check ownership inside the use case.
- **A real payment provider.** `charge-payment` is an example.
- **Deployment.** Nothing here chooses a host.
