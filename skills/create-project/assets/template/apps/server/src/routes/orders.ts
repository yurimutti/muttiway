import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { publicProcedure, router } from "../trpc.ts";

export const ordersRouter = router({
  list: publicProcedure.query(async ({ ctx }) => {
    const orders = await ctx.useCases.listOrders();
    return orders.map((order) => ({ ...order, placedAt: order.placedAt.toISOString() }));
  }),

  place: publicProcedure
    .input(z.object({ customerEmail: z.email(), totalCents: z.int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const outcome = await ctx.useCases.placeOrder(input);
      if (outcome.status === "above-limit") {
        throw new TRPCError({
          code: "UNPROCESSABLE_CONTENT",
          message: "order is above the limit",
        });
      }
      return { orderId: outcome.orderId };
    }),
});
