import { api, type RouterOutput } from "../api/index.ts";
import { queryOptions, useMutation, useQueryClient } from "../libs/react-query.ts";
import { PAGE_SIZE, type TasksSearch } from "./filters.ts";

export type Task = RouterOutput["tasks"]["list"]["tasks"][number];

const tasksQueryKey = ["tasks"] as const;

// Why: search lives in the cache key so changing the page avoids a flash of stale rows.
export function tasksQuery(search: TasksSearch) {
  return queryOptions({
    queryKey: [...tasksQueryKey, search],
    queryFn: () => api.tasks.list.query({ page: search.page, pageSize: PAGE_SIZE }),
    placeholderData: (previous) => previous,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (title: string) => api.tasks.create.mutate({ title }),
    // Why: awaited before mutateAsync resolves, so the dialog closes onto a list that already shows the new task.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tasksQueryKey }),
  });
}

export function useCompleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskId: string) => api.tasks.complete.mutate({ id: taskId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tasksQueryKey }),
  });
}
