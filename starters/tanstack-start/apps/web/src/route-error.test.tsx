import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { renderApp } from "./test/render.tsx";
import { makeCrashRouteRecover, makeCrashRouteThrow } from "./test/routes.tsx";

describe("route runtime errors", () => {
  afterEach(() => {
    makeCrashRouteRecover();
  });

  it("uses the TanStack Router default error component and resets", async () => {
    makeCrashRouteThrow();

    const { user } = await renderApp({ path: "/crash" });

    expect(await screen.findByText("Something went wrong.")).toBeInTheDocument();
    expect(
      screen.getByText("An unexpected error interrupted this screen."),
    ).toBeInTheDocument();

    makeCrashRouteRecover();
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("Crash recovered")).toBeInTheDocument();
    expect(screen.queryByText("Something went wrong.")).not.toBeInTheDocument();
  });
});
