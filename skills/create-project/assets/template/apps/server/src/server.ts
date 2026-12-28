import {
  fastifyTRPCPlugin,
  type FastifyTRPCPluginOptions,
} from "@trpc/server/adapters/fastify";
import Fastify, { type FastifyServerOptions } from "fastify";

import type { UseCases } from "./composition/index.ts";
import { type AppRouter, appRouter } from "./router.ts";

export function buildServer(useCases: UseCases, options: FastifyServerOptions = {}) {
  const app = Fastify({
    ...options,
    // Why: a tRPC batch puts every procedure name in one path parameter.
    routerOptions: { maxParamLength: 5000 },
  });

  app.get("/health/live", async () => ({ status: "ok" }));
  app.get("/health/ready", async (request, reply) => {
    try {
      await useCases.checkReady();
      return { status: "ok" };
    } catch (error) {
      request.log.error(error);
      return reply.code(503).send({ status: "unavailable" });
    }
  });

  app.register(fastifyTRPCPlugin, {
    prefix: "/trpc",
    trpcOptions: {
      router: appRouter,
      createContext: () => ({ useCases }),
      onError: ({ error, path }) => {
        if (error.code === "INTERNAL_SERVER_ERROR") app.log.error({ err: error, path });
      },
    },
  } satisfies FastifyTRPCPluginOptions<AppRouter>);

  return app;
}
