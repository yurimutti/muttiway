const PAGE_SIZE = 50;

interface OrderSummary {
  id: string;
  customerEmail: string;
  totalCents: number;
  placedAt: Date;
}

type FindRecentOrders = (limit: number) => Promise<OrderSummary[]>;

export interface ListOrdersDeps {
  findRecentOrders: FindRecentOrders;
}

export function createListOrders(deps: ListOrdersDeps) {
  return () => deps.findRecentOrders(PAGE_SIZE);
}
