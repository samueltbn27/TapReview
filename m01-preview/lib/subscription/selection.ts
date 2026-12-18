export function paidPlan(value: unknown) {
  return value === "pro" || value === "business" ? value : undefined;
}

export function merchantDestination(value: unknown) {
  const plan = paidPlan(value);
  return plan ? `/subscription/checkout?plan=${plan}` : "/dashboard";
}

export function authDestination(path: "/login" | "/register", value: unknown, notice?: string) {
  const params = new URLSearchParams();
  if (notice) params.set("pesan", notice);
  const plan = paidPlan(value);
  if (plan) params.set("plan", plan);
  return params.size ? `${path}?${params}` : path;
}
