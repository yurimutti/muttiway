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
- `useEffect`, `useMemo` and `useCallback` are never the first form reached for, and none of them is forbidden. Before an effect, look for the form that needs none: a value computed while rendering, the handler of the event that causes the work, a `key`, a controlled value whose state is adjusted while rendering, or an API the platform, React or the framework already has. Before memoising, there is a measured cost or a consumer that needs the stable identity. The simplest form that keeps the required behaviour wins, and a hook of these three that stays says what it synchronises with or what it saves. The guard is on the effect, not on a hook's name: an effect is not swapped for another kind of effect, nor moved into a custom hook, to get past it. The sources under Official guidance say how to tell. This file does not repeat them.
- Tailwind: token utilities only. No arbitrary value, no `dark:` in a screen, and no class built by concatenation, because Tailwind reads the source as text.

## Enforced by

- dependency-cruiser: a domain is imported only through its `index.ts`, like a capability folder such as `libs/api/`, a facade is the only importer of its library (the rule lists the libraries, so add each new facade to it), and a `.ts` module in a domain that is not a `use-*.ts` hook stays React-free.
- The official React lint rules, from `eslint-plugin-react-hooks` or from the port of them the project's linter carries, as errors: the rules of hooks, exhaustive dependencies, state set in an effect, and refs. A project writes no custom lint rule for effects or memoisation. Whether a hook was needed at all is beyond these rules, and is judged in review.
- `no-restricted-imports`, a rule the linter already has, refuses `useEffect` and `useLayoutEffect` imported from `react`, and the default and namespace imports that would carry them in unseen, so React is imported by name. A type-only import passes. An effect that is needed, in a component or in a custom hook, is imported under a directive that turns the rule off for that line and carries the reason. An unused directive is an error, and the reason is read in review. Where a generator writes the namespace import, such as a component copied from a registry, an override turns the rule off for those files only.

  ```json
  {
    "options": { "reportUnusedDisableDirectives": "error" },
    "rules": {
      "react/rules-of-hooks": "error",
      "react/exhaustive-deps": "error",
      "react/set-state-in-effect": "error",
      "react/refs": "error",
      "react/react-in-jsx-scope": "off",
      "eslint/no-restricted-imports": [
        "error",
        {
          "paths": [
            {
              "name": "react",
              "importNames": ["default", "useEffect", "useLayoutEffect"],
              "allowTypeImports": true,
              "message": "Read https://react.dev/learn/you-might-not-need-an-effect before using an effect."
            }
          ]
        }
      ]
    }
  }
  ```

  ```ts
  // oxlint-disable-next-line no-restricted-imports -- <what the effect synchronises with>
  import { useEffect } from "react";
  ```
- `src/tests/structure.test.ts`, a test the project writes: it globs the source and fails on a broken folder rule, such as a folder named for a technical bucket like `components`, `hooks` or `utils`.

## Official guidance

Read these for how to write the code. This file only says where it goes.

| For | Source |
| --- | --- |
| Effects and memoisation | [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect), [Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects), [Removing Effect Dependencies](https://react.dev/learn/removing-effect-dependencies), [`useMemo`](https://react.dev/reference/react/useMemo), [`useCallback`](https://react.dev/reference/react/useCallback) and the [lint rules](https://react.dev/reference/eslint-plugin-react-hooks). In the skill `vercel-react-best-practices`, the rules `rerender-derived-state-no-effect`, `rerender-move-effect-to-event`, `rerender-dependencies`, `rerender-simple-expression-in-memo` and `advanced-init-once` |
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
