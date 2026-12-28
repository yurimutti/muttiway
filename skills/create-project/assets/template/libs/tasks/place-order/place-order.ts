import { isAboveLimit } from "../order-limit.ts";

interface NewOrder {
  customerEmail: string;
  totalCents: number;
}

type InsertOrder = (order: NewOrder) => Promise<{ id: string }>;

export interface PlaceOrderDeps {
  insertOrder: InsertOrder;
}

export type PlaceOrderOutcome =
  | { status: "placed"; orderId: string }
  | { status: "above-limit" };

export function createPlaceOrder(deps: PlaceOrderDeps) {
  return async (order: NewOrder): Promise<PlaceOrderOutcome> => {
    if (isAboveLimit(order.totalCents)) return { status: "above-limit" };

    const { id } = await deps.insertOrder(order);
    return { status: "placed", orderId: id };
  };
}
