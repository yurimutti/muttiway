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

export const CREATE_TASK_STATUS = {
  CREATED: "created",
  TITLE_TOO_LONG: "title-too-long",
} as const;

export type CreateTaskOutcome =
  | { status: typeof CREATE_TASK_STATUS.CREATED; taskId: string }
  | { status: typeof CREATE_TASK_STATUS.TITLE_TOO_LONG };

export async function createTask(
  deps: CreateTaskDeps,
  input: CreateTaskInput,
): Promise<CreateTaskOutcome> {
  if (isAboveLimit(input.title)) return { status: CREATE_TASK_STATUS.TITLE_TOO_LONG };

  const { id } = await deps.insertTask(input);
  return { status: CREATE_TASK_STATUS.CREATED, taskId: id };
}
```

- `<UseCase>Deps` is an interface of function types. The test passes plain functions.
- `<UseCase>Outcome` is a union with a `status` field, for a use case whose caller must tell results apart. The transport handles every member, and compares with the constant: `outcome.status === CREATE_TASK_STATUS.TITLE_TOO_LONG`. A read with one answer returns the value.
- A closed set of values is an `as const` object in capitals, never an `enum`. Its type is derived: `typeof SET.MEMBER` in a union whose members carry data, `(typeof SET)[keyof typeof SET]` where they carry none. A set that is only listed is an `as const` array, and its type is `(typeof LIST)[number]`.
- A type that follows from another is derived. With Zod, `z.infer` gives what a schema returns and `z.input` what it receives, such as the values of a form before they are parsed. A map keyed by a type's fields is `Partial<Record<keyof TaskFields, string>>`, not the names written again. A variation is `Pick`, `Omit` or an intersection with the original. `Parameters<typeof insertTask>[1]` outside the file that owns `insertTask` means that file should export the type.
- A rule that several use cases share is a pure function at the module's root, such as `title-limit.ts`, tested in the module's `tests/`.

## A module

A workspace package consumed as source: `package.json` with `main`, `types` and `exports` pointing at `./index.ts`, a `vitest.config.ts`, an `AGENTS.md` and the `index.ts` that exports each use case with its `Deps`, input and outcome types, and the constant that holds its statuses.

A new module is added to `paths` in the root `tsconfig.json` and to the dependencies of `apps/server`. The import rules and the commit scopes shipped by the **code-quality** skill read the folders in `libs/`, so they need no edit. A domain library is the exception: name its folder in the list at the top of the import rules, or they treat it as a business module.

## The composition root

`apps/server/src/composition/<module>.ts` has one `build<UseCase>Deps(db)` per use case. It returns the use case's `Deps`, with each query closed over the database client. Where a container registers the builders, it lives in the same folder: see [InversifyJS](inversify.md).
