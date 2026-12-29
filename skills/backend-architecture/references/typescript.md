# TypeScript

The shape the [backend conventions](../SKILL.md) take in TypeScript. No library is involved.

## A use case

`libs/<module>/<use-case>/<use-case>.ts`. A simple use case is that one file. A test of its own goes in `<use-case>/tests/`:

```ts
export interface CreateTaskInput {
  title: string;
}

type InsertTask = (task: CreateTaskInput) => Promise<{ id: string }>;

export interface CreateTaskDeps {
  insertTask: InsertTask;
}

export type CreateTaskOutcome =
  | { status: "created"; taskId: string }
  | { status: "title-too-long" };

export async function createTask(
  deps: CreateTaskDeps,
  input: CreateTaskInput,
): Promise<CreateTaskOutcome> {
  if (isAboveLimit(input.title)) return { status: "title-too-long" };

  const { id } = await deps.insertTask(input);
  return { status: "created", taskId: id };
}
```

- `<UseCase>Deps` is an interface of function types. The test passes plain functions.
- `<UseCase>Outcome` is a union with a `status` field, for a use case whose caller must tell results apart. The transport handles every member. A read with one answer returns the value.
- A rule that several use cases share is a pure function at the module's root, such as `title-limit.ts`, tested in the module's `tests/`.

## A module

A workspace package consumed as source: `package.json` with `main`, `types` and `exports` pointing at `./index.ts`, a `vitest.config.ts`, an `AGENTS.md` and the `index.ts` that exports each use case with its `Deps`, input and outcome types.

A new module is added to `paths` in the root `tsconfig.json` and to the dependencies of `apps/server`. The import rules and the commit scopes shipped by the **code-quality** skill read the folders in `libs/`, so they need no edit. A domain library is the exception: name its folder in the list at the top of the import rules, or they treat it as a business module.

## The composition root

`apps/server/src/composition/<module>.ts` has one `build<UseCase>Deps(db)` per use case. It returns the use case's `Deps`, with each query closed over the database client. Where a container registers the builders, it lives in the same folder: see [InversifyJS](inversify.md).
