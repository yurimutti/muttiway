# A large repository

Three changes, each with its own trigger. Do only the one whose trigger is real. Replace `acme` with the project's name.

## One composition file per module

**When** people working on different modules keep getting conflicts in `apps/api/src/composition.ts`.

```text
apps/api/src/
  composition.ts            creates the container and joins the modules
  composition/
    tokens.ts               token(), and what several modules receive
    orders.ts               the bindings of one module
```

`tokens.ts` holds the `token` function and the shared tokens, such as `db` and the functions that cross modules:

```ts
export const SHARED = {
  db: token<Database>("db"),
  chargePayment: token<ChargePayment>("chargePayment"),
};
```

Each module binds its own use cases and returns them:

```ts
export function composeOrders(container: Container) {
  container
    .bind(TOKENS.listOrders)
    .toResolvedValue((db: Database) => createListOrders({ db }), [SHARED.db]);
  return { listOrders: container.get(TOKENS.listOrders) };
}
```

`buildUseCases` binds everything in `SHARED` first, then spreads one line per module: `...composeOrders(container)`. Procedures and tests do not change.

- In `.dependency-cruiser.cjs`, change `composition[.]ts$` to `composition(?:[.]ts$|/)` in `only-composition-wires` and `container-stays-in-composition`. Nothing else may be loosened.
- Give use cases full names, such as `listOrders` and not `list`. In a spread, a repeated name replaces the first one without an error.

## Turborepo

**When** waiting for `pnpm check` slows people down. Measure which step is slow first, and split the CI job so that steps run at the same time. Add Turborepo when most of the remaining time repeats work on packages that did not change.

Install `turbo` at the root. Its documentation comes inside the package, in `node_modules/turbo/docs/README.md`. Read it before configuring.

```json
{
  "$schema": "./node_modules/turbo/schema.json",
  "globalDependencies": ["tsconfig.base.json", "vitest.config.ts"],
  "tasks": {
    "transit": { "dependsOn": ["^transit"] },
    "typecheck": { "dependsOn": ["transit"] },
    "test": { "dependsOn": ["transit"] },
    "build": {
      "dependsOn": ["transit"],
      "outputs": ["dist/**", ".next/**", "!.next/cache/**"]
    }
  }
}
```

`transit` runs nothing. It makes a change in a library also count as a change in every app that uses it. Without it, a broken module can show an old green result.

| Script | Value |
| --- | --- |
| `test` in `apps/api` | `vitest run --root ../.. --project backend` |
| `test` in each frontend | `vitest run` |
| `test` at the root | `vitest run --project repo && turbo run test` |
| `typecheck` at the root | `tsc --noEmit && turbo run typecheck` |
| `build` at the root | `turbo run build` |

- Lint, format, architecture and knip read the whole repository. Keep them outside Turborepo.
- Add `.turbo/` to `.gitignore`.
- List every environment variable that a build reads in that task's `env`.
- CI starts empty, so it gains nothing until the cache is kept between runs, with `actions/cache` on `.turbo` or a remote cache.
- A change in a module still runs the tests of every app that depends on it. The gain is in changes that touch only a frontend, `libs/ui` or documents.

**Prove it.** Run the tasks twice and see everything cached. Then break a module on purpose and see the API tests run and fail.

## An owner for each module

**When** more than one team changes the repository.

Create `.github/CODEOWNERS`. The last matching line wins, so the general one comes first:

```text
*                                        @company/platform
/libs/modules/orders/                    @company/orders
/apps/api/src/composition/orders.ts      @company/orders
/apps/api/src/transport/orders.ts        @company/orders
/apps/*/src/features/orders/             @company/orders
```

- The file alone only requests a review. To require it, turn on "Require review from Code Owners" for `main`.
- Each team needs write access to the repository. GitHub skips an owner that does not exist or has no access.
- Private repositories need a paid GitHub plan for this.
- If one team must approve most pull requests of another, the module boundary is wrong. Move the code before adding owners.
