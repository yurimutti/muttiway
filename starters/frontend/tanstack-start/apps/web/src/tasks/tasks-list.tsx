import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react";
import { getRouteApi } from "@tanstack/react-router";
import type * as React from "react";
import { useMemo } from "react";

import { DataTable, DataTablePagination } from "@acme/ui/components/data-table";
import { PageHeader } from "@acme/ui/layout/page-header";

import { tasksColumns } from "./columns.tsx";
import { CreateTaskButton } from "./create-task-dialog.tsx";
import { PAGE_SIZE, type TasksSearch } from "./filters.ts";
import { tasksQuery } from "./queries.ts";
import { useQuery } from "../libs/react-query.ts";

const TASKS_COPY = {
  title: msg`Tasks`,
  description: msg`Everything there is to do, and what is already done.`,
  empty: msg`No tasks yet. Create the first one.`,
  loadError: msg`Couldn't load tasks.`,
  pagination: msg`Tasks pages`,
  previous: msg`Previous`,
  next: msg`Next`,
} as const;

const route = getRouteApi("/_app/tasks/");

export function TasksList() {
  const { i18n } = useLingui();
  const search = route.useSearch();
  const navigate = route.useNavigate();

  const query = useQuery(tasksQuery(search));

  const setSearch = (next: Partial<TasksSearch>) =>
    navigate({ search: (previous) => ({ ...previous, ...next }) });

  const columns = useMemo(
    () =>
      tasksColumns({
        translate: (message) => i18n._(message),
        formatDate: (iso) => i18n.date(new Date(iso), { day: "numeric", month: "short" }),
      }),
    [i18n],
  );

  const actions = <CreateTaskButton />;
  const emptyMessage = i18n._(TASKS_COPY.empty);

  if (query.isPending) {
    return (
      <TasksScreen actions={actions}>
        <DataTable columns={columns} data={[]} loading empty={emptyMessage} />
      </TasksScreen>
    );
  }

  if (query.isError) {
    return (
      <TasksScreen actions={actions}>
        <DataTable
          columns={columns}
          data={[]}
          loading={false}
          empty={i18n._(TASKS_COPY.loadError)}
        />
      </TasksScreen>
    );
  }

  return (
    <TasksScreen
      actions={actions}
      pagination={
        <TasksPagination
          data={query.data}
          page={search.page}
          onPageChange={(page) => setSearch({ page })}
        />
      }
    >
      <DataTable
        columns={columns}
        data={query.data.tasks}
        loading={false}
        empty={emptyMessage}
      />
    </TasksScreen>
  );
}

function TasksScreen({
  actions,
  children,
  pagination,
}: {
  actions: React.ReactNode;
  children: React.ReactNode;
  pagination?: React.ReactNode;
}) {
  const { i18n } = useLingui();

  return (
    <>
      <PageHeader
        title={i18n._(TASKS_COPY.title)}
        description={i18n._(TASKS_COPY.description)}
        actions={actions}
      />

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-auto p-4 md:p-6">{children}</div>
        {pagination}
      </div>
    </>
  );
}

function TasksPagination({
  data,
  page,
  onPageChange,
}: {
  data: { total: number };
  page: number;
  onPageChange: (page: number) => void;
}) {
  const { i18n } = useLingui();
  const first = data.total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, data.total);

  return (
    <DataTablePagination
      page={page}
      pageSize={PAGE_SIZE}
      total={data.total}
      onPageChange={onPageChange}
      label={i18n._(TASKS_COPY.pagination)}
      summary={`${i18n.number(first)}–${i18n.number(last)} / ${i18n.number(data.total)}`}
      previousLabel={i18n._(TASKS_COPY.previous)}
      nextLabel={i18n._(TASKS_COPY.next)}
    />
  );
}
