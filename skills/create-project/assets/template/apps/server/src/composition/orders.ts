import { type Database, findRecentOrders, insertOrder } from "@acme/infra-db";
import { createListOrders, createPlaceOrder } from "@acme/orders";
import type { Container } from "inversify";

import { DATABASE, token } from "./tokens.ts";

const LIST_ORDERS = token<ReturnType<typeof createListOrders>>("listOrders");
const PLACE_ORDER = token<ReturnType<typeof createPlaceOrder>>("placeOrder");

export function composeOrders(container: Container) {
  container.bind(LIST_ORDERS).toResolvedValue(
    (db: Database) =>
      createListOrders({ findRecentOrders: (limit) => findRecentOrders(db, limit) }),
    [DATABASE],
  );
  container.bind(PLACE_ORDER).toResolvedValue(
    (db: Database) =>
      createPlaceOrder({ insertOrder: (order) => insertOrder(db, order) }),
    [DATABASE],
  );

  return {
    listOrders: container.get(LIST_ORDERS),
    placeOrder: container.get(PLACE_ORDER),
  };
}
