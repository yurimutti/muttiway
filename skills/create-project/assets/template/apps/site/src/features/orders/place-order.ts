"use server";

import { TRPCClientError } from "@trpc/client";
import { revalidatePath } from "next/cache";

import { api } from "../../api/index.ts";

type Refusal = string | null;

export async function placeOrder(_previous: Refusal, form: FormData): Promise<Refusal> {
  const customerEmail = form.get("customerEmail");
  const total = Number(form.get("total"));
  if (typeof customerEmail !== "string" || !Number.isFinite(total))
    return "invalid order";

  try {
    await api.orders.place.mutate({ customerEmail, totalCents: Math.round(total * 100) });
  } catch (error) {
    if (error instanceof TRPCClientError) return error.message;
    throw error;
  }
  revalidatePath("/");
  return null;
}
