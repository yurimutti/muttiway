# Working in this repository

For people and coding agents. Read [the architecture](docs/explanation/architecture.md) before the first change, and [Add a feature](docs/how-to/add-a-feature.md) before adding one.

## Rules

- **One folder per behaviour.** A slice is named after the request: `place-order`, not `order-service`.
- **A slice receives what it needs as arguments.** `apps/api/src/composition.ts` wires it with Inversify, and is the only file that knows the container. No decorators, no global client.
- **Expected failures are values.** Return `{ status: "payment-declined" }`. Throw only for bugs and outages.
- **Transport stays thin.** A procedure validates with Zod, calls one use case and maps the outcome.
- **Use a module or feature only through its `index.ts`.**
- **No `components`, `hooks`, `services`, `shared` or `utils` folders.** Put code beside what uses it.
- **Two similar slices are fine.** Extract only what must change together.
- **Scripts are `.ts` files run with `node`.** No build, no `tsx`. Use only syntax that Node can erase, so no `enum` and no decorators.
<!-- ui -->
- **UI comes from `libs/ui`,** which holds shadcn/ui. Add a component with `pnpm ui:add dialog`. Look there before writing your own.
<!-- /ui -->
- **No comments.** Say it with a name, a type or a test. Put a decision in `docs/explanation/`, and the story of a change in the commit. The only exception is a reason that comes from outside the code, on one line: `// Why: the provider rejects less than 50 cents.` Lint rejects the rest.
- **Read the library's own guidance** before using it in a new way. [Library skills](docs/reference/library-skills.md) says where it is.

`pnpm architecture` enforces the import rules. When one fails, change the import, not the rule.

## Before finishing

1. Test the behaviour through a real entry point, including one refusal.
2. Run `pnpm check`. If you touched an app, run `pnpm build` too.
3. Update the page in `docs/` that is no longer true.

## Commits

Conventional Commits: `feat(orders): place an order`. The scope is a workspace folder, `docs`, `ci`, `deps` or `repo`. The body says why.
