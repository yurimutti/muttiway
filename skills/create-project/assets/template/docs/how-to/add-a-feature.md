# Add a feature

The example adds "cancel an order".

## 1. Write the slice

Create `libs/modules/orders/cancel-order/cancel-order.ts`. Name every outcome the caller must handle:

```ts
import { type Database, orders } from "@acme/db";
import { eq } from "drizzle-orm";

export type CancelOrderOutcome = { status: "cancelled" } | { status: "not-found" };

export function createCancelOrder({ db }: { db: Database }) {
  return async (orderId: string): Promise<CancelOrderOutcome> => {
    const cancelled = await db
      .delete(orders)
      .where(eq(orders.id, orderId))
      .returning({ id: orders.id });
    return { status: cancelled.length > 0 ? "cancelled" : "not-found" };
  };
}
```

Export it from `libs/modules/orders/index.ts`.

If it needs another module or an external provider, declare the function type in the slice, as `place-order` does with `ChargePayment`.

## 2. Wire it

In `apps/api/src/composition.ts`, add a token to `TOKENS`:

```ts
cancelOrder: token<ReturnType<typeof createCancelOrder>>("cancelOrder"),
```

Bind it in `buildUseCases`:

```ts
container
  .bind(TOKENS.cancelOrder)
  .toResolvedValue((db: Database) => createCancelOrder({ db }), [TOKENS.db]);
```

Return it from `buildUseCases`:

```ts
cancelOrder: container.get(TOKENS.cancelOrder),
```

## 3. Expose it

Add a procedure to `apps/api/src/transport/orders.ts`:

```ts
cancel: publicProcedure
  .input(z.object({ orderId: z.uuid() }))
  .mutation(async ({ ctx, input }) => {
    const outcome = await ctx.useCases.cancelOrder(input.orderId);
    if (outcome.status === "not-found") throw new TRPCError({ code: "NOT_FOUND" });
  }),
```

Frontends see its types at once. There is nothing to generate.

## 4. Test it

In `apps/api/tests/orders.test.ts`, call it through the tRPC client. Cover the success and each refusal.

## 5. Use it in a frontend

Add it to `src/features/orders/` in the app that needs it. Export only what a route or page uses.

## 6. Check it

```sh
pnpm check
```

## When the feature needs more

- **A table or column:** edit `libs/infra/db/schema.ts`, then run `pnpm db:generate --name describe-the-change`. Commit the generated migration.
- **A new module:** copy the shape of `libs/modules/payments`, add it to `apps/api/package.json` and run `pnpm install`. The import rules already cover it.
