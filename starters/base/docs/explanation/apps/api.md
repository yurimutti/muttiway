# `apps/server`

`apps/server` is the only HTTP composition root. Fastify routes validate
transport shape, invoke one application slice, and translate its outcome to
HTTP. Each product route declares its request and response shapes once, as a
tRPC procedure with `.input()` and `.output()`; the `AppRouter` type the web
client reads is inferred from those declarations.

## Plugin order

The order in `src/server.ts` is part of the security and availability contract:

1. body limits, security headers, and CORS;
2. public system endpoints (`/health/live`, `/health/ready`);
3. product route groups, under `/trpc`.

## Health

`GET /health/live` checks nothing. `GET /health/ready` runs `database`
(`select 1`) and `migrations` (the latest bundled migration is recorded in
`drizzle.__drizzle_migrations`, drizzle's own rule) in parallel: `200` when
all pass, `503` otherwise. A check that has not answered after two seconds is
reported as `timeout`; the reason for a failure is logged, never returned.

## Tasks

Nothing here decides a rule. `tasks.create` takes a title, trimmed and not
empty, and answers `{ taskId }`; a title above the limit is
`UNPROCESSABLE_CONTENT`, decided by the slice and saved nowhere.
`tasks.list` is one page of every task, newest first — `page` defaults to
`1`, `pageSize` to `25` with a ceiling of `100` — with `total`, and each
`createdAt` as ISO text. `tasks.complete` takes `{ id }`: an id that names no
task is `NOT_FOUND`, and completing a task twice is not an error.

## Validation and errors

Transport Zod stays in route files so the exported `AppRouter` client remains
typed. A refused input is tRPC's `BAD_REQUEST`, and a refusal a slice names is
the `TRPCError` the route maps it to. `src/trpc.ts` replaces the message of an
unexpected failure with `internal error` and drops its stack. Outside `/trpc`,
`src/server.ts` keeps not-found, payload-too-large, other client errors, and
opaque internal failures on one JSON contract, `{ error }`. Internal exception
details are logged rather than returned.

## Tests

Server tests call the real Fastify app over the package harness with the real
migrations behind it. `contracts.test.ts` pins the vocabulary a route mirrors.
Cross-app acceptance behavior lives in root `e2e`. See
`docs/how-to/write-a-test.md`.
