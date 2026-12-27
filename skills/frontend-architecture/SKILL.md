---
name: frontend-architecture
description: How to structure React frontends, in Vite or Next.js, in vertical slices that consume a tRPC API and share shadcn/ui components. Use when adding or reviewing features, screens, components, state, data fetching or forms.
---

# Frontend

## Shape

```text
src/
  api/                    the only place that creates the tRPC client
  routes.tsx or app/      routing only
  features/<domain>/
    index.ts              the only public surface
    orders-screen.tsx     what the user sees
    order-input.ts        pure rules
    orders-screen.test.tsx
```

Name features after the business, not after the widget. Use the same word as the backend module.

## UI

shadcn/ui, in one package that every frontend shares: `libs/ui`.

```tsx
import { Button } from "@acme/ui/button";
```

Look for a piece in this order:

1. One that is already in `libs/ui`.
2. A combination of those.
3. One from shadcn/ui: `pnpm ui:add dialog`.
4. A new one, beside the feature that uses it.

- `libs/ui` draws what it receives. It knows no data, routes or business rules.
- Use the theme's tokens, such as `bg-primary` and `text-muted-foreground`, not raw colours. The theme is in `libs/ui/src/styles.css`.

## One owner per kind of state

| State | Owner |
| --- | --- |
| Data from the API | TanStack Query in Vite. Server components in Next.js. |
| Filters, tabs, pages | The URL |
| A form being filled | The form |
| Something open or selected | `useState`, in the closest component |

Do not copy one into another. Calculate what can be calculated.

## Vite or Next.js

| | Vite | Next.js |
| --- | --- | --- |
| Reads | `useQuery(api.orders.list.queryOptions())` | `await api.orders.list.query()` in a server component |
| Writes | `useMutation`, then invalidate the query | Server action, then `revalidatePath` |
| API access | From the browser | From the server |
| Client code | Everything | Only what needs interaction |

## Rules

- Every request has four states: loading, error, empty and data. Show all of them.
- Use the platform for behaviour: `<form>`, `type="email"`, `required`.
- Every input has a label, and every error has `role="alert"`.
- Form checks help the user. The API validates again.
- Do not add `useEffect` to fetch or to derive data.
- Keep a piece beside the feature that uses it. There are no `components` or `hooks` folders.

## Library guidance

Before writing UI, read these skills when they are installed. If they are not, `docs/reference/library-skills.md` in the project has the commands.

| For | Skill |
| --- | --- |
| React performance and rendering | `vercel-react-best-practices` |
| Components and theme | `shadcn` |
| HTML, CSS and browser APIs | `modern-web-guidance` |
| Next.js | The documentation in `node_modules/next/dist/docs/` |

This skill decides where code goes. Theirs decide how to write it.

## Test

Render the screen, act as the user would, and find elements by label and role. Replace the network with MSW, not your own functions. Cover one refusal.
