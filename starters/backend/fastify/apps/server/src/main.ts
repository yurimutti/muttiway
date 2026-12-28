import { createDb } from "@acme/infra-db";
import { logger } from "@acme/infra-logger";

import { buildReadinessChecks } from "./composition/health.ts";
import { resolveApiEnv } from "./env.ts";
import { createApp } from "./server.ts";

const apiLogger = logger.child({ component: "api" });

const env = resolveApiEnv(process.env);

const db = createDb(env.databaseUrl);

const app = createApp({
  db,
  trustedOrigins: env.trustedOrigins,
  readinessChecks: buildReadinessChecks(db),
});

// Why: Fastify listens on localhost alone by default, which a container cannot publish.
await app.listen({ host: "0.0.0.0", port: env.port });
apiLogger.info({ port: env.port }, "api listening");

async function shutdown() {
  await app.close();
  process.exit(0);
}

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => void shutdown());
}
