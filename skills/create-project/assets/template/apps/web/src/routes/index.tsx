import { createFileRoute } from "@tanstack/react-router";

import { OrdersScreen } from "../orders/index.ts";

export const Route = createFileRoute("/")({ component: OrdersScreen });
