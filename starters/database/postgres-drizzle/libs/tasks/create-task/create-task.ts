import { isAboveLimit } from "../title-limit.ts";

export interface CreateTaskInput {
  title: string;
}

type InsertTask = (task: CreateTaskInput) => Promise<{ id: string }>;

export interface CreateTaskDeps {
  insertTask: InsertTask;
}

export type CreateTaskOutcome =
  | { status: "created"; taskId: string }
  | { status: "title-too-long" };

export async function createTask(
  deps: CreateTaskDeps,
  input: CreateTaskInput,
): Promise<CreateTaskOutcome> {
  if (isAboveLimit(input.title)) return { status: "title-too-long" };

  const { id } = await deps.insertTask(input);
  return { status: "created", taskId: id };
}
