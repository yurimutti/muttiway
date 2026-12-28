import { completeTaskById, insertTask, listTasksPage } from "@acme/infra-db";
import type { Database } from "@acme/infra-db";
import type { CompleteTaskDeps, ListTasksDeps, CreateTaskDeps } from "@acme/tasks";

export function buildListTasksDeps(db: Database): ListTasksDeps {
  return {
    listTasksPage: (page) => listTasksPage(db, page),
  };
}

export function buildCreateTaskDeps(db: Database): CreateTaskDeps {
  return {
    insertTask: (task) => insertTask(db, task),
  };
}

export function buildCompleteTaskDeps(db: Database): CompleteTaskDeps {
  return {
    completeTaskById: (taskId) => completeTaskById(db, taskId),
  };
}
