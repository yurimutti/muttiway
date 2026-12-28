import type { Task } from "../tasks/index.ts";
import { aTask, resetTaskIds } from "./tasks.ts";

// Why: the limit is restated here, not imported from production, so both sides check independently.
const TITLE_LIMIT = 120;

let tasks: Task[] = [];

export function resetArchive(): void {
  tasks = [];
  resetTaskIds();
}

export function addTasks(...added: Task[]): void {
  tasks.push(...added);
}

export type CreateResult = { status: "created"; taskId: string } | { status: "refused" };

export function createTask(title: string): CreateResult {
  if (title.length > TITLE_LIMIT) return { status: "refused" };

  const task = aTask({ title, createdAt: new Date().toISOString() });
  tasks.push(task);
  return { status: "created", taskId: task.id };
}

export type CompleteResult = { status: "completed" } | { status: "not-found" };

export function completeTask(id: string): CompleteResult {
  const task = tasks.find((candidate) => candidate.id === id);
  if (!task) return { status: "not-found" };

  task.status = "completed";
  return { status: "completed" };
}

export interface ArchiveView {
  page: number;
  pageSize: number;
}

export interface ArchivePage {
  tasks: Task[];
  total: number;
  page: number;
  pageSize: number;
}

export function readArchive(view: ArchiveView): ArchivePage {
  // Why: newest first, as the query sorts them; paging assertions are only meaningful against a defined order.
  const ordered = tasks.toSorted((left, right) =>
    right.createdAt.localeCompare(left.createdAt),
  );

  const from = (view.page - 1) * view.pageSize;

  return {
    tasks: ordered.slice(from, from + view.pageSize),
    total: ordered.length,
    page: view.page,
    pageSize: view.pageSize,
  };
}
