import type { Database } from "@acme/infra-db";

import type { buildReadinessChecks } from "./composition/health.ts";

export interface ApiDeps {
  db: Database;
  trustedOrigins: string[];
  readinessChecks: ReturnType<typeof buildReadinessChecks>;
}
