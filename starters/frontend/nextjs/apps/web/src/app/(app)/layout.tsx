"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

// Why: the shell restores the sidebar layout from `localStorage`, which a server render does not have, so the product renders in the browser only.
const AppShell = dynamic(
  () => import("../../app-shell/app-shell.tsx").then((module) => module.AppShell),
  { ssr: false },
);

export default function AppLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <AppShell>{children}</AppShell>;
}
