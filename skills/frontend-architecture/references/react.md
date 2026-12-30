# React

Where the [frontend conventions](../SKILL.md) live in a React app. Paths are inside `apps/web/src/`, or inside `src/` in a single app.

| Convention | Place |
| --- | --- |
| A domain | `<domain>/`, with one folder per behaviour and `index.ts` as the entry the routes import. Screens are `.tsx`. A `.ts` module imports no React, unless it is a `use-*.ts` hook. A type-only import does not count. |
| API client | `libs/api/`. `index.ts` creates the client and exports the response types. `errors.ts` classifies failures. |
| Facades | `libs/<library>.ts`, one per third-party client library. A technical capability that needs more than one file is a folder, `libs/<capability>/`, with its own `index.ts`. |
| Server-state cache | `libs/query/` is the shared integration: it creates the query client, holds its provider and exposes the library's own API as it is, with no wrapper around it. The composition connects the provider to the app. A domain's queries, and its mapping from data names to screen names, sit in the folder of the behaviour that owns them, or at the domain's root when several share them. The file is named for what it holds, such as `list-tasks-query.ts`, and `queries.ts` is that name when it holds the queries of the whole domain. |
| URL state | A schema in the domain, applied by the route. Its file is named for what it holds, such as `task-filters.ts`, and `filters.ts` is that name when it holds the filters of the whole domain. |
| Client-only state | A module-level store for what outlives every screen, such as a preference. A store per instance for what belongs to one screen but to more than one component in it, reached through the domain's `use-*.ts` hook: a component never imports the store or the state library. That hook is the React boundary and nothing else: no state of its own, no synchronising effect, no task to run. Use the second only when a `useState` would have to be passed down the tree. |
| Forms | The form library holds the values. The validation schema is built inside the component, so its messages are translated. A field shows its errors through the UI library's error component, which receives all of them. |
| Messages | `i18n/` and `locales/`. A message is declared in the file that uses it. `aria-label`, `title` and `placeholder` are messages too. Numbers and dates are formatted by the locale. Extract the catalogue after touching copy. |
| Tests | `<domain>/tests/`. Shared render helpers and network handlers are in `test/`. One helper mounts the route tree in a memory router, for a screen. Another renders a piece that takes everything as props. |
| Shared components and tokens | `libs/ui`, outside the app, or `src/ui/` in a single app. The app declares no theme. React and React DOM are peer dependencies of the library. |

## Inside a component

- Two things never enter a store: data a query already owns, and a result another owner produced. Either would make one fact answerable from two places.
- A query that several parts of a screen read is subscribed to by each consumer, with the `select` that names what it draws. Never once at the top and passed down.
- An event handler stays inline only while it does one thing. When it reads a second value, awaits or branches, it becomes a named `handleXxx` function.
- Optional content is `condition && <Component />`. Exclusive branches are two explicit conditions, `{ok && <A />}` beside `{!ok && <B />}`. No nested ternary in JSX. A conditional that produces a value is a named function with early returns.
- Tailwind: token utilities only. No arbitrary value, no `dark:` in a screen, and no class built by concatenation, because Tailwind reads the source as text.

## Enforced by

- dependency-cruiser: a domain is imported only through its `index.ts`, like a capability folder such as `libs/api/`, a facade is the only importer of its library (the rule lists the libraries, so add each new facade to it), and a `.ts` module in a domain that is not a `use-*.ts` hook stays React-free.
- `src/tests/structure.test.ts`, a test the project writes: it globs the source and fails on a broken folder rule, such as a folder named for a technical bucket like `components`, `hooks` or `utils`.

## Official guidance

Read these for how to write the code. This file only says where it goes.

| For | Source |
| --- | --- |
| React rendering and performance | Skill `vercel-react-best-practices`, from [`vercel-labs/agent-skills`](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices) |
| Components and the registry | Skill `shadcn`, from [shadcn/ui](https://ui.shadcn.com/docs/skills) |
| HTML, CSS and browser APIs | Skill `modern-web-guidance`, from [`GoogleChrome/modern-web-guidance`](https://github.com/GoogleChrome/modern-web-guidance) |
| TanStack Query, Form and Table | Skills inside the installed packages when present (`node_modules/@tanstack/<package>/skills/`), otherwise <https://tanstack.com/llms.txt> |
| tRPC client | Skills inside the installed package, `node_modules/@trpc/client/skills/` |
| Tailwind CSS | <https://tailwindcss.com/docs> |
| Lingui | <https://lingui.dev> |
| Testing Library | <https://testing-library.com/docs/> |
| MSW | <https://mswjs.io/docs/> |

`pnpm dlx @tanstack/intent@latest list` lists every skill found inside the installed packages. Install a skill from a repository with `pnpm dlx skills add <repository> --skill <skill>`, after reading it.
