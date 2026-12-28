import { createFileRoute } from "@tanstack/react-router";

import { TasksList, tasksSearchSchema } from "../../../tasks/index.ts";

export const Route = createFileRoute("/_app/tasks/")({
  // Why: `.catch()` on every field means a hand-typed `?page=banana` falls back instead of crashing the route.
  validateSearch: tasksSearchSchema,
  component: TasksList,
});
