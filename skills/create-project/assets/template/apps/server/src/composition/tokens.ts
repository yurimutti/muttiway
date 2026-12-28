import type { Database } from "@acme/infra-db";
import type { ServiceIdentifier } from "inversify";

export function token<T>(name: string): ServiceIdentifier<T> {
  return Symbol(name);
}

export const DATABASE = token<Database>("database");
