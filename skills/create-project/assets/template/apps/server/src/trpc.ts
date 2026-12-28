import { initTRPC } from "@trpc/server";

import type { UseCases } from "./composition/index.ts";

const t = initTRPC.context<{ useCases: UseCases }>().create({
  // Why: a database error message can contain SQL or a secret.
  errorFormatter: ({ shape, error }) =>
    error.code === "INTERNAL_SERVER_ERROR"
      ? { ...shape, message: "internal error", data: { ...shape.data, stack: undefined } }
      : shape,
});

export const router = t.router;
export const publicProcedure = t.procedure;
