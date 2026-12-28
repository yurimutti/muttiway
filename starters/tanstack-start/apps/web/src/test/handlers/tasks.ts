import { http } from "msw";

import { completeTask, createTask, readArchive } from "../archive.ts";
import { trpcError, trpcInput, trpcResult } from "../trpc.ts";

// Why: the API's own default, so an unpaged read answers the same size.
const DEFAULT_PAGE_SIZE = 25;

export const tasksHandlers = [
  http.get("/api/trpc/tasks.list", ({ request }) => {
    const input = trpcInput<{ page?: number; pageSize?: number }>(request);

    return trpcResult(
      readArchive({
        page: input.page ?? 1,
        pageSize: input.pageSize ?? DEFAULT_PAGE_SIZE,
      }),
    );
  }),

  http.post<never, { title?: string }>("/api/trpc/tasks.create", async ({ request }) => {
    const body = await request.json();
    const outcome = createTask(body.title?.trim() ?? "");
    if (outcome.status === "refused") {
      return trpcError("UNPROCESSABLE_CONTENT", "title is too long");
    }
    return trpcResult({ taskId: outcome.taskId });
  }),

  http.post<never, { id?: string }>("/api/trpc/tasks.complete", async ({ request }) => {
    const body = await request.json();
    const outcome = completeTask(body.id ?? "");
    if (outcome.status === "not-found") return trpcError("NOT_FOUND", "task not found");
    return trpcResult();
  }),
];
