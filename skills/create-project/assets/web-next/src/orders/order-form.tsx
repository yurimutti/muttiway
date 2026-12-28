"use client";

import { Button } from "@acme/ui/components/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@acme/ui/components/field";
import { Input } from "@acme/ui/components/input";
import { useActionState } from "react";

import { placeOrder } from "./place-order.ts";

export function OrderForm() {
  const [error, submit, isPending] = useActionState(placeOrder, null);

  return (
    <form action={submit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="customerEmail">Customer email</FieldLabel>
          <Input id="customerEmail" name="customerEmail" type="email" required />
        </Field>
        <Field>
          <FieldLabel htmlFor="total">Total</FieldLabel>
          <Input id="total" name="total" type="number" min="0.01" step="0.01" required />
        </Field>
        {error !== null && <FieldError>Order not placed: {error}</FieldError>}
        <Button type="submit" disabled={isPending}>
          Place order
        </Button>
      </FieldGroup>
    </form>
  );
}
