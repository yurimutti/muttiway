type CompleteTaskById = (taskId: string) => Promise<boolean>;

export interface CompleteTaskDeps {
  completeTaskById: CompleteTaskById;
}

export type CompleteTaskOutcome = { status: "completed" } | { status: "not-found" };

export async function completeTask(
  deps: CompleteTaskDeps,
  taskId: string,
): Promise<CompleteTaskOutcome> {
  const found = await deps.completeTaskById(taskId);
  return found ? { status: "completed" } : { status: "not-found" };
}
