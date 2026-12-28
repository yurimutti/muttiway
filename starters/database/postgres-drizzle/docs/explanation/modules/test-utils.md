# libs/test-utils

**Shared test infrastructure for every suite above `libs/infra/db`.**
The test database (PGlite + the real migrations) and the poll helper have
one definition; the suites import it.

Test-only by contract: no production entrypoint may import this package.
It depends on `db` — which is why `libs/infra/db` keeps its own dual-backend
test helper (`tests/test-db.ts`, DATABASE_URL or PGlite): db sits _below_
this package, and its tests reaching up the layering would invert it.

## Layout

```
db.ts        createTestDb — PGlite + drizzle + the real migrations
poll.ts      poll(fn, timeout) — wait for background work without sleeping
             blind
index.ts     public surface
```

## Who uses what

- root `tests/` — createTestDb
- `apps/server` tests — a thin `ApiHarness` composes createTestDb +
  `createApp`; root `e2e/` drives the same harness
- `poll` has no caller yet: no suite waits for background work
