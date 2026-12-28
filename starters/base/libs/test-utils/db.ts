import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import type { Database } from "@acme/infra-db";
import { schema } from "@acme/infra-db";

const migrationsFolder = new URL("../infra/db/migrations", import.meta.url).pathname;

export interface TestDb {
  pglite: PGlite;
  db: Database;
  close(): Promise<void>;
}

// Why: the real migrations run here, so the schema under test is the schema that ships.
export async function createTestDb(): Promise<TestDb> {
  const pglite = new PGlite();
  const pgliteDb = drizzle(pglite, { schema });
  await migrate(pgliteDb, { migrationsFolder });
  const db: Database = pgliteDb;
  return { pglite, db, close: () => pglite.close() };
}
