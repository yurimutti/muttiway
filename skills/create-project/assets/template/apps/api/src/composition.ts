import { connect, type Database } from "@acme/db";
import { createListOrders, createPlaceOrder } from "@acme/orders";
import { chargePayment } from "@acme/payments";
import { Container, type ServiceIdentifier } from "inversify";

type ChargePayment = typeof chargePayment;

function token<T>(name: string): ServiceIdentifier<T> {
  return Symbol(name);
}

const TOKENS = {
  db: token<Database>("db"),
  chargePayment: token<ChargePayment>("chargePayment"),
  listOrders: token<ReturnType<typeof createListOrders>>("listOrders"),
  placeOrder: token<ReturnType<typeof createPlaceOrder>>("placeOrder"),
};

export function buildUseCases(database: Database) {
  const container = new Container({ defaultScope: "Singleton" });

  container.bind(TOKENS.db).toConstantValue(database);
  container.bind(TOKENS.chargePayment).toConstantValue(chargePayment);

  container
    .bind(TOKENS.listOrders)
    .toResolvedValue((db: Database) => createListOrders({ db }), [TOKENS.db]);
  container
    .bind(TOKENS.placeOrder)
    .toResolvedValue(
      (db: Database, charge: ChargePayment) =>
        createPlaceOrder({ db, chargePayment: charge }),
      [TOKENS.db, TOKENS.chargePayment],
    );

  return {
    listOrders: container.get(TOKENS.listOrders),
    placeOrder: container.get(TOKENS.placeOrder),
    checkReady: async () => {
      await database.execute("select 1");
    },
  };
}

export type UseCases = ReturnType<typeof buildUseCases>;

export function connectUseCases(databaseUrl: string) {
  const { db, close } = connect(databaseUrl);
  return { useCases: buildUseCases(db), close };
}
