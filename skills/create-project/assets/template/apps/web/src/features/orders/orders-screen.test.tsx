import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, expect, it } from "vitest";

import { ApiProvider } from "../../api/index.ts";
import { OrdersScreen } from "./index.ts";

type Order = { id: string; customerEmail: string; totalCents: number; placedAt: string };

let saved: Order[] = [];
let declined = false;

const server = setupServer(
  http.get("*/trpc/orders.list", () => HttpResponse.json([{ result: { data: saved } }])),
  http.post("*/trpc/orders.place", async ({ request }) => {
    if (declined) {
      const data = { code: "PAYMENT_REQUIRED", httpStatus: 402, path: "orders.place" };
      const error = { message: "payment declined", code: -32002, data };
      return HttpResponse.json([{ error }], { status: 402 });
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
  saved = [];
  declined = false;
});
afterAll(() => server.close());

async function placeOrder(email: string, total: string) {
  const user = userEvent.setup();
  render(<OrdersScreen />, { wrapper: ApiProvider });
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

it("explains a declined payment and lists nothing", async () => {
  declined = true;
  await placeOrder("ana@example.com", "2000");
  expect((await screen.findByRole("alert")).textContent).toContain("payment declined");
  expect(screen.queryByRole("listitem")).toBeNull();
});
