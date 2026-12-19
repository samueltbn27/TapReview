import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getAvailablePlan, type PlanId } from "@/config/plans";
import { getPaidPlan, type StoredPaymentMethod, type VirtualAccountBank } from "@/config/subscription";
import { createSubscriptionStatusService, SubscriptionAccessError } from "@/lib/subscription-service";

type PaymentStatus = "pending" | "succeeded" | "failed" | "cancelled";

export type PreviewPayment = {
  reference: string;
  planId: PlanId;
  amount: number;
  method: StoredPaymentMethod;
  bank?: VirtualAccountBank;
  status: PaymentStatus;
};

type PreviewSession = {
  businessId?: string;
  email: string;
  businessName: string;
  freeActive: boolean;
  expiresAt: number;
  payment?: PreviewPayment;
};

// All subscription routes in the local server share this isolated store.
const server = globalThis as typeof globalThis & { tapreviewSubscriptionPreview?: Map<string, PreviewSession> };
const sessions = (server.tapreviewSubscriptionPreview ??= new Map());
const cookieName = "tapreview-subscription-preview";
const lifetimeSeconds = 60 * 60;

export function requireSubscriptionPreview() {
  if (process.env.NODE_ENV !== "development" && process.env.TAPREVIEW_SUBSCRIPTION_PREVIEW !== "1") {
    notFound();
  }
}

export async function getPreviewSession(): Promise<PreviewSession | undefined> {
  requireSubscriptionPreview();
  const key = (await cookies()).get(cookieName)?.value;
  if (!key) return undefined;
  const session = sessions.get(key);
  return session && session.expiresAt > Date.now() ? session : undefined;
}

export async function getPreviewPayment(reference: unknown) {
  const payment = (await getPreviewSession())?.payment;
  const plan = getPaidPlan(payment?.planId);
  return payment && plan && payment.reference === reference ? { payment, plan } : undefined;
}

export function getPreviewSubscriptionService(session: PreviewSession) {
  requireSubscriptionPreview();
  const businessId = (session.businessId ??= randomUUID());

  return createSubscriptionStatusService({
    async readVerifiedSession() {
      return { role: "business_owner", businessId };
    },
    async readBusinessSubscription(id) {
      if (id !== businessId) return null;
      const plan = session.freeActive ? getAvailablePlan("free") : undefined;
      return {
        subscription: plan ? { plan, status: "active", expiresAt: null } : null,
        activeAccessPoints: null,
      };
    },
    async ensureFreeSubscription(id) {
      if (id !== businessId) throw new SubscriptionAccessError(404);
      session.freeActive = true;
    },
  });
}

export async function createPreviewSession(initialState: Omit<PreviewSession, "businessId" | "expiresAt">) {
  requireSubscriptionPreview();
  const jar = await cookies();
  const previousKey = jar.get(cookieName)?.value;
  if (previousKey) sessions.delete(previousKey);

  const now = Date.now();
  for (const [key, session] of sessions) {
    if (session.expiresAt <= now) sessions.delete(key);
  }

  const key = randomUUID();
  const session = { ...initialState, businessId: randomUUID(), expiresAt: now + lifetimeSeconds * 1000 };
  sessions.set(key, session);
  jar.set(cookieName, key, { httpOnly: true, sameSite: "strict", path: "/subscription", maxAge: lifetimeSeconds });
  return session;
}
