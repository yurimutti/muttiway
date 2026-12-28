# Work in progress

Scaffolding is paused. This branch keeps the generator, the starters and what was unfinished when the work stopped.

| What | State |
| --- | --- |
| `starters/frontend/vite`, `starters/frontend/nextjs` | Full `apps/web` layers that passed their checks in a trial project. They still carry the application shell and are not wired into the generator's tests. |
| `wip/remove-app-shell.patch` | A diff against a project generated with `--frontend tanstack-start --backend fastify --database postgres-drizzle --name acme`. It removes the shell, the brand and the unused components. `pnpm build` passed. `pnpm check` reported one unused dependency in `libs/ui` and the `libs/ui` test project had no tests left. |

Decided before the pause: a frontend starter is the framework's official starter with the conventions on top, Lingui stays, the marketing site is gone, and no lockfile is stored.
