import type { TaskPage, TaskRow, Paginated } from "@acme/infra-db";

export interface TaskList {
  tasks: TaskRow[];
  total: number;
  page: number;
  pageSize: number;
}

type ListTasksPage = (page?: TaskPage) => Promise<Paginated<TaskRow>>;

export interface ListTasksDeps {
  listTasksPage: ListTasksPage;
}

export async function listTasks(
  deps: ListTasksDeps,
  view: { page?: TaskPage } = {},
): Promise<TaskList> {
  const listed = await deps.listTasksPage(view.page);

  return {
    tasks: listed.rows,
    total: listed.total,
    page: listed.page,
    pageSize: listed.pageSize,
  };
}
