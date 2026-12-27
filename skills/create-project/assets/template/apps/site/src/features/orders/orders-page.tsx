import { api } from "../../api/index.ts";
import { OrderForm } from "./order-form.tsx";
import { OrderList } from "./order-list.tsx";

export async function OrdersPage() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-8 p-6">
      <h1 className="text-2xl font-semibold">Orders</h1>
      <OrderForm />
      <OrderList orders={await api.orders.list.query()} />
    </main>
  );
}
