import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test } from "vitest";

import { App } from "./app.tsx";

afterEach(cleanup);

test("shows the notes of the folder that was chosen", async () => {
  render(<App />);
  expect(screen.getByText("Call the bank")).toBeDefined();

  await userEvent.click(screen.getByRole("button", { name: "Home" }));

  expect(screen.getByText("Buy milk")).toBeDefined();
  expect(screen.queryByText("Call the bank")).toBeNull();
});
