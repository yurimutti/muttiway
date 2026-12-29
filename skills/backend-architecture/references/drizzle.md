# Drizzle and Postgres

Where the [backend conventions](../SKILL.md) live when persistence is Drizzle on Postgres. Drizzle's documentation says how to write a schema, a query or a transaction. This file says where each one goes and who owns it.

| Drizzle teaches | Here |
| --- | --- |
| How to define a schema | One schema for the whole system, in `libs/infra/db/schema.ts` |
| How to run a migration | Migrations are generated from the schema with `pnpm db:generate` and committed in `libs/infra/db/migrations/`, with their metadata. Read the generated SQL before committing it: a rename is generated as a drop plus an add, which deletes data, and that is the case to fix by hand. Name a migration for the change, not for the table. `pnpm db:migrate` applies them as its own step of a release, never at boot. |
| How to write a query | A function in `libs/infra/db/queries/<concern>.ts`, grouped by concern and not one file per table. It takes the database client as its first argument and is exported from `libs/infra/db/index.ts`. |
| How to use a transaction | A query that needs one alone owns it. A use case that needs several writes together declares a `withTransaction` dependency and passes the transaction to the queries that take one as their first argument. The composition root binds it. |

- A business module imports only types from `libs/infra/db`, never a query, and an import rule enforces it. The composition root passes each query to the use case that declared the need.
- A query is tested in `libs/infra/db/tests/` against an in-memory Postgres with the real migrations. The helper for that is local to the database library, because `libs/test-utils` sits above it and serves every other suite.
- Nothing outside `libs/infra/db` imports Drizzle, except a test and `libs/test-utils`, which prepare or read a row. An import rule enforces it. A technical library that owns tables of its own is added to that rule by hand.
- `$type<>()` on a column and `sql<T>` on a projection are compile-time claims. A `jsonb` column a caller reads inside, or a `text` column that holds a closed set with no constraint behind it, is `unknown` until the module that owns the concept validates it.
- A SQL condition that repeats a rule the code owns says which rule it expresses, and a route test holds it to that rule.
- A database enum is derived from the options of the schema that validates it, and a test in `libs/infra/db/tests/` compares the two.

## Official guidance

| For | Source |
| --- | --- |
| Drizzle | <https://orm.drizzle.team/llms.txt> |
| Postgres | Skill `supabase-postgres-best-practices`, from [`supabase/agent-skills`](https://github.com/supabase/agent-skills). It is maintained by Supabase, not by the Postgres project. |
| PGlite, the in-memory database of the tests | Skill `pglite`, from [`electric-sql/pglite`](https://github.com/electric-sql/pglite) |
