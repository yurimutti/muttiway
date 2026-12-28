const MAX_ORDER_CENTS = 100_000;

export function isAboveLimit(totalCents: number): boolean {
  return totalCents > MAX_ORDER_CENTS;
}
