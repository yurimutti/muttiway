import { initTRPC } from "@trpc/server";

const t = initTRPC.create({
  // Why: the message of an unexpected error can carry SQL or a secret.
  errorFormatter: ({ shape, error }) =>
    error.code === "INTERNAL_SERVER_ERROR"
      ? { ...shape, message: "internal error", data: { ...shape.data, stack: undefined } }
      : shape,
});

export const router = t.router;
export const publicProcedure = t.procedure;
