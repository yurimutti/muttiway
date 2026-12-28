import type { SQL } from "drizzle-orm";
import type { PgColumn, PgSelect } from "drizzle-orm/pg-core";

// Why: LIMIT without a total order lets a row repeat or vanish across pages, so orderBy is required.
export function withPagination<T extends PgSelect>(
  query: T,
  orderBy: PgColumn | SQL | SQL.Aliased,
  page: number,
  pageSize: number,
) {
  return query
    .orderBy(orderBy)
    .limit(pageSize)
    .offset((page - 1) * pageSize);
}

export interface Paginated<TRow> {
  rows: TRow[];
  total: number;
  page: number;
  pageSize: number;
}
