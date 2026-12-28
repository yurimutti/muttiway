"use client";

import { I18nProvider } from "@lingui/react";
import { useEffect, type ReactNode } from "react";

import { Toaster } from "@acme/ui/components/toast";
import { TooltipProvider } from "@acme/ui/components/tooltip";
import { ThemeProvider } from "@acme/ui/lib/theme-provider";

import { activateLocale, i18n } from "../i18n/index.ts";
import { resolveLocale } from "../i18n/locale.ts";
import { useLocaleStore } from "../i18n/locale-store.ts";
import { queryClient } from "../query/index.ts";
import { QueryClientProvider } from "../libs/react-query.ts";

export function Providers({ children }: { children: ReactNode }) {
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
            <Toaster>{children}</Toaster>
          </TooltipProvider>
        </QueryClientProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
