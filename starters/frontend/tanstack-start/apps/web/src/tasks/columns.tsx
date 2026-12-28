import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { createColumnHelper } from "@tanstack/react-table";

import { Badge } from "@acme/ui/components/badge";
import type { DataTableFeatures } from "@acme/ui/components/data-table";

import { CompleteTaskButton } from "./complete-task-button.tsx";
import type { Task } from "./queries.ts";

const TASKS_COLUMNS_COPY = {
  task: msg`Task`,
  status: msg`Status`,
  created: msg`Created`,
  open: msg`Open`,
  completed: msg`Completed`,
} as const;

const STATUS_LABELS: Record<Task["status"], MessageDescriptor> = {
  open: TASKS_COLUMNS_COPY.open,
  completed: TASKS_COLUMNS_COPY.completed,
};

const STATUS_BADGE = {
  open: "outline",
  completed: "success",
} as const satisfies Record<Task["status"], string>;

const columnHelper = createColumnHelper<DataTableFeatures, Task>();

export interface ColumnDeps {
  translate: (message: MessageDescriptor) => string;
  formatDate: (iso: string) => string;
}

export function tasksColumns({ translate, formatDate }: ColumnDeps) {
  return columnHelper.columns([
    columnHelper.accessor("title", {
      header: () => translate(TASKS_COLUMNS_COPY.task),
      cell: ({ row }) => <span className="font-medium">{row.original.title}</span>,
    }),
    columnHelper.accessor("status", {
      header: () => translate(TASKS_COLUMNS_COPY.status),
      cell: ({ row }) => (
        <Badge variant={STATUS_BADGE[row.original.status]}>
          {translate(STATUS_LABELS[row.original.status])}
        </Badge>
      ),
    }),
    columnHelper.accessor("createdAt", {
      header: () => translate(TASKS_COLUMNS_COPY.created),
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {formatDate(row.original.createdAt)}
        </span>
      ),
    }),
    columnHelper.display({
      id: "complete",
      cell: ({ row }) => <CompleteTaskButton task={row.original} />,
    }),
  ]);
}
