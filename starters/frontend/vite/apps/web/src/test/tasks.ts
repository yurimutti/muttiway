import { SHORT_TASK } from "@acme/fixtures";

import type { Task } from "../tasks/index.ts";

let sequence = 0;

export function resetTaskIds(): void {
  sequence = 0;
}

export function aTask(overrides: Partial<Task> = {}): Task {
  sequence += 1;

  return {
    id: `task-${sequence}`,
    title: SHORT_TASK.title,
    status: "open",
    createdAt: `2026-05-${String(sequence).padStart(2, "0")}T18:20:00.000Z`,
    ...overrides,
  };
}
