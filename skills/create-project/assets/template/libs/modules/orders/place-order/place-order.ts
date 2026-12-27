import { type Database, orders } from "@acme/db";

type ChargePayment = (charge: {
  customerEmail: string;
  amountCents: number;
}) => Promise<{ status: "charged" | "declined" }>;

export type PlaceOrderOutcome =
  | { status: "placed"; orderId: string }
  | { status: "payment-declined" };

export function createPlaceOrder(deps: { db: Database; chargePayment: ChargePayment }) {
  return async (input: {
    customerEmail: string;
    totalCents: number;
  }): Promise<PlaceOrderOutcome> => {
    const payment = await deps.chargePayment({
      customerEmail: input.customerEmail,
      amountCents: input.totalCents,
    });
    if (payment.status === "declined") return { status: "payment-declined" };

    const [order] = await deps.db
      .insert(orders)
      .values(input)
      .returning({ id: orders.id });
    if (!order) throw new Error("insert returned no order");
    return { status: "placed", orderId: order.id };
  };
}
