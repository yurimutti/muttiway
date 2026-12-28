# @acme/server

The HTTP API for Acme. It owns Fastify routes, tRPC procedures, request
validation, response mapping, and production wiring; domain decisions belong in
the business modules under `libs/` (`@acme/tasks`, …) or lower packages, and
no frontend logic should live here.

## Dependencies

- Internal: the business modules under `libs/` (`@acme/tasks`),
  `@acme/infra-db`, `@acme/infra-logger`.
- External runtime: Fastify, `@fastify/cors`, `@fastify/helmet`,
  `@trpc/server`, `inversify`, `zod`.

## Usage / Development

Bootstrap from the monorepo root with `pnpm install`.

- Run locally: `pnpm dev:server`
- Run the package entrypoint: `pnpm --filter @acme/server dev`
- Validate from the root: `pnpm typecheck`, `pnpm lint`, `pnpm test`

## Documentation

See [API architecture](../../docs/explanation/apps/api.md).
