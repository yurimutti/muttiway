import { I18nProvider } from "@lingui/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRouter,
} from "@tanstack/react-router";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type * as React from "react";

import { Toaster } from "@acme/ui/components/toast";
import { TooltipProvider } from "@acme/ui/components/tooltip";
import { ThemeProvider } from "@acme/ui/lib/theme-provider";

import { i18n } from "../i18n/index.ts";
import { QueryClientProvider, type QueryClientType } from "../libs/react-query.ts";
import { createQueryClient } from "../query/index.ts";
import { DefaultRouteError } from "../route-error.tsx";
import { testRouteTree } from "./routes.tsx";

function AppProviders({
  children,
  queryClient = createQueryClient(),
}: {
  children: React.ReactNode;
  queryClient?: QueryClientType;
}) {
  return (
    <ThemeProvider>
      <I18nProvider i18n={i18n}>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Toaster>{children}</Toaster>
          </TooltipProvider>
        </QueryClientProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}

export interface RenderAppOptions {
  path?: string;
}

export async function renderApp(options: RenderAppOptions = {}) {
  const queryClient = createQueryClient();
  const router = createRouter({
    routeTree: testRouteTree,
    context: { queryClient },
    history: createMemoryHistory({ initialEntries: [options.path ?? "/tasks"] }),
    defaultErrorComponent: DefaultRouteError,
  });

  const user = userEvent.setup();
  const result = render(
    <AppProviders queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  await act(async () => {
    await router.load();
  });

  return { ...result, user, router, queryClient };
}

// Why: jsdom applies no CSS, so the sidebar and the bottom bar both render; chrome queries scope to the sidebar.
export function desktopNav() {
  return within(screen.getByRole("navigation", { name: "Main" }));
}

// Why: nav labels sit in both navs, so page assertions scope to `main`.
export function mainContent() {
  return within(screen.getByRole("main"));
}
