import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import { migrate as migratePostgres } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

import type { Database } from "../client.ts";
import * as schema from "../schema.ts";

const migrationsFolder = new URL("../migrations", import.meta.url).pathname;

// Why: CI sets DATABASE_URL to run the suite on real Postgres, and PGlite lets it run anywhere else.
export async function createTestDb(): Promise<{
  db: Database;
  close: () => Promise<void>;
}> {
  const url = process.env["DATABASE_URL"];

  if (url) {
    const client = postgres(url, { max: 1 });
    const db = drizzlePostgres(client, { schema });
    await migratePostgres(db, { migrationsFolder });
    return { db, close: () => client.end() };
  }

  const pglite = new PGlite();
  const pgliteDb = drizzlePglite(pglite, { schema });
  await migratePglite(pgliteDb, { migrationsFolder });
  const db: Database = pgliteDb;
  return { db, close: () => pglite.close() };
}
