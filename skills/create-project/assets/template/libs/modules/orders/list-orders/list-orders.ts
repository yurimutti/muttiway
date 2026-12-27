import { type Database, orders } from "@acme/db";
import { desc } from "drizzle-orm";

const PAGE_SIZE = 50;

export function createListOrders({ db }: { db: Database }) {
  return () => db.select().from(orders).orderBy(desc(orders.placedAt)).limit(PAGE_SIZE);
}
