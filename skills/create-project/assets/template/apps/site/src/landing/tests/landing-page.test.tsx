import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { LandingPage } from "../index.ts";

it("leads to the product", () => {
  render(<LandingPage />);
  const link = screen.getByRole("link", { name: "Open the app" });
  expect(link.getAttribute("href")).toBe("http://localhost:5173");
});
