import { fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { desktopNav, renderApp } from "../../test/render.tsx";

function sidebarState() {
  return document.querySelector("[data-slot=sidebar]")?.getAttribute("data-state");
}

describe("the desktop sidebar", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("leads home from the logo", async () => {
    const { user } = await renderApp({ path: "/tasks?page=3" });

    await user.click(desktopNav().getByRole("link", { name: "Acme" }));

    await waitFor(() =>
      expect(`${window.location.pathname}${window.location.search}`).toBe(
        "/tasks?page=1",
      ),
    );
  });

  it("marks the current destination", async () => {
    await renderApp({ path: "/tasks" });

    expect(desktopNav().getByRole("link", { name: "Tasks" })).toHaveAttribute(
      "data-active",
    );
  });

  it("collapses to icons and back with Cmd/Ctrl+B", async () => {
    await renderApp({ path: "/tasks" });

    fireEvent.keyDown(window, { key: "b", ctrlKey: true });
    await waitFor(() => expect(sidebarState()).toBe("collapsed"));

    fireEvent.keyDown(window, { key: "b", metaKey: true });
    await waitFor(() => expect(sidebarState()).toBe("expanded"));
  });

  it("ignores Cmd/Ctrl+B on a small screen, where it is hidden", async () => {
    vi.stubGlobal("matchMedia", (media: string) => ({
      matches: false,
      media,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    await renderApp({ path: "/tasks" });

    const notPrevented = fireEvent.keyDown(window, { key: "b", ctrlKey: true });

    expect(notPrevented).toBe(true);
    expect(sidebarState()).toBe("expanded");
  });

  it("offers a keyboard separator to resize the navigation", async () => {
    await renderApp({ path: "/tasks" });

    expect(
      screen.getByRole("separator", { name: "Resize navigation" }),
    ).toBeInTheDocument();
  });
});
