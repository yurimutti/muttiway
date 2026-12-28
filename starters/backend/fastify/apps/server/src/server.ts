import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import {
  fastifyTRPCPlugin,
  type FastifyTRPCPluginOptions,
} from "@trpc/server/adapters/fastify";
import Fastify from "fastify";

import { logger } from "@acme/infra-logger";

import { buildContainer } from "./composition/container.ts";
import { buildHealthDeps } from "./composition/health.ts";
import type { ApiDeps } from "./deps.ts";
import { healthRoutes } from "./routes/health.ts";
import { router } from "./trpc.ts";

const apiLogger = logger.child({ component: "api" });

const MAX_BODY_BYTES = 256 * 1024;

function buildAppRouter(_container: ReturnType<typeof buildContainer>) {
  return router({});
}

export type AppRouter = ReturnType<typeof buildAppRouter>;

export function createApp(deps: ApiDeps) {
  const appRouter = buildAppRouter(buildContainer());

  const app = Fastify({
    bodyLimit: MAX_BODY_BYTES,
    // Why: a tRPC batch puts every procedure name in one path parameter.
    routerOptions: { maxParamLength: 5000 },
  });

  app.register(helmet);
  app.register(cors, {
    origin: deps.trustedOrigins,
    credentials: true,
    allowedHeaders: ["Content-Type"],
    maxAge: 600,
  });

  app.register(healthRoutes(buildHealthDeps()), {
    prefix: "/health",
  });

  app.register(fastifyTRPCPlugin, {
    prefix: "/trpc",
    trpcOptions: {
      router: appRouter,
      onError: ({ error, path, type }) => {
        if (error.code !== "INTERNAL_SERVER_ERROR") return;
        apiLogger.error({ error, path, type }, "unhandled api error");
      },
    },
  } satisfies FastifyTRPCPluginOptions<AppRouter>);

  app.setNotFoundHandler((_request, reply) =>
    reply.code(404).send({ error: "not found" }),
  );
  app.setErrorHandler((error: { statusCode?: number }, request, reply) => {
    if (error.statusCode === 413) {
      return reply.code(413).send({ error: "payload too large" });
    }
    if (error.statusCode !== undefined && error.statusCode < 500) {
      return reply.code(error.statusCode).send({ error: "request rejected" });
    }
    apiLogger.error(
      { error, method: request.method, path: request.url },
      "unhandled api error",
    );
    return reply.code(500).send({ error: "internal error" });
  });

  return app;
}
