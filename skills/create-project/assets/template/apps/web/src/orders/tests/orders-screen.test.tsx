import { QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, expect, it } from "vitest";

import { queryClient } from "../../query/index.ts";
import { OrdersScreen } from "../index.ts";

type Order = { id: string; customerEmail: string; totalCents: number; placedAt: string };

let saved: Order[] = [];
let aboveLimit = false;

const server = setupServer(
  http.get("*/api/trpc/orders.list", () => HttpResponse.json([{ result: { data: saved } }])),
  http.post("*/api/trpc/orders.place", async ({ request }) => {
    if (aboveLimit) {
      const data = { code: "UNPROCESSABLE_CONTENT", httpStatus: 422, path: "orders.place" };
      const error = { message: "order is above the limit", code: -32022, data };
      return HttpResponse.json([{ error }], { status: 422 });
    }
    const body = (await request.json()) as Record<string, Omit<Order, "id" | "placedAt">>;
    const input = body["0"];
    if (!input) return new HttpResponse(null, { status: 400 });
    saved = [{ ...input, id: "1", placedAt: "2026-01-01T00:00:00.000Z" }, ...saved];
    return HttpResponse.json([{ result: { data: { orderId: "1" } } }]);
  }),
);

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => {
  cleanup();
  queryClient.clear();
  saved = [];
  aboveLimit = false;
});
afterAll(() => server.close());

async function placeOrder(email: string, total: string) {
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={queryClient}>
      <OrdersScreen />
    </QueryClientProvider>,
  );
  await screen.findByText("No orders yet.");
  await user.type(screen.getByLabelText("Customer email"), email);
  await user.type(screen.getByLabelText("Total"), total);
  await user.click(screen.getByRole("button", { name: "Place order" }));
}

it("shows an order after it is placed", async () => {
  await placeOrder("ana@example.com", "19.99");
  expect((await screen.findByRole("listitem")).textContent).toBe(
    "ana@example.com: $19.99",
  );
});

it("explains a refused order and lists nothing", async () => {
  aboveLimit = true;
  await placeOrder("ana@example.com", "2000");
  expect((await screen.findByRole("alert")).textContent).toContain("order is above the limit");
  expect(screen.queryByRole("listitem")).toBeNull();
});
