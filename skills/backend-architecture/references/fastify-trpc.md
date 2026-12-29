# Fastify and tRPC

Where the [backend conventions](../SKILL.md) live when the transport is tRPC on Fastify, with Zod. Paths are inside `apps/server/`.

| Convention | Place |
| --- | --- |
| Transport | `src/routes/<resource>.ts`: a function that receives the dependencies of one module's use cases and returns a tRPC router. A module may have more than one. |
| Validation | A Zod input schema on each procedure. An output schema only where the response states a conversion. Environment variables are parsed once, in `src/env.ts`. |
| Outcome to protocol | The procedure maps each refusal to a `TRPCError` with a specific code. Anything that throws reaches the client as `internal error`. |
| The app | `createApp(deps)` in `src/server.ts`. It mounts the routers and the health routes. `src/main.ts` only starts it. |
| The API contract | The `AppRouter` type exported by `src/server.ts`. A frontend imports the type and nothing else. |
| A conversion in a response, such as a date to text | One schema in `src/validation.ts` that performs it, which the handler calls |
| A value list the database owns | A copy in the route, compared with the source by a test in `tests/` |
| API tests | `tests/`, through one harness file, `tests/harness.ts`. It builds the real app in process, over an in-memory Postgres with the real migrations, and gives the test a typed client. |

Fastify, tRPC and Zod schemas for transport are imported only in `apps/server`. A business module never imports them.

OpenAPI is left out while tRPC's own support is in alpha. Check <https://trpc.io/docs/openapi> before adding it.

## Official guidance

| For | Source |
| --- | --- |
| tRPC | Skills inside the installed packages: `node_modules/@trpc/server/skills/` |
| Fastify | Skill `fastify-best-practices`, from [`mcollina/skills`](https://github.com/mcollina/skills) |
| Zod | <https://zod.dev/llms.txt> |
