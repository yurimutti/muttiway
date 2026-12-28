import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react";
import { Link, useRouterState } from "@tanstack/react-router";
import type * as React from "react";

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@acme/ui/components/sidebar";
import { AcmeMark } from "@acme/ui/icons";
import { AppFrame } from "@acme/ui/layout/app-frame";
import { NavBar } from "@acme/ui/layout/nav-bar";
import { NavSidebar } from "@acme/ui/layout/nav-sidebar";

import { BackendStatusBanner } from "../backend-status/index.ts";
import { activeNavId, NAV_ITEMS, NAV_ROUTES, type AppNavItem } from "./nav-items.ts";

const SHELL_COPY = {
  skipToContent: msg`Skip to content`,
  mainNav: msg`Main`,
  // Why: two landmarks with the same destinations need distinct names.
  mainNavBar: msg`Main, bottom bar`,
  resizeNav: msg`Resize navigation`,
} as const;

function renderNavItem(item: AppNavItem, content: React.ReactNode) {
  return (
    <Link to={NAV_ROUTES[item.id]} aria-label={item.label}>
      {content}
    </Link>
  );
}

// Why: `contents`, so `NavBar`'s fixed-size slot, not the link, is what its flexbox sizes.
function renderBarItem(item: AppNavItem, content: React.ReactNode) {
  return (
    <Link to={NAV_ROUTES[item.id]} aria-label={item.label} className="contents">
      {content}
    </Link>
  );
}

function BrandLink() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg" render={<Link to={NAV_ROUTES.tasks} />}>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary">
            <AcmeMark
              size="micro"
              aria-hidden
              className="*:fill-sidebar-primary-foreground"
            />
          </span>
          <span className="font-medium">Acme</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { i18n } = useLingui();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const activeId = activeNavId(pathname);

  return (
    <AppFrame
      layoutId="acme.sidebar-layout"
      resizeLabel={i18n._(SHELL_COPY.resizeNav)}
      banner={<BackendStatusBanner />}
      skipLabel={i18n._(SHELL_COPY.skipToContent)}
      nav={
        <NavSidebar
          items={NAV_ITEMS}
          label={i18n._(SHELL_COPY.mainNav)}
          activeId={activeId}
          header={<BrandLink />}
          footer={null}
          renderItem={renderNavItem}
        />
      }
      navFallback={
        <NavBar
          items={NAV_ITEMS}
          label={i18n._(SHELL_COPY.mainNavBar)}
          activeId={activeId}
          renderItem={renderBarItem}
        />
      }
    >
      {children}
    </AppFrame>
  );
}
