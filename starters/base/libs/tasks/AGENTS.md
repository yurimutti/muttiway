# Agent Guide — `libs/tasks`

Extends `../../AGENTS.md`. Owns the task record: creating one, listing them
and completing one.

A task whose title is above the limit in `title-limit.ts` is refused before
anything is written. Completing is one statement, so completing twice is a
no-op, not an error.

`index.ts` exports: `createTask`, `listTasks`, `completeTask`; types
`CreateTaskDeps`, `CreateTaskInput`, `CreateTaskOutcome`, `ListTasksDeps`,
`TaskList`, `CompleteTaskDeps`, `CompleteTaskOutcome`.

Cross-module dependencies: none. The database arrives through declared
dependency types satisfied at composition.

No other business module depends on `@acme/tasks`.

See root `AGENTS.md`'s "Modules and slices" for the sharing rule: slices
here reach each other only through a declared dependency and the
composition root.
