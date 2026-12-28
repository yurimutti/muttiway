# Exceptions

The project template in `skills/create-project/assets/template` is an existing repository, called **the reference** here, with its product removed and a neutral example put in its place. The work is extraction, not design. Everything in the template comes from the reference unless this file says otherwise.

This file is the complete list of approved differences. A difference that is not here is a defect. Nothing is added to this list without the owner's decision, and the absence of an answer is not a decision.

## Rule

- Reuse the reference's code, structure, names, configuration and tooling. Remove only what belongs to its product.
- No new patterns, conventions, abstractions, configuration or folder structure.
- No improvement, modernisation or simplification on one's own judgment.
- When the reference gives no answer, take the most literal option, record the gap under [Open questions](#open-questions), and ask.

## Approved exceptions

Each entry says what differs, what must stay as in the reference, and when the owner decided it.

### 1. HTTP framework and API contract

- **Differs:** Fastify replaces Hono. tRPC with Zod replaces Hono RPC and `@hono/zod-openapi`. The contract the web app imports is the `AppRouter` type of `apps/server/src/server.ts`.
- **Stays:** `createApp(deps)`, a route file per module that receives only the narrow dependencies it needs, Zod at the edge, the same health routes, error bodies, body limit, security headers and CORS rules.
- **Consequence:** the reference's `/openapi.json`, `/docs` and the test that compares them with the routes are absent. They stay out while the official `@trpc/openapi` package is alpha.
- **Decided:** 2026-12-26, and the OpenAPI point on 2026-12-28.

### 2. Dependency injection container

- **Differs:** the server's composition root resolves each use case's dependencies through an InversifyJS container, in `apps/server/src/composition/container.ts`, without decorators.
- **Stays:** a use case is a plain function `useCase(deps, input)` with a `<UseCase>Deps` interface of function types and a named outcome union. Queries live in `libs/infra/db` and take the database as their first argument. The composition root has one `build<UseCase>Deps(db)` per use case, in a file per module.
- **Decided:** 2026-12-26.

### 3. Left out for now

- **Differs:** no worker app, no queue, no Redis rate limiting.
- **Decided:** between 2026-12-27 and 2026-12-28.

### 4. Optional capabilities

- **Differs:** authentication, email, file storage and the user module are not in the base. They are added on request.
- **Consequence:** the base has no cookie and so no CSRF protection. That protection is added together with cookie-based authentication, following the official documentation of the libraries in use (Better Auth).
- **Consequence:** `ACME_BASE_URL` and `ACME_TRUSTED_ORIGINS` are read by `apps/server/src/env.ts`, where the reference read them in its authentication library.
- **Decided:** between 2026-12-27 and 2026-12-28, and the CSRF point on 2026-12-28.

### 5. Example domain

- **Differs:** one business module, `tasks`, with the use cases `create-task`, `list-tasks` and `complete-task`, replaces every product module, screen, fixture and test.
- **Stays:** how a module, a use case, a query, a route, a screen and their tests are built.
- **Decided:** 2026-12-28.

### 6. Comments

- **Differs:** in code files the only comment allowed is a single line `// Why: <a reason from outside the code>`, enforced by the lint rule `comments/only-why` in `tools/comments.ts`. Comments copied from the reference were deleted, or reduced to such a line where they gave a reason.
- **Stays:** tool directives, and comments in JSON, YAML, CSS, Markdown and Dockerfiles.
- **Decided:** between 2026-12-26 and 2026-12-27.

### 7. Versions

- **Differs:** dependencies and tools may be newer than the reference's (pnpm 11, Postgres 18, TypeScript 7).
- **Decided:** 2026-12-28.

### 8. Defects of the reference that were fixed

Only defects that were reproduced. Decided 2026-12-28.

| Defect | Fix |
| --- | --- |
| A change in a library did not invalidate the cached test and typecheck results of the packages that import it. | A `transit` task and `globalDependencies` in `turbo.json`. |
| The web build wrote `src/routeTree.gen.ts` without declaring it as an output, so a cached build left typecheck with no file. | The file is declared in the task's `outputs`. |
| The list of business modules was written by hand in the architecture rules and in the `architecture` script, and had fallen behind. | Both read the folders in `libs/`. |
| Commit scopes were a hand-written list. | `commitlint.config.mjs` reads the workspace folders. |
| The release compose file published Postgres on every interface. | It binds `127.0.0.1`. |
| `next build` refused the pinned Next.js version because of a published vulnerability. | The newest patch of the same minor. |
| Five statements in the documentation contradicted the reference's own code. | The documentation says what the code does. |

### 9. Names

- **Differs:** nothing names the reference or its product. The template uses `acme`, `Acme` and `ACME_`, and the create script replaces them. The brand files in `libs/ui/src/brand` and the site's icons are neutral placeholders with the same names, sizes and formats.
- **Decided:** 2026-12-28.

### 10. Public repository files

- **Differs:** `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, the issue and discussion templates, the CodeQL workflow and `LICENSE` are in `skills/create-project/assets/open-source` and are added with `--open-source`. The licence is asked for every project. The reference's `NOTICE` listed its product's third-party licences and is not carried.
- **Decided:** 2026-12-28.

### 11. Frontend options

- **Stays:** `apps/web` and `apps/site` keep the reference's technologies, structure and responsibilities exactly. Each is optional when a project is created.
- **Differs:** the product frontend can also be generated in Next.js. That variant keeps the name `apps/web`, because an app is named for its responsibility, and keeps the reference's frontend conventions, changing only what the framework requires.
- **Decided:** 2026-12-28.

### 12. Files missing from the reference snapshot

- **Differs:** the snapshot lacks three files that its other files import. `libs/ui/src/components/resizable.tsx` and `apps/web/src/app-shell/route-breadcrumbs.tsx` were taken unchanged from the reference's history. The third is product code.

### 13. Tooling that exists only here

The reference is one project, so it has nothing that creates projects. These parts are new by necessity and are kept as small as possible:

- `skills/create-project/scripts/create.ts` copies the template, removes the apps that were not chosen, replaces the names and creates the symbolic links (`CLAUDE.md`, `.claude/skills`, `.cursor/skills`) that the reference keeps in git.
- Region markers in template files (`<!-- web -->`, `# <web>`, `// <web>`) tell that script which lines belong to an optional app. A created project contains none.
- `scripts/test.ts` creates each kind of project and runs its checks.

## Open questions

Gaps the reference does not answer. Each shows the literal option taken until the owner decides.

_Filled in below as the extraction finds them._
