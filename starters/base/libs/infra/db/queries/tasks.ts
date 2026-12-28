import { count, eq, sql } from "drizzle-orm";

import type { Database } from "../client.ts";
import { tasks } from "../schema.ts";
import { withPagination, type Paginated } from "./pagination.ts";

export type TaskRow = typeof tasks.$inferSelect;

export interface TaskPage {
  page: number;
  pageSize: number;
}

export async function insertTask(
  db: Database,
  task: { title: string },
): Promise<{ id: string }> {
  const [inserted] = await db.insert(tasks).values(task).returning({ id: tasks.id });
  return inserted!;
}

export async function listTasksPage(
  db: Database,
  { page, pageSize }: TaskPage = { page: 1, pageSize: 25 },
): Promise<Paginated<TaskRow>> {
  const [rows, [totals]] = await Promise.all([
    withPagination(
      db.select().from(tasks).$dynamic(),
      // Why: two tasks can share a timestamp, and without the id one of them shows on two pages.
      sql`${tasks.createdAt} desc, ${tasks.id} desc`,
      page,
      pageSize,
    ),
    db.select({ total: count() }).from(tasks),
  ]);

  return { rows, total: totals?.total ?? 0, page, pageSize };
}

// Why: one statement makes a repeated completion a no-op, where read-then-write would race.
export async function completeTaskById(db: Database, taskId: string): Promise<boolean> {
  const completed = await db
    .update(tasks)
    .set({ status: "completed" })
    .where(eq(tasks.id, taskId))
    .returning({ id: tasks.id });
  return completed.length > 0;
}
