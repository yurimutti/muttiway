# Agent Guide — `apps/web`

Extends `../../AGENTS.md`. Read that first; this file only states what's
different or additional for the frontend.

## Purpose

Next.js App Router app, organized by vertical (what code does), never by
technical type — no `components/`, `hooks/`, `utils/` folders. The full
statement (slices, i18n, state, tests, `AppFrame`, `DataTable`) lives in
`docs/explanation/apps/web.md`; this file does not restate it.

## Frontend Conventions

- No `shared/`. A grab-bag groups by technical type, which this app never
  does. Cross-vertical infrastructure gets its own vertical instead —
  `api/`, `backend-status/`, `query/` — named for what it does, same as any
  other slice.
- A vertical's public surface is its `index.ts`; a file inside it that
  isn't re-exported is private to that vertical. Dependency-cruiser
  enforces this (`web-vertical-index-only`, `web-vertical-no-cross-deep-imports`)
  for `api`, `backend-status`, `query` and `tasks`. The remaining verticals
  (`app-shell`, `i18n`) may still be deep-imported from `app/` until the
  same enforcement is scoped onto them too.
- A `.ts` module in a vertical stays React-free
  (`area-contracts-stay-react-free`); the screens are `.tsx`.
- `libs/` is reserved for thin third-party wrapper/facade files
  (`libs/zod.ts`, `libs/trpc.ts`, `libs/react-query.ts`) — never a place
  for business logic. A facade re-exports its package under one name so a
  version bump or provider swap touches one file, enforced by
  dependency-cruiser (`web-facade-only-for-third-party-clients`): nothing
  outside `libs/` may import `zod`, `@trpc/*` or `@tanstack/react-query`
  directly.
- `libs/ui` owns every design token; this app inherits the theme and
  never declares one.
- API responses are typed through `AppRouter` and `inferRouterOutputs`
  (`RouterOutput` in `api/index.ts`). Do not re-parse one with Zod — the tRPC
  link is the contract, and a second schema duplicates it rather than
  tightening it. Zod here is for URL search params and forms. Where a shape
  must still be re-declared, tie the mirror back to `RouterOutput` so drift
  fails typecheck. See `docs/explanation/data-boundaries.md`.
- Two vocabularies, one boundary. Data keeps the domain's name (a
  `createdAt` stays `createdAt`); screens, routes and folders are named
  after the user's job — `tasks`. A module usually spans several procedures,
  so it is named for the job, not the procedure. The mapping lives in the
  vertical's `queries.ts` and its message constants, and nowhere else.
- No literal text. Strings are Lingui messages declared with the `msg`
  macro, in the file that uses them, rendered through `i18n._(…)`.
  `aria-label`, `title` and `placeholder` count. Numbers and dates go
  through `Intl`. Run `pnpm --filter @acme/web i18n:extract` after
  touching copy.
- State has four owners and they don't overlap: React Query for anything
  from the API, the URL for selection and filters, zustand for client-only
  state, `useState` for what dies with the component. Derive rather than
  store — no `useEffect` to keep two copies of the same fact in sync, and
  nothing copied out of the query cache into a store.
- zustand covers two shapes, and the difference is the lifetime, not the
  library. A module-level store (`create`) holds what outlives every
  screen: a preference someone chose (`i18n/locale-store`). A store built
  per instance (`createStore` from `zustand/vanilla`, handed to consumers
  through one React context) holds what belongs to one screen but to more
  than one component in it. Reach for the second only when a single
  `useState` would have to be threaded through the tree as props.
- Data a query already owns never enters a store. A store holding it would
  make one fact answerable from two places.
- A per-instance store is reached through a domain facade, never
  directly: components import a `use-*.ts` hook, not the store file or
  `zustand`, so the state library can be replaced without touching a
  screen. The facade is the React boundary and nothing else — no state of
  its own, no synchronizing effect, no task to run.
- A query every part of a screen reads is subscribed to per consumer,
  with the `select` that names what that consumer draws — never once at
  the top and passed down.
- `src/app` is routing only: a `page.tsx` or `layout.tsx` imports a
  vertical and mounts it, and validates URL state with the vertical's Zod
  schema. Data stays in client components, through React Query and the
  tRPC client — no Server Component data fetching, server action or route
  handler. The screen a server page mounts carries `"use client"`.
- Structure enters a layout component through a slot, content through
  children. A screen returns content and never positions itself.
- A form with validation uses `@tanstack/react-form` (`useForm`, `form.Field`,
  `form.Subscribe`) with Zod validators, not hand-rolled `useState` +
  `safeParse` plumbing — see `tasks/create-task-dialog.tsx`.
  Per render: zod bakes error text in, so a schema needing copy is built
  inside the component, never a module-level schema with English baked in.
  Render a field's error through `<FieldError errors={field.state.meta.errors} />`
  (plural, from the schema) rather than indexing `errors[0]` or branching text
  in JSX — a validator returning more than one message is for `FieldError` to
  show, not for the field to pick from.
- A submission the server refuses is held by the mutation and rendered by
  the form: `refusalCopy` in `tasks/create-task-dialog.tsx` turns the tRPC
  code into the message, and one `<FieldError>` shows it.
- An event handler stays inline (`onChange={(e) => field.handleChange(e.target.value)}`)
  only while it does exactly one thing. The moment it does more than one —
  reads a second value, awaits something, branches — it becomes a named
  `handleXxx` function the prop references, never a multi-statement arrow
  function or a ternary written inline in the JSX.
- Tailwind: token utilities only. No arbitrary values, no `dark:` in a
  screen (that means a token is missing), no class built by concatenation
  — Tailwind reads source as text, so `text-${tone}` does not exist.

## Conditional rendering

No nested ternaries in JSX (`a ? x : b ? y : z`) — this repo's screens
consistently avoid them, this makes it explicit:

- `condition && <Component />` for an optional single branch.
- Explicit negated conditions for mutually exclusive branches
  (`{ok && <A/>}` next to `{!ok && <B/>}`), not a chained ternary.
- A value-producing conditional (not a JSX branch) extracts to a named
  function with early returns instead of a ternary chain. See
  `src/tasks/create-task-dialog.tsx`'s `refusalCopy()` (sequential
  `if (...) return` guards) for the pattern to follow.
- A ternary in a prop or a plain non-JSX expression is fine. JSX branches
  use the patterns above, and nested ternaries are never acceptable.

## Skills

- `.agents/skills/ui-before-you-build` (root) — read before writing any
  UI here: where components live, what to check before hand-rolling one.
- `libs/ui/.agents/skills/shadcn` — read it explicitly when changing the
  registry-owned component in `libs/ui`; this app only consumes
  `@acme/ui` and does not own the shadcn installation.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
