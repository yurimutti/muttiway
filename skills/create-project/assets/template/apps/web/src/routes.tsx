import { createRootRoute, createRoute, createRouter } from "@tanstack/react-router";

import { OrdersScreen } from "./features/orders/index.ts";

const rootRoute = createRootRoute();

const ordersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: OrdersScreen,
});

export const router = createRouter({ routeTree: rootRoute.addChildren([ordersRoute]) });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
