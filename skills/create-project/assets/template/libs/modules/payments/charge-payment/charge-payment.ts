const EXAMPLE_DECLINE_ABOVE_CENTS = 100_000;

export async function chargePayment(charge: {
  customerEmail: string;
  amountCents: number;
}): Promise<{ status: "charged" | "declined" }> {
  return { status: charge.amountCents > EXAMPLE_DECLINE_ABOVE_CENTS ? "declined" : "charged" };
}
