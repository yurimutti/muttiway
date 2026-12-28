// Why: a suite waiting for background work must not sleep a fixed time and hope.
export async function poll<T>(
  fn: () => Promise<T | null | undefined>,
  timeoutMs: number,
  intervalMs = 250,
): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    // oxlint-disable-next-line eslint/no-await-in-loop -- polling is sequential by definition: check, wait, check again
    const value = await fn();
    if (value !== null && value !== undefined) return value;
    if (Date.now() > deadline) throw new Error("poll timed out");
    // oxlint-disable-next-line eslint/no-await-in-loop -- the wait before the next check
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
}
