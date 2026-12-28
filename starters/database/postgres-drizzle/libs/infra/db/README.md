# @acme/infra-db

The persistence library. It owns the Drizzle schema, the migrations and every
database query; business rules, application orchestration and HTTP contracts
belong outside this library.

## Dependencies

- Internal: none.
- External runtime: Drizzle ORM and `postgres`; migrations use `drizzle-kit`.

## Usage / Development

Bootstrap from the monorepo root with `pnpm install`.

- Generate migrations: `pnpm db:generate` (or `pnpm --filter @acme/infra-db db:generate`)
- Run migrations: `pnpm db:migrate` (or `pnpm --filter @acme/infra-db db:migrate`)
- Open Drizzle Studio: `pnpm --filter @acme/infra-db studio`
- Validate from the root: `pnpm typecheck`, `pnpm lint`, `pnpm test`

## Documentation

See [Database module](../../../docs/explanation/modules/db.md).
