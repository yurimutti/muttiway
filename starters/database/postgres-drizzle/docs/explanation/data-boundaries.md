# Data boundaries: where a conversion lives

A value that changes shape between the database, the application and the API
changes it at **exactly one named place**, owned by the module that owns the
concept. This page says how to find that place, and what to do when the
architecture forbids sharing the declaration.

## What this repository does not have

Read this first, because importing a pattern that solves a problem we do not
have is how an abstraction arrives unearned.

- **No text column holding JSON**, and no `jsonb` column yet
  (`libs/infra/db/schema.ts`). There is no parse step to own: **no production
  file under `apps/server` or `libs/` converts a persisted value with
  `JSON.parse`/`JSON.stringify`.** A `z.preprocess` that parses a string out of
  a column is solving someone else's schema.
- **No `numeric`/`decimal`/`real` columns**, so no silent string-for-number.
- **No array columns**, and **no `mode: 'string'` timestamps** — all
  timestamps are `withTimezone: true` at Drizzle's default `mode: 'date'`, so
  `Date` goes in and `Date` comes out. `bigint`/`bigserial` are
  `mode: 'number'`; `count()` carries Drizzle's implicit `mapWith(Number)`.

So the gap is never parsing. It is **validation**, and it is **duplication**.

## Where a conversion goes

Four cases, in the order to test them. They are the sharing rule from
`architecture.md` applied to data shape rather than to behavior.

1. **One slice converts it** → it lives in that slice, even if a near-copy
   exists elsewhere. Small duplication between slices is cheaper than
   coupling.
2. **It is a persistence mechanism several readers share** → `libs/infra/db`.
   The multi-consumer query exception in `architecture.md` covers this, and
   nothing more.
3. **It is a semantic rule about a domain concept** → the module that owns the
   concept, never the caller and never the schema. `AGENTS.md`'s invariant
   names the one that exists: the title limit is written once at
   `libs/tasks`'s module root.
4. **It is a wire format** → the app that owns the transport. `apps/server`
   owns `Date → ISO`.
   `apps/web` owns `Intl` formatting.

There is no fifth case. In particular there is **no global mapper layer, no
`domain/`, no repository per entity, and no `toDto`/`fromDto` pair** — see
`architecture.md`'s "What is deliberately absent", which this page does not
reopen.

## `$type<>()` is documentation, not a guard

Drizzle's `$type<>()` and a `sql<T>` template literal are compile-time
assertions. They narrow what the compiler believes and check nothing at
runtime. The schema has none today. One added later is a claim about a
column, not a guarantee about its contents, and says so at the definition
site. Treat an annotated `jsonb` column as `unknown` until something has
actually validated it.

## Which boundaries validate

**Validate** — a value crossing into the application from somewhere we do not
control:

- provider HTTP responses, with `safeParse` and a typed failure;
- a `jsonb` column read back, when a caller reads inside it;
- a `text` column carrying a closed set with no DB constraint behind it.

A validator must distinguish **absent** from **invalid**. They mean different
things and usually need different handling: a missing `DATABASE_URL` is a
setup step not done yet, a malformed one is a fact worth reporting, and
`apps/server/src/env.ts` answers each with its own message. Collapsing both
into a silent default is how a bad value survives for weeks.

**Do not validate** — a value whose type is already derived from the
declaration that produced it:

- an API response typed through `AppRouter`. The tRPC link is stronger than a
  client-side re-parse, which would duplicate the contract rather than tighten
  it.
- a `pgEnum` column read back: Postgres enforces the domain and Drizzle infers
  the union from the same declaration.

Adding zod for symmetry is a finding in review, not a neutral choice.

## Derive the type; do not write it twice

When the owning module already depends on zod, the schema is the source and
the TypeScript type is `z.infer`. `apps/server/src/routes/health.ts` is the
worked example: `Readiness` is inferred from `readinessSchema`, so a new check
fails to compile rather than drifting, and a file that names the concept
imports the type instead of writing the union again. A row is the same idea
without zod: `TaskRow` in `libs/infra/db/queries/tasks.ts` is inferred from
the table.

A list and its type count as a duplicate too. Where the runtime list is what
consumers need (`TASK_STATUS` in `apps/server/src/routes/tasks.ts`), the
array is the source and the union is derived from it — `z.enum(X)` there,
`(typeof X)[number]` without zod.

A literal list written a second time inside the same package — a `Set`, a
union, a `z.enum` — is duplication with no excuse. Replace it with the schema
it copies.

## Repeated literals: when a vocabulary earns a name

A status, an event name, a provider id, a job state. Three cases, and only
the first gets a constant:

1. **The same literal is produced or compared in more than one file, and
   nothing types the two together** — give it one source and import it.
   A _coordination key_ is always this case: when two processes have to
   produce the identical string for anything to work (an advisory-lock key,
   a singleton key), a second reading verifies nothing, it just has to
   match.
2. **A union is declared once and its constructors and comparisons live
   elsewhere** — that is already the single source. TypeScript checks every
   `return { status: … }` against the union and rejects a comparison
   against a value outside it (`TS2367`). Adding a constant object beside
   the union leaves two definitions to keep in step, which is worse than
   the literal it replaced.
3. **The literal appears once, next to its own explanation** — leave it
   inline. A name for a single use is indirection, not documentation.

A route or a test that restates an importable union is case 2, not case 1:
`apps/server/src/routes/tasks.ts`'s `"title-too-long"` and `"not-found"`
comparisons read `@acme/tasks`' `CreateTaskOutcome` and `CompleteTaskOutcome`,
and a wrong value there fails the build at the comparison. Centralising it
buys readability, never safety.

Slice vocabularies are a deliberate exception to all three: a slice names
the states it answers with in its own words rather than importing a
callee's type.

## Mirror plus drift guard, when sharing is forbidden

Some duplication is **mandated**, not sloppy:

- `.dependency-cruiser.cjs`'s `routes-no-direct-infra` forbids
  `apps/server/src/routes/*` from importing `libs/infra/*`, with no type-only
  exemption. A route's `z.enum` is therefore a copy by design.

For these, the answer is not to force the import. It is to mirror the shape
and make a drift **fail the build**, from a test file the rule exempts:

```ts
// apps/server/tests/contracts.test.ts
expect(TASK_STATUS).toEqual(taskStatusEnum.enumValues);
```

The route's list against the database enum, in the test folder of the app
that depends on both. A mirror without a guard is drift waiting to happen —
and a guard in the wrong package is the import you were avoiding.

A SQL predicate is the same problem with a different answer, because it runs
inside Postgres and can call nothing. `AGENTS.md` settles it: such a
predicate **says which rule it expresses** and is **held to it by a route
test**, never by shared code.

## A schema that documents a conversion should perform it

tRPC applies both schemas of a procedure: `.input()` parses the request and
`.output()` parses the response before it is sent. An output schema that says
`string` beside a handler calling `.toISOString()` by hand is two declarations
that can disagree.

When a response schema states a conversion, make the schema the conversion
(`wireDate` in `apps/server/src/validation.ts`) and let the handler return the
value as the slice produced it. One declaration, read and write in agreement.
Weigh the cost: parsing a long list on the way out is real work, and scoping
the transform to the responses that need it, with a `// Why:` line saying why,
beats applying it everywhere by reflex.

## What review asks

For any changed value that crosses a boundary:

- Which single place converts it, and does the module that owns the concept
  own that place?
- Is the shape asserted or validated? If asserted, what happens when the
  assertion is false?
- Can the reader tell absent from invalid?
- If the declaration is duplicated, is the duplication mandated — and does a
  drift guard fail the build?
- Does a test exist that can fail when the conversion is wrong, with an oracle
  that did not come from reading the implementation?

## Related

- `docs/explanation/architecture.md` — the sharing rule and the dependency
  direction this page specialises
- `docs/how-to/add-a-migration.md` — the column stores a fact, the query
  answers a question
- `docs/how-to/write-a-test.md` — the seam a test controls, and "two readings,
  on purpose"
- `.agents/skills/architecture-review` — placing a conversion
- `.agents/skills/code-review` — reviewing one
