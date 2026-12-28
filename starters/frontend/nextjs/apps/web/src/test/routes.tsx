import type { Route } from "next";
import { catchError, type ErrorInfo } from "next/error";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { AppShell } from "../app-shell/app-shell.tsx";
import { DefaultRouteError } from "../route-error.tsx";
import { TasksList, tasksSearchSchema } from "../tasks/index.ts";

// Why: built by hand, because Vitest cannot render the async Server Components under `src/app`.
const RouteError = catchError((_props: object, errorInfo: ErrorInfo) => (
  <DefaultRouteError {...errorInfo} />
));

function Redirect({ href }: { href: Route }) {
  const router = useRouter();

  useEffect(() => router.replace(href), [router, href]);

  return null;
}

function TestTasksPage() {
  const page = useSearchParams().get("page");
  const search = tasksSearchSchema.parse({ page: Number(page) });
  if (page !== String(search.page)) {
    return <Redirect href={`/tasks?page=${search.page}`} />;
  }

  return <TasksList search={search} />;
}

let crashRouteThrows = false;

export function makeCrashRouteThrow() {
  crashRouteThrows = true;
}

export function makeCrashRouteRecover() {
  crashRouteThrows = false;
}

function CrashRoute() {
  if (crashRouteThrows) throw new Error("intentional crash");
  return <main>Crash recovered</main>;
}

export function TestRoutes() {
  const pathname = usePathname();

  if (pathname === "/crash") {
    return (
      <RouteError>
        <CrashRoute />
      </RouteError>
    );
  }

  return (
    <RouteError>
      <AppShell>
        <RouteError>
          {pathname === "/" && <Redirect href="/tasks" />}
          {pathname !== "/" && <TestTasksPage />}
        </RouteError>
      </AppShell>
    </RouteError>
  );
}
