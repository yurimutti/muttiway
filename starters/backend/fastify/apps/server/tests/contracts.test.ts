// @vitest-environment node
import { taskStatusEnum } from "@acme/infra-db";
import { describe, expect, it } from "vitest";

import { TASK_STATUS } from "../src/routes/tasks.ts";

describe("route vocabulary mirrors", () => {
  it("tasks.ts matches the task_status enum", () => {
    expect(TASK_STATUS).toEqual(taskStatusEnum.enumValues);
  });
});
