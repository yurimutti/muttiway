import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema.ts";

export { schema };

// Why: postgres-js, PGlite and a Drizzle transaction all extend this type, so one query runs on each without a cast.
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

// Why: a module-scope client would open a connection whenever this package is imported.
export function createDb(url: string): Database {
  return drizzle(postgres(url), { schema });
}
