import type { Database } from "@acme/infra-db";
import type { CompleteTaskDeps, ListTasksDeps, CreateTaskDeps } from "@acme/tasks";
import { Container, type ServiceIdentifier } from "inversify";

import type { ApiDeps } from "../deps.ts";
import {
  buildCompleteTaskDeps,
  buildListTasksDeps,
  buildCreateTaskDeps,
} from "./tasks.ts";

function token<T>(name: string): ServiceIdentifier<T> {
  return Symbol(name);
}

const DATABASE = token<Database>("Database");

export const LIST_TASKS_DEPS = token<ListTasksDeps>("ListTasksDeps");
export const CREATE_TASK_DEPS = token<CreateTaskDeps>("CreateTaskDeps");
export const COMPLETE_TASK_DEPS = token<CompleteTaskDeps>("CompleteTaskDeps");

export function buildContainer(deps: ApiDeps): Container {
  const container = new Container({ defaultScope: "Singleton" });

  container.bind(DATABASE).toConstantValue(deps.db);

  container.bind(LIST_TASKS_DEPS).toResolvedValue(buildListTasksDeps, [DATABASE]);
  container.bind(CREATE_TASK_DEPS).toResolvedValue(buildCreateTaskDeps, [DATABASE]);
  container.bind(COMPLETE_TASK_DEPS).toResolvedValue(buildCompleteTaskDeps, [DATABASE]);

  return container;
}
