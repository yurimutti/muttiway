export function readOrder(form: FormData) {
  const customerEmail = form.get("customerEmail");
  const total = Number(form.get("total"));
  if (typeof customerEmail !== "string" || !Number.isFinite(total)) return null;
  return { customerEmail, totalCents: Math.round(total * 100) };
}
