// @vitest-environment node
import { afterAll, beforeAll, expect, it } from "vitest";

import { SHORT_TASK, TASK_ABOVE_LIMIT } from "@acme/fixtures";

import { createApiHarness, type ApiHarness } from "../apps/server/tests/harness.ts";

let harness: ApiHarness;

beforeAll(async () => {
  harness = await createApiHarness();
}, 120_000);

afterAll(async () => {
  await harness.close();
});

it("create → refused above the limit → complete → list", async () => {
  const { taskId } = await harness.api.tasks.create.mutate(SHORT_TASK);

  await expect(harness.api.tasks.create.mutate(TASK_ABOVE_LIMIT)).rejects.toMatchObject({
    data: { code: "UNPROCESSABLE_CONTENT" },
  });

  await harness.api.tasks.complete.mutate({ id: taskId });

  const list = await harness.api.tasks.list.query({});
  expect(list.total).toBe(1);
  expect(list.tasks[0]).toMatchObject({ id: taskId, status: "completed" });
});
