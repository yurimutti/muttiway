import { TRPCError } from "@trpc/server";
import { z } from "zod";

import {
  completeTask,
  listTasks,
  createTask,
  type CompleteTaskDeps,
  type ListTasksDeps,
  type CreateTaskDeps,
} from "@acme/tasks";

import { publicProcedure, router } from "../trpc.ts";
import { idParamSchema, wireDate } from "../validation.ts";

const MAX_PAGE_SIZE = 100;

// Why: a route may not import libs/infra, so it mirrors the task_status enum; tests/contracts.test.ts guards the copy.
export const TASK_STATUS = ["open", "completed"] as const;

const taskSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  status: z.enum(TASK_STATUS),
  createdAt: wireDate,
});

const taskListSchema = z.object({
  tasks: z.array(taskSchema),
  total: z.number().int(),
  page: z.number().int(),
  pageSize: z.number().int(),
});

const pageSchema = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(MAX_PAGE_SIZE).default(25),
});

const createTaskSchema = z.object({
  title: z.string().trim().min(1),
});

export interface TasksRoutesDeps {
  list: ListTasksDeps;
  create: CreateTaskDeps;
  complete: CompleteTaskDeps;
}

export function tasksRoutes(deps: TasksRoutesDeps) {
  return router({
    list: publicProcedure
      .input(pageSchema)
      .output(taskListSchema)
      .query(({ input }) => listTasks(deps.list, { page: input })),

    create: publicProcedure
      .input(createTaskSchema)
      .output(z.object({ taskId: z.string().uuid() }))
      .mutation(async ({ input }) => {
        const outcome = await createTask(deps.create, input);
        if (outcome.status === "title-too-long") {
          throw new TRPCError({
            code: "UNPROCESSABLE_CONTENT",
            message: "title is too long",
          });
        }
        return { taskId: outcome.taskId };
      }),

    complete: publicProcedure.input(idParamSchema).mutation(async ({ input }) => {
      const outcome = await completeTask(deps.complete, input.id);
      if (outcome.status === "not-found") {
        throw new TRPCError({ code: "NOT_FOUND", message: "task not found" });
      }
    }),
  });
}
