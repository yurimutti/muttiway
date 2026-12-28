import { checkHealth, connect, type Database } from "@acme/infra-db";
import { Container } from "inversify";

import { composeOrders } from "./orders.ts";
import { DATABASE } from "./tokens.ts";

export function buildUseCases(database: Database) {
  const container = new Container({ defaultScope: "Singleton" });
  container.bind(DATABASE).toConstantValue(database);

  return {
    ...composeOrders(container),
    checkReady: () => checkHealth(database),
  };
}

export type UseCases = ReturnType<typeof buildUseCases>;

export function connectUseCases(databaseUrl: string) {
  const { db, close } = connect(databaseUrl);
  return { useCases: buildUseCases(db), close };
}
