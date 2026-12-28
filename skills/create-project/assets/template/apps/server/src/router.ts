import { ordersRouter } from "./routes/orders.ts";
import { router } from "./trpc.ts";

export const appRouter = router({ orders: ordersRouter });

export type AppRouter = typeof appRouter;
