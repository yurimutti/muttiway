import { Container } from "inversify";

export function buildContainer(): Container {
  const container = new Container({ defaultScope: "Singleton" });

  return container;
}
