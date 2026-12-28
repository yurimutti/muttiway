import { I18nProvider } from "@lingui/react";
import { Outlet, createRootRouteWithContext } from "@tanstack/react-router";
import { useEffect } from "react";

import { Toaster } from "@acme/ui/components/toast";
import { TooltipProvider } from "@acme/ui/components/tooltip";
import { ThemeProvider } from "@acme/ui/lib/theme-provider";

import { activateLocale, i18n } from "../i18n/index.ts";
import { resolveLocale } from "../i18n/locale.ts";
import { useLocaleStore } from "../i18n/locale-store.ts";
import { queryClient } from "../query/index.ts";
import { QueryClientProvider, type QueryClientType } from "../libs/react-query.ts";

interface RouterContext {
  queryClient: QueryClientType;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  notFoundComponent: () => (
    <main className="container mx-auto p-4 pt-16">
      <h1 className="text-2xl font-medium">404</h1>
      <p className="text-muted-foreground">The requested page could not be found.</p>
    </main>
  ),
  component: RootComponent,
});

function RootComponent() {
  const storedLocale = useLocaleStore((state) => state.locale);

  useEffect(() => {
    const resolved = resolveLocale(storedLocale, navigator.languages);
    if (resolved !== i18n.locale) void activateLocale(resolved);
  }, [storedLocale]);

  return (
    <ThemeProvider>
      <I18nProvider i18n={i18n}>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Toaster>
              <Outlet />
            </Toaster>
          </TooltipProvider>
        </QueryClientProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
