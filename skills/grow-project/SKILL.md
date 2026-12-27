---
name: grow-project
description: Decides whether a project needs a new capability and adds the smallest version, such as sign-in, payments, a second frontend, shared UI, end-to-end tests, deployment, billing or single sign-on, or needs to scale to more modules and teams with Turborepo and CODEOWNERS. Use when the user wants something that does not fit in one feature, or when the repository gets slow or crowded.
---

# Grow a project

Add a capability when its trigger is real, not before.

| Trigger | Add | Take care |
| --- | --- | --- |
| Data belongs to a user | Sign-in | Use a maintained library, such as Better Auth. Put the session in the tRPC context, add a `protectedProcedure`, and check ownership inside the use case. Someone else's record answers `NOT_FOUND`. |
| A provider is needed, such as payment or email | `libs/infra/<provider>` | The slice declares a function type. Validate the provider's responses. |
| People need a screen, and there is no frontend | `apps/web` (Vite) or `apps/site` (Next.js) | Copy the app and `libs/ui` from `assets/template` in the `create-project` skill. Replace `acme`, copy the catalog versions it uses into `pnpm-workspace.yaml`, and replace its example feature. Add it to the README and the architecture page. |
| A second frontend | The same steps, in another folder | Share the API contract and `libs/ui`. |
| A screen needs a component that is not in `libs/ui` | `pnpm ui:add <component>` | Components only, with no data or business rules. |
| Clients that do not use TypeScript | An OpenAPI contract | Check the current state of tRPC's OpenAPI support, or add plain Fastify routes for them. |
| Browser flows break without a test failing | End-to-end tests, with Playwright | Cover the few flows that matter. |
| It needs to be online | Deployment | Ship the whole workspace, or bundle the API. `pnpm deploy` alone fails, because Node does not run `.ts` files inside `node_modules`. Set `HOST=0.0.0.0` in a container, serve the Vite app and `/trpc` from one address, and run migrations as their own step. |
| Customers pay for access | Billing, and isolation between customers | Test that one customer cannot reach another's data. |
| A company asks for it in a contract | Single sign-on, roles or an audit log | Add only what the contract names. |
| Modules keep causing conflicts in `composition.ts` | One composition file per module | [A large repository](references/large-repository.md) has the steps. |
| Waiting for `pnpm check` slows people down | Parallel CI jobs, then Turborepo | A wrong cache shows an old green result. [A large repository](references/large-repository.md) shows how to prove it. |
| More than one team changes the repository | `CODEOWNERS`, by module | [A large repository](references/large-repository.md) has the file. |
| The code becomes public | The `open-source-repository` skill | Search the Git history for secrets first. |

## Steps

1. Say which trigger is real. If none is, recommend waiting.
2. Look for the library's official skill: inside the package, in its repository, then on its website. Better Auth has `better-auth/skills`, and Playwright has `microsoft/playwright-cli`. If there is none, read its current documentation. Add it to `docs/reference/library-skills.md`.
3. Add the smallest version that solves today's need.
4. Add its import rule and a forbidden import that proves the rule fires.
5. Record why, and what was rejected, in `docs/explanation/`.

**Finished when** the checks pass and one real behaviour uses the new capability.
