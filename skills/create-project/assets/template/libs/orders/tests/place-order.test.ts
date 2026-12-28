import { expect, it, vi } from "vitest";

import { createPlaceOrder } from "../index.ts";

it.each([
  [100_000, "placed", 1],
  [100_001, "above-limit", 0],
])("an order of %i cents is %s", async (totalCents, status, inserts) => {
  const insertOrder = vi.fn(async () => ({ id: "1" }));
  const placeOrder = createPlaceOrder({ insertOrder });

  const outcome = await placeOrder({ customerEmail: "ana@example.com", totalCents });

  expect(outcome.status).toBe(status);
  expect(insertOrder).toHaveBeenCalledTimes(inserts);
});
