import { desc } from "drizzle-orm";

import type { Database } from "../client.ts";
import { orders } from "../schema.ts";

export async function insertOrder(
  db: Database,
  order: { customerEmail: string; totalCents: number },
) {
  const [inserted] = await db.insert(orders).values(order).returning({ id: orders.id });
  if (!inserted) throw new Error("insert returned no order");
  return inserted;
}

export function findRecentOrders(db: Database, limit: number) {
  return db.select().from(orders).orderBy(desc(orders.placedAt)).limit(limit);
}
