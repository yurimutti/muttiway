import { createRouter as createTanStackRouter } from "@tanstack/react-router";

import { routeTree } from "./routeTree.gen.ts";
import { queryClient } from "./query/index.ts";
import { DefaultRouteError } from "./route-error.tsx";

export function getRouter() {
  const router = createTanStackRouter({
    routeTree,
    // Why: route guards run before components exist, so they read data through the query cache rather than a hook.
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    defaultErrorComponent: DefaultRouteError,
  });

  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
