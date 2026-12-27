---
name: backend-architecture
description: How to structure a TypeScript backend with Fastify, tRPC and Zod in vertical slices, with explicit dependency injection through Inversify and pnpm workspaces. Use when adding or reviewing modules, use cases, procedures, database access or errors.
---

# Backend

## Anatomy of a slice

One folder, one behaviour. A slice is a function that receives its dependencies and returns the use case. This is `libs/modules/orders/place-order/place-order.ts`:

```ts
type ChargePayment = (charge: {
  customerEmail: string;
  amountCents: number;
}) => Promise<{ status: "charged" | "declined" }>;

export type PlaceOrderOutcome =
  | { status: "placed"; orderId: string }
  | { status: "payment-declined" };

export function createPlaceOrder(deps: { db: Database; chargePayment: ChargePayment }) {
  return async (input: { customerEmail: string; totalCents: number }): Promise<PlaceOrderOutcome> => {
    const payment = await deps.chargePayment({
      customerEmail: input.customerEmail,
      amountCents: input.totalCents,
    });
    if (payment.status === "declined") return { status: "payment-declined" };

    const [order] = await deps.db.insert(orders).values(input).returning({ id: orders.id });
    if (!order) throw new Error("insert returned no order");
    return { status: "placed", orderId: order.id };
  };
}
```

**Injection** happens in `apps/api/src/composition.ts`, the only file that knows Inversify. Each binding lists what it needs:

```ts
const TOKENS = {
  db: token<Database>("db"),
  chargePayment: token<ChargePayment>("chargePayment"),
  placeOrder: token<ReturnType<typeof createPlaceOrder>>("placeOrder"),
};

container
  .bind(TOKENS.placeOrder)
  .toResolvedValue(
    (db: Database, charge: ChargePayment) => createPlaceOrder({ db, chargePayment: charge }),
    [TOKENS.db, TOKENS.chargePayment],
  );
```

Use no decorators: Node cannot run them without a build. Resolve every use case in `buildUseCases`, so a missing binding stops the start and not a request.

**The procedure** validates, calls and maps. Nothing else:

```ts
place: publicProcedure
  .input(z.object({ customerEmail: z.email(), totalCents: z.int().positive() }))
  .mutation(async ({ ctx, input }) => {
    const outcome = await ctx.useCases.placeOrder(input);
    if (outcome.status === "payment-declined") {
      throw new TRPCError({ code: "PAYMENT_REQUIRED", message: "payment declined" });
    }
    return { orderId: outcome.orderId };
  }),
```

## Decisions

| Question | Answer |
| --- | --- |
| Does the slice receive `db` or a query function? | `db`. It owns its queries. |
| When does it declare a function type? | When the work belongs to another module or an external provider. |
| Two slices need the same rule? | A pure function in a file at the module's root. |
| Two slices look alike? | Leave them. Extract only what must change together. |
| Two modules need each other? | Neither imports the other. Composition passes the function. |
| Two writes must succeed together? | One `db.transaction` inside the slice. Keep calls to providers outside it. |
| Where does Zod go? | At every untrusted edge: procedure input, environment, provider responses. |
| Which failures are outcomes? | The ones a caller can act on. Bugs and outages throw, and the client sees only `internal error`. |

## Who may import what

| From | May import |
| --- | --- |
| Transport | Use cases from the context, never a module or the database |
| `composition.ts` | Every module's `index.ts`, and `libs/infra` |
| Slice | Its module's root files, and `libs/infra` |
| `libs/infra` | No business module |
| Frontend | The `AppRouter` type, and nothing else from the API |

## Library guidance

For how a library works, read its own skill or documentation. `docs/reference/library-skills.md` in the project says where each one is. tRPC's skills come inside its packages, in `node_modules/@trpc/server/skills/`.

This skill decides where code goes. The library's skill decides how to call it.

## Avoid

- `controllers`, `services`, `repositories` and `utils` folders.
- An interface with one implementation.
- Passing the container around, or calling `container.get` outside `composition.ts`.
- Returning database rows without deciding what the client should see.
