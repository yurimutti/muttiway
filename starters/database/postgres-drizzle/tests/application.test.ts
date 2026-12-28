// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { Database } from "@acme/infra-db";
import { completeTaskById, insertTask, listTasksPage } from "@acme/infra-db";
import {
  completeTask,
  createTask,
  listTasks,
  type CompleteTaskDeps,
  type CreateTaskDeps,
  type ListTasksDeps,
} from "@acme/tasks";

import { SHORT_TASK, TASK_ABOVE_LIMIT, TASK_AT_LIMIT } from "@acme/fixtures";
import { createTestDb, type TestDb } from "@acme/test-utils";

let h: TestDb;

// Why: libs never import from apps, so these restate the adapters apps/server/src/composition/tasks.ts builds.
function createTaskDeps(db: Database): CreateTaskDeps {
  return { insertTask: (task) => insertTask(db, task) };
}

function listTasksDeps(db: Database): ListTasksDeps {
  return { listTasksPage: (page) => listTasksPage(db, page) };
}

function completeTaskDeps(db: Database): CompleteTaskDeps {
  return { completeTaskById: (taskId) => completeTaskById(db, taskId) };
}

beforeAll(async () => {
  h = await createTestDb();
});

afterAll(async () => {
  await h.close();
});

describe("the task loop", () => {
  it("creates, lists and completes through the real database", async () => {
    const short = await createTask(createTaskDeps(h.db), SHORT_TASK);
    const atLimit = await createTask(createTaskDeps(h.db), TASK_AT_LIMIT);
    const refused = await createTask(createTaskDeps(h.db), TASK_ABOVE_LIMIT);

    expect(short.status).toBe("created");
    expect(atLimit.status).toBe("created");
    expect(refused).toEqual({ status: "title-too-long" });
    if (short.status !== "created") throw new Error("unreachable");

    expect(await completeTask(completeTaskDeps(h.db), short.taskId)).toEqual({
      status: "completed",
    });

    const list = await listTasks(listTasksDeps(h.db));
    expect(list.total).toBe(2);
    expect(
      Object.fromEntries(list.tasks.map((task) => [task.title, task.status])),
    ).toEqual({
      [SHORT_TASK.title]: "completed",
      [TASK_AT_LIMIT.title]: "open",
    });
  });
});
