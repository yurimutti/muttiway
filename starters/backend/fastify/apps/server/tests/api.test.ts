// @vitest-environment node
import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { SHORT_TASK, TASK_ABOVE_LIMIT } from "@acme/fixtures";

import { createApiHarness, type ApiHarness } from "./harness.ts";

let harness: ApiHarness;

beforeAll(async () => {
  harness = await createApiHarness();
});

afterAll(async () => {
  await harness.close();
});

describe("tasks", () => {
  it("lists a task after it is created, with its date as ISO text", async () => {
    const { taskId } = await harness.api.tasks.create.mutate(SHORT_TASK);

    const list = await harness.api.tasks.list.query({});

    expect(list.total).toBe(1);
    expect(list.tasks).toEqual([
      {
        id: taskId,
        ...SHORT_TASK,
        status: "open",
        createdAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
      },
    ]);
  });

  it("refuses a title above the limit and saves nothing", async () => {
    const before = await harness.api.tasks.list.query({});

    await expect(harness.api.tasks.create.mutate(TASK_ABOVE_LIMIT)).rejects.toMatchObject(
      {
        data: { code: "UNPROCESSABLE_CONTENT" },
        message: "title is too long",
      },
    );

    expect((await harness.api.tasks.list.query({})).total).toBe(before.total);
  });

  it("refuses a body that is not a task", async () => {
    await expect(harness.api.tasks.create.mutate({ title: "" })).rejects.toMatchObject({
      data: { code: "BAD_REQUEST" },
    });
  });

  it("completes a task, and answers not found for one that never existed", async () => {
    const { taskId } = await harness.api.tasks.create.mutate(SHORT_TASK);

    await harness.api.tasks.complete.mutate({ id: taskId });

    const { tasks } = await harness.api.tasks.list.query({});
    expect(tasks.find((task) => task.id === taskId)?.status).toBe("completed");
    await expect(
      harness.api.tasks.complete.mutate({ id: randomUUID() }),
    ).rejects.toMatchObject({ data: { code: "NOT_FOUND" } });
  });

  it("refuses a page size past the ceiling", async () => {
    await expect(harness.api.tasks.list.query({ pageSize: 101 })).rejects.toMatchObject({
      data: { code: "BAD_REQUEST" },
    });
  });
});

describe("an unexpected failure", () => {
  it("answers internal error without the cause", async () => {
    const broken = await createApiHarness();
    await broken.pglite.close();

    const failure = await broken.api.tasks.list
      .query({})
      .catch((error: unknown) => error);

    expect(failure).toMatchObject({
      message: "internal error",
      data: { code: "INTERNAL_SERVER_ERROR" },
    });
    expect(JSON.stringify(failure)).not.toMatch(/closed|pglite|select/i);
    await broken.app.close();
  });
});
