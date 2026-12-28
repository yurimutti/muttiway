# Fastify and tRPC

Where the [backend conventions](../SKILL.md) live when the transport is tRPC on Fastify, with Zod. Paths are inside `apps/server/`.

| Convention | Place |
| --- | --- |
| Transport for a module | `src/routes/<module>.ts`: a function that receives the dependencies of that module's use cases and returns a tRPC router |
| Validation of input and output | Zod schemas on each procedure. Environment variables are parsed once, in `src/env.ts`. |
| Outcome to protocol | The procedure maps each refusal to a `TRPCError` with a specific code. Anything that throws reaches the client as `internal error`. |
| The app | `createApp(deps)` in `src/server.ts`. It mounts the routers and the health routes. `src/main.ts` only starts it. |
| The API contract | The `AppRouter` type exported by `src/server.ts`. A frontend imports the type and nothing else. |
| Dates in a response | `wireDate` in `src/validation.ts` |
| A value list the database owns | A copy in the route, compared with the source by `tests/contracts.test.ts` |
| API tests | `tests/`, through the harness in `tests/harness.ts`: the typed client against the real app and an in-memory database with the real migrations |

Fastify, tRPC and Zod schemas for transport are imported only in `apps/server`. A business module never imports them.

OpenAPI is left out while tRPC's own support is in alpha. Check <https://trpc.io/docs/openapi> before adding it.

## Official guidance

| For | Source |
| --- | --- |
| tRPC | Skills inside the installed packages: `node_modules/@trpc/server/skills/` |
| Fastify | Skill `fastify-best-practices`, from [`mcollina/skills`](https://github.com/mcollina/skills) |
| Zod | <https://zod.dev/llms.txt> |
