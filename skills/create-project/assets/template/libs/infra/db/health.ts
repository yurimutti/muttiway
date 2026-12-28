import type { Database } from "./client.ts";

export async function checkHealth(db: Database): Promise<void> {
  await db.execute("select 1");
}
