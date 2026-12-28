# Drizzle and Postgres

Where the [backend conventions](../SKILL.md) live when persistence is Drizzle on Postgres. Drizzle's documentation says how to write a schema, a query or a transaction. This file says where each one goes and who owns it.

| Drizzle teaches | Here |
| --- | --- |
| How to define a schema | One schema for the whole system, in `libs/infra/db/schema.ts` |
| How to run a migration | Migrations are generated from the schema with `pnpm db:generate` and committed in `libs/infra/db/migrations/`. Never edit one by hand. `pnpm db:migrate` applies them, as its own step in a release. |
| How to write a query | A function in `libs/infra/db/queries/<module>.ts` that takes the database as its first argument, exported from `libs/infra/db/index.ts` |
| How to use a transaction | The query that needs it owns it. A use case never opens one, because it never sees the database. |

- A business module imports types from `libs/infra/db`, never a query. The composition root passes each query to the use case that declared the need.
- A query is tested in `libs/infra/db/tests/` against an in-memory Postgres with the real migrations, from `libs/test-utils`.
- Nothing outside `libs/infra/db` imports Drizzle or writes SQL.
- `$type<>()` on a column and `sql<T>` on a projection are compile-time claims. A `jsonb` column a caller reads inside, or a `text` column that holds a closed set with no constraint behind it, is `unknown` until the module that owns the concept validates it.
- A database enum is derived from the options of the schema that validates it, and a test in `libs/infra/db/tests/` compares the two.

## Official guidance

| For | Source |
| --- | --- |
| Drizzle | <https://orm.drizzle.team/llms.txt> |
| Postgres | Skill `supabase-postgres-best-practices`, from [`supabase/agent-skills`](https://github.com/supabase/agent-skills). It is maintained by Supabase, not by the Postgres project. |
| PGlite, the in-memory database of the tests | Skill `pglite`, from [`electric-sql/pglite`](https://github.com/electric-sql/pglite) |
