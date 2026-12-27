# Library skills

Where each library's own guidance is. Read it before using a library in a way this repository does not show yet. When it disagrees with [AGENTS.md](../../AGENTS.md), `AGENTS.md` wins.

## Already installed

These come inside the packages, in the version this project uses.

| Library | Where |
| --- | --- |
| tRPC | `node_modules/@trpc/*/skills/` in each app |
<!-- web -->
| TanStack Router | `apps/web/node_modules/@tanstack/react-router/skills/` |
<!-- /web -->
<!-- site -->
| Next.js | `apps/site/node_modules/next/dist/docs/` |
<!-- /site -->

`pnpm dlx @tanstack/intent@latest list` lists every skill found inside the installed packages.

## To install

```sh
pnpm dlx skills add <repository> --skill <skill>
```

A skill is a set of instructions that a coding agent will follow. Read it before installing, and commit it with the project.

| Library | Repository | Skill | Maintained by |
| --- | --- | --- | --- |
<!-- ui -->
| React | [`vercel-labs/agent-skills`](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices) | `vercel-react-best-practices` | Vercel |
| shadcn/ui | [`shadcn-ui/ui`](https://ui.shadcn.com/docs/skills) | `shadcn` | shadcn |
| HTML, CSS and browser APIs | [`GoogleChrome/modern-web-guidance`](https://github.com/GoogleChrome/modern-web-guidance) | `modern-web-guidance` | Google Chrome |
<!-- /ui -->
<!-- site -->
| Next.js | [`vercel/next.js`](https://github.com/vercel/next.js/tree/canary/skills) | `next-dev-loop` | Vercel |
<!-- /site -->
| Fastify | [`mcollina/skills`](https://github.com/mcollina/skills) | `fastify-best-practices` | A lead maintainer of Fastify |
| Postgres | [`supabase/agent-skills`](https://github.com/supabase/agent-skills) | `supabase-postgres-best-practices` | Supabase, not the Postgres project |
| PGlite | [`electric-sql/pglite`](https://github.com/electric-sql/pglite) | `pglite` | Electric |
| commitlint | [`conventional-changelog/commitlint`](https://github.com/conventional-changelog/commitlint) | `committing-with-commitlint` | commitlint |

## Documentation only

No official skill was found for these.

| Library | Documentation |
| --- | --- |
| Zod | <https://zod.dev/llms.txt> |
| Drizzle | <https://orm.drizzle.team/llms.txt> |
| Inversify | <https://inversify.io/docs/introduction/getting-started/> |
| Vitest | <https://vitest.dev/llms.txt> |
| oxlint and oxfmt | <https://oxc.rs/llms.txt> |
| lefthook | <https://lefthook.dev/llms.txt> |
| pnpm | <https://pnpm.io> |
| dependency-cruiser | <https://github.com/sverweij/dependency-cruiser> |
| knip | <https://knip.dev> |
<!-- web -->
| Vite | <https://vite.dev/llms.txt> |
| TanStack Query | <https://tanstack.com/llms.txt> |
<!-- /web -->
<!-- ui -->
| Tailwind CSS | <https://tailwindcss.com/docs> |
| Testing Library | <https://testing-library.com/docs/> |
<!-- /ui -->
<!-- web -->
| MSW | <https://mswjs.io/docs/> |
<!-- /web -->
