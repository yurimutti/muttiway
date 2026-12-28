import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import type { Database } from "../client.ts";
import { completeTaskById, insertTask, listTasksPage } from "../queries/tasks.ts";
import { tasks } from "../schema.ts";
import { createTestDb } from "./test-db.ts";

let db: Database;
let close: () => Promise<void>;

beforeAll(async () => {
  ({ db, close } = await createTestDb());
});

afterAll(async () => {
  await close();
});

beforeEach(async () => {
  await db.delete(tasks);
});

describe("listTasksPage", () => {
  it("returns the newest task first, with the count of all tasks", async () => {
    await db.insert(tasks).values([
      { title: "first", createdAt: new Date("2026-01-01T10:00:00Z") },
      { title: "second", createdAt: new Date("2026-01-02T10:00:00Z") },
      { title: "third", createdAt: new Date("2026-01-03T10:00:00Z") },
    ]);

    const first = await listTasksPage(db, { page: 1, pageSize: 2 });
    const second = await listTasksPage(db, { page: 2, pageSize: 2 });

    expect(first.rows.map((row) => row.title)).toEqual(["third", "second"]);
    expect(second.rows.map((row) => row.title)).toEqual(["first"]);
    expect(first.total).toBe(3);
  });

  it("never shows a task on two pages when timestamps repeat", async () => {
    const createdAt = new Date("2026-01-01T10:00:00Z");
    await db.insert(tasks).values([
      { title: "first", createdAt },
      { title: "second", createdAt },
      { title: "third", createdAt },
      { title: "fourth", createdAt },
    ]);

    const pages = await Promise.all(
      [1, 2].map((page) => listTasksPage(db, { page, pageSize: 2 })),
    );
    const ids = pages.flatMap((page) => page.rows.map((row) => row.id));

    expect(new Set(ids).size).toBe(4);
  });
});

describe("completeTaskById", () => {
  it("completes a task, and again without complaint", async () => {
    const { id } = await insertTask(db, { title: "first" });

    expect(await completeTaskById(db, id)).toBe(true);
    expect(await completeTaskById(db, id)).toBe(true);

    const { rows } = await listTasksPage(db);
    expect(rows.map((row) => row.status)).toEqual(["completed"]);
  });

  it("reports a task that does not exist", async () => {
    expect(await completeTaskById(db, randomUUID())).toBe(false);
  });
});
