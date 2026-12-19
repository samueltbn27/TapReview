import "server-only";

import { resolveSubscriptionStatus, type BusinessSubscriptionData } from "@/lib/subscription-status";

export type VerifiedSubscriptionSession =
  | Readonly<{ role: "business_owner"; businessId: string }>
  | Readonly<{ role: "super_admin" }>;

export type SubscriptionSource = Readonly<{
  readVerifiedSession: () => Promise<VerifiedSubscriptionSession | null>;
  // Null means the business is missing or inaccessible. An existing business can have no subscription.
  readBusinessSubscription: (businessId: string) => Promise<BusinessSubscriptionData | null>;
  // M03 implements this atomically, reusing an existing effective subscription on retries.
  ensureFreeSubscription: (businessId: string) => Promise<void>;
}>;

export class SubscriptionAccessError extends Error {
  constructor(public readonly status: 401 | 403 | 404) {
    super(status === 401 ? "Session required" : status === 403 ? "Access denied" : "Business not found");
  }
}

export function createSubscriptionStatusService(source: SubscriptionSource) {
  async function requireSession() {
    const session = await source.readVerifiedSession();
    if (!session) throw new SubscriptionAccessError(401);
    return session;
  }

  async function merchantBusinessId() {
    const session = await requireSession();
    if (session.role !== "business_owner") throw new SubscriptionAccessError(403);
    return session.businessId;
  }

  async function readStatus(businessId: string) {
    const data = await source.readBusinessSubscription(businessId);
    if (!data) throw new SubscriptionAccessError(404);
    return resolveSubscriptionStatus(data);
  }

  return {
    async readForMerchant() {
      return readStatus(await merchantBusinessId());
    },
    async readForAdmin(businessId: string) {
      const session = await requireSession();
      if (session.role !== "super_admin") throw new SubscriptionAccessError(403);
      return readStatus(businessId);
    },
    async onboardMerchant() {
      const businessId = await merchantBusinessId();
      await source.ensureFreeSubscription(businessId);
      return readStatus(businessId);
    },
  };
}
