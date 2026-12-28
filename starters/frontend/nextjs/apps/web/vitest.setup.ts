import "@testing-library/jest-dom/vitest";

import type { TestingLibraryMatchers } from "@testing-library/jest-dom/matchers";

// Why: jest-dom 7.0.1 still augments the `Assertion<T>` shape Vitest 5 no longer merges; drop this block once it ships a Vitest 5 augmentation.
declare module "vitest" {
  interface Matchers<
    R extends void | Promise<void> = void | Promise<void>,
    T = unknown,
  > extends TestingLibraryMatchers<unknown, R> {}
}

import { afterAll, afterEach, beforeAll, vi } from "vitest";

import { SIDEBAR_MEDIA_QUERY } from "@acme/ui/lib/sidebar";

import { resetBackendStatus } from "./src/backend-status/index.ts";
import { resetArchive } from "./src/test/archive.ts";
import { resetDevice } from "./src/test/device.ts";
import { server } from "./src/test/server.ts";

vi.mock("next/link", () => import("./src/test/navigation.tsx"));
vi.mock("next/navigation", () => import("./src/test/navigation.tsx"));

beforeAll(() => {
  // Why: without "error" a request nobody described falls through to the real network, where it hangs or quietly succeeds.
  server.listen({ onUnhandledFrame: "error" });

  layOutPanelGroups();

  // Why: jsdom implements no media queries; tests run on a desktop viewport.
  window.matchMedia = (query: string) => ({
    matches: query === SIDEBAR_MEDIA_QUERY,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
});

afterEach(() => {
  server.resetHandlers();
  resetBackendStatus();
  resetArchive();
  resetDevice();
});

afterAll(() => {
  server.close();
});

// Why: jsdom lays nothing out, and react-resizable-panels measures its panels and hit-tests its separators, so each panel gets a desktop-wide frame by its flex-grow.
const FRAME = { width: 1440, height: 900 };

function flexGrow(element: Element) {
  if (!(element instanceof HTMLElement)) return 0;
  return Number(element.style.flexGrow) || 1;
}

function panelWidth(panel: Element) {
  const panels = Array.from(panel.parentElement?.children ?? []).filter((child) =>
    child.hasAttribute("data-panel"),
  );
  const total = panels.reduce((sum, each) => sum + flexGrow(each), 0);
  return (FRAME.width * flexGrow(panel)) / total;
}

function leftOf(element: Element) {
  let left = 0;
  for (const sibling of Array.from(element.parentElement?.children ?? [])) {
    if (sibling === element) return left;
    if (sibling.hasAttribute("data-panel")) left += panelWidth(sibling);
  }
  return left;
}

function resizeEntry(target: Element): ResizeObserverEntry {
  const contentRect = target.getBoundingClientRect();
  const size = [{ inlineSize: contentRect.width, blockSize: contentRect.height }];
  return {
    target,
    contentRect,
    borderBoxSize: size,
    contentBoxSize: size,
    devicePixelContentBoxSize: size,
  };
}

// Why: sizes only change through inline styles here, so a style mutation is when a ResizeObserver would fire.
class StyleResizeObserver {
  #callback: ResizeObserverCallback;
  #mutations = new MutationObserver((records) =>
    this.#notify(
      records.flatMap((record) =>
        record.target instanceof Element ? [record.target] : [],
      ),
    ),
  );

  constructor(callback: ResizeObserverCallback) {
    this.#callback = callback;
  }

  observe(target: Element) {
    this.#mutations.observe(target, { attributes: true, attributeFilter: ["style"] });
    queueMicrotask(() => this.#notify([target]));
  }

  unobserve() {}

  disconnect() {
    this.#mutations.disconnect();
  }

  #notify(targets: Element[]) {
    this.#callback(targets.map(resizeEntry), this);
  }
}

function layOutPanelGroups() {
  globalThis.ResizeObserver = StyleResizeObserver;

  const getBoundingClientRect = HTMLElement.prototype.getBoundingClientRect;
  Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
    configurable: true,
    get(this: HTMLElement) {
      return this.hasAttribute("data-panel") ? panelWidth(this) : 0;
    },
  });
  HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
    if (this.hasAttribute("data-group"))
      return new DOMRect(0, 0, FRAME.width, FRAME.height);
    if (this.hasAttribute("data-panel"))
      return new DOMRect(leftOf(this), 0, panelWidth(this), FRAME.height);
    if (this.hasAttribute("data-separator"))
      return new DOMRect(leftOf(this), 0, 1, FRAME.height);
    return getBoundingClientRect.call(this);
  };
}
