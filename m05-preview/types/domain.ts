export type VisitType = "dine_in" | "takeaway";

export type BusinessStatus = "active" | "suspended";

export type PlanId = "free" | "pro" | "business";

export type SubscriptionStatus =
  | "inactive"
  | "active"
  | "expired"
  | "cancelled";

export type PaymentStatus = "pending" | "success" | "failed" | "cancelled";

export type PaymentMethod = "qris_demo" | "va_demo" | "ewallet_demo";

export type FeedbackStatus = "new" | "reviewed" | "resolved";

export interface Plan {
  id: PlanId;
  name: string;
  monthlyPrice: number;
  accessPointLimit: number;
  features: string[];
}

export interface Business {
  id: string;
  ownerName: string;
  name: string;
  slug: string;
  category: string;
  status: BusinessStatus;
  createdAt: string;
}

export interface Subscription {
  id: string;
  businessId: string;
  planId: PlanId;
  status: SubscriptionStatus;
  activatedAt: string;
  expiresAt: string | null;
  autoRenew: boolean;
}

export interface AccessPoint {
  id: string;
  businessId: string;
  publicToken: string;
  label: string;
  visitType: VisitType;
  active: boolean;
  createdAt: string;
}

export interface AccessPointView extends AccessPoint {
  publicUrl: string;
}

export interface SubscriptionTransaction {
  id: string;
  businessId: string;
  planId: PlanId;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  isSimulation: boolean;
  reference: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorRole: "business_owner" | "super_admin";
  businessId: string | null;
  action: string;
  targetId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface FeedbackStat {
  businessId: string;
  count: number;
  averageRating: number;
  lastAt: string;
}

export interface PlanUsage {
  planId: PlanId;
  planName: string;
  limit: number;
  active: number;
  remaining: number;
}

export interface BusinessRow {
  id: string;
  name: string;
  ownerName: string;
  category: string;
  status: BusinessStatus;
  planId: PlanId;
  planName: string;
  accessPointLimit: number;
  activePoints: number;
  feedbackCount: number;
  averageRating: number | null;
  createdAt: string;
}

export interface AdminAccessPointRow extends AccessPointView {
  businessName: string;
}

export interface SubscriptionRow {
  id: string;
  businessName: string;
  planName: string;
  status: SubscriptionStatus;
  activatedAt: string;
  expiresAt: string | null;
  demo: boolean;
}

export interface ResolvedAccessPoint {
  businessName: string;
  businessSlug: string;
  category: string;
  label: string;
  visitType: VisitType;
  aspects: Array<{ code: string; label: string }>;
}
