import type { Route } from "next";
import { ListTodo } from "@acme/ui/icons";
import type { NavItem } from "@acme/ui/layout/nav-sidebar";

export type NavId = "tasks";

export interface AppNavItem extends NavItem {
  id: NavId;
}

export const NAV_ROUTES: Record<NavId, Route> = {
  tasks: "/tasks",
};

export const NAV_ITEMS: AppNavItem[] = [{ id: "tasks", label: "Tasks", icon: ListTodo }];

export function activeNavId(pathname: string): NavId | undefined {
  return NAV_ITEMS.find(({ id }) => pathname.startsWith(NAV_ROUTES[id]))?.id;
}
