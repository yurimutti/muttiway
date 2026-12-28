import { Button } from "@acme/ui/components/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@acme/ui/components/field";
import { Input } from "@acme/ui/components/input";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { SubmitEvent } from "react";

import { api } from "../api/index.ts";
import { readOrder } from "./order-input.ts";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function OrdersScreen() {
  const queryClient = useQueryClient();
  const orders = useQuery(api.orders.list.queryOptions());
  const placeOrder = useMutation(
    api.orders.place.mutationOptions({
      onSuccess: () => queryClient.invalidateQueries(api.orders.list.queryFilter()),
    }),
  );

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const order = readOrder(new FormData(event.currentTarget));
    if (order) placeOrder.mutate(order);
  };

  return (
    <main className="mx-auto flex max-w-md flex-col gap-8 p-6">
      <h1 className="text-2xl font-semibold">Orders</h1>

      <form onSubmit={handleSubmit}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="customerEmail">Customer email</FieldLabel>
            <Input id="customerEmail" name="customerEmail" type="email" required />
          </Field>
          <Field>
            <FieldLabel htmlFor="total">Total</FieldLabel>
            <Input id="total" name="total" type="number" min="0.01" step="0.01" required />
          </Field>
          {placeOrder.isError && (
            <FieldError>Order not placed: {placeOrder.error.message}</FieldError>
          )}
          <Button type="submit" disabled={placeOrder.isPending}>
            Place order
          </Button>
        </FieldGroup>
      </form>

      {orders.isPending && <p>Loading orders…</p>}
      {orders.isError && <p role="alert">Orders could not be loaded.</p>}
      {orders.data?.length === 0 && <p>No orders yet.</p>}
      <ul className="flex flex-col gap-2">
        {orders.data?.map((order) => (
          <li key={order.id}>
            {order.customerEmail}: {money.format(order.totalCents / 100)}
          </li>
        ))}
      </ul>
    </main>
  );
}
