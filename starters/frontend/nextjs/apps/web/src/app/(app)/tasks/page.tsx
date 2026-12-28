import { redirect } from "next/navigation";

import { TasksList, tasksSearchSchema } from "../../../tasks/index.ts";

export default async function TasksPage({ searchParams }: PageProps<"/tasks">) {
  const { page } = await searchParams;
  // Why: `.catch()` on every field means a hand-typed `?page=banana` falls back instead of crashing the route.
  const search = tasksSearchSchema.parse({ page: Number(page) });
  // Why: the URL owns the page, so an address that does not spell the validated search is replaced by the one that does.
  if (page !== String(search.page)) redirect(`/tasks?page=${search.page}`);

  return <TasksList search={search} />;
}
