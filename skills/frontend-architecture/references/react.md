# React

Where the [frontend conventions](../SKILL.md) live in a React app. Paths are inside `apps/web/src/`.

| Convention | Place |
| --- | --- |
| A domain | `<domain>/`, with `index.ts` as its entry point. Screens are `.tsx`. A `.ts` module imports no React. |
| API client | `api/`. `index.ts` creates the client and exports the response types. `errors.ts` classifies failures. |
| Facades | `libs/<library>.ts`, one per third-party client library |
| Server-state cache | `query/` creates the query client. A domain's queries, and its mapping from data names to screen names, are in `<domain>/queries.ts`. |
| URL state | A schema in `<domain>/filters.ts`, applied by the route |
| Client-only state | A module-level store for what outlives every screen. A store per instance, reached through a `use-*.ts` hook, for what several components of one screen share. |
| Forms | The form library holds the values. The validation schema is built inside the component, so its messages are translated. |
| Messages | `i18n/` and `locales/`. A message is declared in the file that uses it. |
| App frame | `app-shell/`. Structure enters a layout through a slot, and content through children. |
| Tests | `<domain>/tests/`. Shared render helpers and network handlers are in `test/`. |
| Shared components and tokens | `libs/ui`, outside the app. The app declares no theme. |

## Enforced by

- dependency-cruiser: a domain is imported only through `index.ts`, a facade is the only importer of its library, and a `.ts` module in a domain stays React-free.
- `src/tests/structure.test.ts`: the folder rules.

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
