import type * as React from "react";
import { useSyncExternalStore } from "react";

// Why: Next ships no memory router, so tests replace `next/link` and `next/navigation` with this one, which keeps the address in jsdom's own history.
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function navigate(method: "pushState" | "replaceState", href: string) {
  window.history[method](null, "", href);
  for (const listener of listeners) listener();
}

const router = {
  push: (href: string) => navigate("pushState", href),
  replace: (href: string) => navigate("replaceState", href),
};

export function useRouter() {
  return router;
}

export function usePathname() {
  return useSyncExternalStore(subscribe, () => window.location.pathname);
}

export function useSearchParams() {
  return new URLSearchParams(
    useSyncExternalStore(subscribe, () => window.location.search),
  );
}

export default function Link({
  href,
  onClick,
  children,
  ...props
}: React.ComponentProps<"a"> & { href: string }) {
  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    event.preventDefault();
    router.push(href);
  }

  return (
    <a {...props} href={href} onClick={handleClick}>
      {children}
    </a>
  );
}
