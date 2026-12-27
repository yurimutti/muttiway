import { ordersRouter } from "./transport/orders.ts";
import { router } from "./transport/trpc.ts";

export const appRouter = router({ orders: ordersRouter });

export type AppRouter = typeof appRouter;
