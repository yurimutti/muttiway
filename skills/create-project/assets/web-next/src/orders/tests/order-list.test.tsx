import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import { OrderList } from "../order-list.tsx";

afterEach(cleanup);

it("shows who ordered and how much", () => {
  render(
    <OrderList
      orders={[{ id: "1", customerEmail: "ana@example.com", totalCents: 1999 }]}
    />,
  );
  expect(screen.getByRole("listitem").textContent).toBe("ana@example.com: $19.99");
});

it("says when there are no orders", () => {
  render(<OrderList orders={[]} />);
  expect(screen.getByText("No orders yet.")).toBeDefined();
});
