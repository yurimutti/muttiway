# apps/web — the frontend

The product app. Next.js with the App Router, React Query for server
state, and one design system in `@acme/ui`.

The App Router owns routes and layouts only. Data stays in client
components, and the app shell renders in the browser only (`ssr: false`
on its import in `app/(app)/layout.tsx`), because it restores the sidebar
layout from `localStorage`.

## Slices are domains

`src/` has one folder per **domain**, and everything belonging to that
domain lives inside it. There is no `components/`, `hooks/` or `utils/`
folder: those group by technical type, which puts `useTheme` next to
`useTask` and the two never change together.

```
src/
  api/            the backend HTTP contract: client and errors
  app-shell/      frame assembly: navigation as data, the layout routes use
  backend-status/ backend-availability state and the banner that shows it
  i18n/           locale resolution and catalogue activation
  libs/           thin third-party facades only (zod, @trpc/client, React Query)
  query/          this app's React Query client: retry policy and error wiring
  tasks/          list tasks, create one, complete one
  app/            routing only — a route imports a slice and mounts it
  route-error.tsx the error screen each `error.tsx` under `app/` re-exports
```

A slice owns its data (`queries.ts`), its screen, its constants and its
tests. It never positions itself on the page — it returns content, and the
shell decides where that content goes.

A slice's `index.ts` is the only thing a route, a sibling vertical or the
test harness may import; dependency-cruiser enforces it
(`web-vertical-index-only`, `web-vertical-no-cross-deep-imports`).

Those barrels are the one thing `react-doctor` and this repository
disagree about. Its `no-barrel-import` rule asks for the file rather than
the folder, which is a dependency-cruiser error here, and its hits are
mandated `index.ts` imports — so the rule is off in `doctor.config.json`.
The boundary is worth more than the tree-shaking.

There is no `shared/`: a grab-bag by definition groups by technical type,
which is exactly what this app's slices refuse to do. `api/`,
`backend-status/` and `query/` are verticals like any other — each named
for what it does, not for being "shared" — and each exposes only its
`index.ts`; a deep import into one of these from anywhere else is a
dependency-cruiser violation, not a style preference. `libs/` is the one
exception on purpose: it holds thin re-export wrappers around third-party
packages (`zod`, `@trpc/client`, `@tanstack/react-query`) with no business
logic of their own, so every file in it is public and none needs an
`index.ts` — wrapping the package once means a version bump or a provider
swap touches one file instead of every consumer.

## The API client

`api/index.ts` builds one typed tRPC client for the server's `AppRouter`,
pointed at `/api/trpc`, and it is the only file that may import a type from
another app. A slice's `queries.ts` builds `queryOptions` and calls that
client in `queryFn`; a response type is read off the router
(`RouterOutput["tasks"]["list"]`), never declared a second time.

The fetch underneath turns a failed or cancelled request into this app's own
classes (`NetworkError`, `CancelledError`), and `normalizeApiError` reads
them back out of the error the tRPC client wraps them in. `query/` hears
every failed query and mutation: a network failure or a `5xx` the API
answers raises the backend banner, a cancellation is ignored, and anything
it cannot name is logged.

Next serves the browser and rewrites `/api` onto the API at its root
(`rewrites` in `next.config.ts`), so the browser only ever talks to one
origin.

## Two vocabularies, one boundary

Data keeps the domain's name; screens are named after the user's job.

| The API says            | The person sees         | Why                                                                       |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------- |
| `tasks.list`            | Tasks                   | The person looks at their tasks; the procedure is how they arrive.        |
| `UNPROCESSABLE_CONTENT` | That title is too long. | The code is the mechanism; the screen says what happened and what to do.  |
| `completed`             | Completed               | Same word on both sides, and that's fine: it's a word people use already. |

The rule is not "always differ" — it is "don't ship the mechanism's word
to the user unless the screen names that exact thing". The mapping happens
once, at the edge, inside the slice.

## State: four owners, no overlap

- **React Query** — everything that comes from the API. The only source of
  server state.
- **URL** — selection, filters, pagination. Anything that must survive a
  refresh, a shared link, or the back button. A route's `page.tsx` validates
  its `searchParams` with a zod schema and redirects to the address that
  spells the result; every field `.catch()`es a default, because that
  schema runs before any component exists and a throw there blanks the
  screen instead of showing the first page.
- **Zustand** — client-only state, in two shapes that differ by lifetime
  rather than by library. A module-level store (`create`) holds what
  outlives every screen: a preference someone chose, such as the locale
  (`i18n/locale-store.ts`). A store built per instance (`createStore` from
  `zustand/vanilla`) holds what belongs to one screen but to several
  components inside it, and components reach it through a domain facade
  rather than through zustand, so the library can be replaced without
  touching a screen.
- **`useState`** — what dies with the component (text being typed).

Derive instead of storing: the active nav item comes from the pathname.
Nothing to desync, and no
`useEffect` to keep them honest.

## The frame

`AppFrame` (in `@acme/ui`) takes navigation through a slot and
content as children. Region budgets and the responsive contract live in
`libs/ui`, next to the components that implement them.

`(app)` is the product. Its layout mounts `AppShell`, which hands
`AppFrame` the sidebar, the bottom bar and the backend banner; every screen
is a page under it and renders inside it. `/` redirects to `/tasks`.

## Tables

`DataTable` in `@acme/ui` is the reusable half only — TanStack Table
stays headless and the component renders what it hands back. Columns
and copy belong to the screen, which is why `tasks` owns its
`columns.tsx` and the library owns none of it.

Everything runs in manual mode: the server pages, so the table
is told the row count instead of deriving one. TanStack Table v9 tree-shakes
any feature you don't register — including the API that reads cells, so
`columnVisibilityFeature` is registered even though nothing toggles columns
yet.

A screen with a pager is two regions, and only one scrolls: the table sits
in a `min-h-0 flex-1 overflow-auto` box, the pager below it. Both pieces
matter. `min-h-0` is what allows a flex child to be shorter than its
content — without it the box grows past the frame and the frame's
`overflow-hidden` slices whatever hangs out. And the table's own wrapper
is `shrink-0`, because a flex child shrinks by default and that wrapper
clips (it has to, for the rounded border) — so shrinking shows up as the
last row cut in half rather than a scrollbar.

Cell logic that can be wrong lives in exported functions rather than JSX,
tested directly, no rendering involved.

## Text: every string is a message

No literal text in JSX. Strings are declared as Lingui messages with the
`msg` macro, in the file that uses them:

```tsx
const TASKS_COPY = {
  title: msg`Tasks`,
  description: msg`Everything there is to do, and what is already done.`,
} as const;

const { i18n } = useLingui();
<PageHeader title={i18n._(TASKS_COPY.title)} />;
```

Why descriptors rather than `<Trans>` everywhere: the constants stay
centralised and typed, and extraction still works. `aria-label`, `title`
and `placeholder` count as text.

Counts and dates go through `Intl` (`Intl.NumberFormat`,
`Intl.DateTimeFormat`) — never hand-formatted, because separators and word
order differ by locale.

Catalogues live in `src/locales/{locale}/messages.po`; `pnpm --filter
@acme/web i18n:extract` refreshes them. English ships in the bundle
and is active before the first paint — `I18nProvider` renders `null` until
a locale is activated. The others are fetched only when someone switches.

One case needed care: zod bakes its error text into the schema, so a
schema can't be declared before a locale exists. A form builds its schema
per render, inside the component.

## Styling

Tokens live in `libs/ui`; the app inherits them and declares none.
No `dark:` in a screen — if a component needs it, a token is missing.
No arbitrary values (`bg-[#111]`), no class built by concatenation
(`text-${tone}` doesn't exist in the generated CSS; Tailwind reads
source as text). Compose with `cn()`; use `cva` when a component has more
than two appearances.

## Tests

`pnpm test` runs one Vitest project per app and library (the root
`vitest.config.ts` discovers them via `apps/*/vitest.config.ts` and
`libs/*/vitest.config.ts`). `web` is its own project, not layered on a
shared backend config, because the app compiles Lingui macros and its
tests need a transform of their own — `apps/web/vitest.config.ts` hands the
Lingui config path over explicitly, since vitest runs from the repo root
and Lingui resolves its config from the working directory without
searching upward.

Tests sit next to the code they cover, and come in two kinds.

**Pure ones** aim at the parts where being wrong is silent: route
matching (`/` is a prefix of everything), locale negotiation, catalogue
integrity (every destination has a route), error classification and
validation rules.

**Screen ones** render. Testing Library mounts the routes from
`src/test/routes.tsx`, which mirror `src/app` by hand because Vitest
cannot render an async Server Component, and MSW answers the network from
an in-memory archive, so the app's own tRPC client and its own React
Query cache are the ones under test. The one double is navigation: Next
ships no memory router, so `src/test/navigation.tsx` stands in for
`next/link` and `next/navigation` and keeps the address in jsdom's
history. The handlers answer in tRPC's HTTP envelope, which
`src/test/trpc.ts` writes.

The rule that keeps these honest is that a screen test may only assert on
what a person could read — an accessible name, a label, rendered text —
and never on the request it made. Asserting "the handler was called with
`page=2`" is an assertion about how the screen is written; the fake
archive pages for real, so asserting on the rows that came back is an
assertion about what it does. The procedure is in
`docs/how-to/write-a-test.md`.
