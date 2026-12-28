# @acme/test-utils

The shared test harness library. It provides the PGlite database setup and
polling helpers for tests; production code must not import it, and pure
fixture data belongs in `@acme/fixtures`.

## Dependencies

- Internal: `@acme/infra-db`.
- External test/runtime: PGlite and Drizzle ORM.

## Usage / Development

Bootstrap from the monorepo root with `pnpm install`.

- Validate from the root: `pnpm typecheck`, `pnpm lint`, `pnpm test`

## Documentation

See [Test utilities module](../../docs/explanation/modules/test-utils.md).
