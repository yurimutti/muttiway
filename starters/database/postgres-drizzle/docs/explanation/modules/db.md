# libs/infra/db

**[DB] — persists what `libs/tasks` decides (Postgres + Drizzle).**
Doesn't validate a request, doesn't decide whether a task may be created.
Doesn't know who's calling it — `apps/server` imports it directly, no HTTP hop
in between.

## Schema

One table, `tasks`: what has to be done and whether it has been.

```
tasks
  id              uuid, generated
  title           text
  status          task_status — open | completed, default open
  created_at      timestamp with time zone, default now()
```

`task_status` is a `pgEnum` declared here. The route that has to name the
same values cannot import this package, so it keeps a copy that
`apps/server/tests/contracts.test.ts` holds to `taskStatusEnum.enumValues`.

`title` is plain `text` with no length in the column: the limit is a rule
`libs/tasks` owns, and a second copy here would have to change with it.

`tasks_created_at_idx` is on `created_at`, the column the list sorts by.

The table has no foreign key yet. One added later gets an explicit `onDelete`
and an explicit index (Drizzle does not auto-index FKs — a join on an
unindexed FK column is a full table scan), and its delete policy is written
down here as the product decision it encodes.

## Client

`client.ts` exports `createDb(url)` and no module-scope singleton: every
caller constructs explicitly from a validated URL at startup, so importing
this package never opens a connection as a side effect. `Database` is the
pg-core supertype that postgres-js, PGlite and a Drizzle transaction all
extend, so one query runs on each without a cast. `schema` is exported
separately so a consumer with a different runtime profile can build a second
client from the same table definitions without forking them — `libs/test-utils`
builds its PGlite client that way.

## Query layer

`queries/*.ts`, one file per domain. Every function takes `db` as an
explicit first parameter rather than importing a client — this is what lets
a test pass a transaction or an in-process database instead of a real
connection. `listTasksPage` returns one page with the count of all tasks,
sorted by `created_at` and then `id`, both descending: two tasks can share a
timestamp, and without the id one of them shows on two pages.
`completeTaskById` is one `UPDATE … RETURNING`, so a repeated completion is a
no-op where read-then-write would race. `withPagination` requires its
`orderBy`, because `LIMIT` without a complete sort lets a row repeat or vanish
across pages.

## Migrations

`drizzle.config.ts` lives inside this package, not at the monorepo root —
`db:generate`/`db:migrate`/`studio` are this package's own scripts, run via
`pnpm --filter @acme/infra-db <script>`. Migrations are numbered
`NNNN_name.sql` files in `migrations/` (today only
`0000_lyrical_frightful_four.sql`) with a `meta/` journal and snapshots.
Migrations are generated and applied against a real Postgres before being
considered done, not just typechecked.

## Testing

No fake transport here — this package's entire job is real SQL (an enum, a
default, an index, an `UPDATE … RETURNING`), and a fake would only prove
Drizzle built the SQL string it was told to build.

Everything runs against a real Postgres via `tests/test-db.ts`:
`DATABASE_URL` when set (CI's Postgres job), PGlite (in-process Postgres)
otherwise — either way the suite applies the real migrations from
`./migrations` first, so the schema under test is the schema that ships, and
no environment skips the suite. The tests cover the task queries
(`tasks.test.ts`) and the readiness probes (`health.test.ts`).

## Layout

```
schema.ts                    tasks, task_status — enum, index
client.ts                    createDb, the Database type + exported schema
health.ts                    pingDatabase, latestBundledMigration, migrationsApplied
queries/
  tasks.ts                   insertTask, listTasksPage, completeTaskById
  pagination.ts              withPagination
drizzle.config.ts            schema/out paths, dbCredentials from DATABASE_URL
migrations/                  NNNN_name.sql
tests/
  test-db.ts                 DATABASE_URL or PGlite — real migrations either way
index.ts                     public surface
```
