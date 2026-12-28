# libs/fixtures

**Named task test data, shared across packages.** Without it, every
package that needs a real task to test against — one well under the limit,
one exactly at it, one a character above — ends up hardcoding the same kind of
object inline, duplicated and redefined slightly differently in each
package's own test files.

Pure data, no dependency on any library. That's deliberate: `libs/tasks`
isn't the only consumer — the server suite, root `tests/` and root `e2e/`
also need tasks to test against, and none of them should have to inherit a
dependency just to import a constant.

## A fixture is only evidence of what it contains

The tasks are bare — a title and nothing else — because creating, listing
and completing need nothing more. A test that reads a field these objects never
had cannot tell "the pipeline drops the field" from "the field was never
there".

When a screen starts reading a new field, the fixture has to carry it. And
one task on each side of the limit is the point of the set: a fixture that
is always under the limit proves nothing about the rule that decides which
task is refused.

## Layout

```
tasks.ts       named tasks — SHORT_TASK, TASK_AT_LIMIT, TASK_ABOVE_LIMIT
index.ts       public surface — re-exports all
```

The harnesses that _use_ this data live in `libs/test-utils` — data here,
behavior there.

Each constant's name says what it's for.
