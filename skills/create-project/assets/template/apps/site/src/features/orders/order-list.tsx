const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

interface OrderListProps {
  orders: { id: string; customerEmail: string; totalCents: number }[];
}

export function OrderList({ orders }: OrderListProps) {
  if (orders.length === 0) return <p>No orders yet.</p>;

  return (
    <ul className="flex flex-col gap-2">
      {orders.map((order) => (
        <li key={order.id}>
          {order.customerEmail}: {money.format(order.totalCents / 100)}
        </li>
      ))}
    </ul>
  );
}
