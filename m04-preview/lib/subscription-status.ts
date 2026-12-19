import type { Plan } from "@/config/plans";

export type SubscriptionStatus = "inactive" | "active" | "expired" | "cancelled";
type SubscriptionPlan = Readonly<Pick<Plan, "id" | "name" | "accessPointLimit">>;

export type BusinessSubscriptionData = Readonly<{
  subscription: Readonly<{
    status: SubscriptionStatus;
    plan: SubscriptionPlan;
    expiresAt: string | null;
  }> | null;
  activeAccessPoints: number | null;
}>;

export function resolveSubscriptionStatus(data: BusinessSubscriptionData, now = Date.now()) {
  const { subscription, activeAccessPoints } = data;
  let status = subscription?.status ?? "inactive";

  if (subscription && status === "active" && subscription.expiresAt !== null) {
    const expiresAt = Date.parse(subscription.expiresAt);
    if (!Number.isFinite(expiresAt)) throw new Error("Invalid subscription expiry");
    if (expiresAt <= now) status = "expired";
  }

  const plan = status === "active" ? subscription?.plan : undefined;
  const accessPointLimit = plan?.accessPointLimit ?? 0;
  if (!Number.isSafeInteger(accessPointLimit) || accessPointLimit < 0) throw new Error("Invalid access point limit");
  if (activeAccessPoints !== null && (!Number.isSafeInteger(activeAccessPoints) || activeAccessPoints < 0)) {
    throw new Error("Invalid active access point count");
  }

  return {
    status,
    planId: plan?.id ?? null,
    planName: plan?.name ?? null,
    accessPointLimit,
    activeAccessPoints,
    remainingAccessPoints: activeAccessPoints === null ? null : Math.max(0, accessPointLimit - activeAccessPoints),
    expiresAt: subscription?.expiresAt ?? null,
  };
}
