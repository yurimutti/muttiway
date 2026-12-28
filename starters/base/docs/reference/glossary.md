# Task Domain Glossary

## Purpose

This glossary gives the team a shared vocabulary for the task domain: what
a task is, which states it has, and which rule decides whether one may be
created. The key mental model: creating adds a task, the title limit decides
whether it may be added, completing changes its status, and the list reads
what is stored.

Canonical references: the code named in each source note. This glossary
defines concepts, not any particular function's API.

Out of scope: the architecture vocabulary (slice, module, composition root).
Root `AGENTS.md`'s "Modules and slices" is the precise model for those.

## Tasks

**TASK**: One thing to be done, recorded with its title, its status, and
when it was created. It is the only record the system persists. Source note:
`libs/infra/db/schema.ts`.

**TITLE**: The text that says what a task is. The route trims it and refuses
an empty one; nothing else about its content is checked. Source note:
`apps/server/src/routes/tasks.ts`.

**TASK STATUS**: The state of a task: `open` or `completed`. A task starts
as `open`; nothing returns a completed task to `open`. Source note: the
`task_status` enum in `libs/infra/db/schema.ts`.

**TITLE LIMIT**: The longest title a task may have, 120 characters. A title
exactly at the limit is accepted and one a character above is refused.
Source note: `libs/tasks/title-limit.ts`.

**CREATE**: To add a task. A title above the limit is refused before
anything is written, with the outcome `title-too-long`. Source note:
`libs/tasks/create-task/create-task.ts`.

**COMPLETE**: To set a task's status to `completed`. Completing a task
twice is a no-op, and an id that names no task answers `not-found`. Source
note: `libs/tasks/complete-task/complete-task.ts`.

**CREATED AT**: The moment a task was created, stored with its time zone and
sent as ISO text. The list is sorted by it, newest first. Source note:
`libs/infra/db/queries/tasks.ts` and `apps/server/src/validation.ts`.
