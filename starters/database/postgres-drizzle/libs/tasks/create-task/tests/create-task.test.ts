import { TASK_ABOVE_LIMIT, TASK_AT_LIMIT } from "@acme/fixtures";
import { describe, expect, it, vi } from "vitest";

import { createTask } from "../create-task.ts";

describe("createTask", () => {
  it("saves a task whose title is at the limit", async () => {
    const insertTask = vi.fn(async () => ({ id: "task-1" }));

    const outcome = await createTask({ insertTask }, TASK_AT_LIMIT);

    expect(outcome).toEqual({ status: "created", taskId: "task-1" });
    expect(insertTask).toHaveBeenCalledWith(TASK_AT_LIMIT);
  });

  it("refuses a title above the limit without saving it", async () => {
    const insertTask = vi.fn(async () => ({ id: "task-1" }));

    const outcome = await createTask({ insertTask }, TASK_ABOVE_LIMIT);

    expect(outcome).toEqual({ status: "title-too-long" });
    expect(insertTask).not.toHaveBeenCalled();
  });
});
