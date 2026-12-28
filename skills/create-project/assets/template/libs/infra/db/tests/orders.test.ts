import { expect, it } from "vitest";

import { findRecentOrders, insertOrder } from "../index.ts";
import { createTestDb } from "../testing.ts";

it("finds the newest orders first, up to the limit", async () => {
  const db = await createTestDb();
  await insertOrder(db, { customerEmail: "first@example.com", totalCents: 100 });
  await insertOrder(db, { customerEmail: "second@example.com", totalCents: 200 });
  await insertOrder(db, { customerEmail: "third@example.com", totalCents: 300 });

  const found = await findRecentOrders(db, 2);
  expect(found.map((order) => order.customerEmail)).toEqual([
    "third@example.com",
    "second@example.com",
  ]);
});
