export const planIds = ["free", "pro", "business"] as const;

export type PlanId = (typeof planIds)[number];

export const planDescriptions: Readonly<Record<PlanId, string>> = {
  free: "Untuk mencoba feedback digital di usaha kecil.",
  pro: "Untuk kafe, restoran, dan UMKM yang ingin memahami pelanggannya.",
  business: "Untuk bisnis berkembang dengan lebih banyak titik feedback.",
};

export const planFeatures = [
  { id: "feedback", label: "Feedback, rating, kritik dan saran" },
  { id: "basicDashboard", label: "Dashboard dasar" },
  { id: "detailedAnalytics", label: "Analitik aspek dan menu mendalam" },
  { id: "advancedFeedbackManagement", label: "Pengelolaan feedback lanjutan" },
  { id: "advancedAnalytics", label: "Analitik lanjutan" },
] as const;

type PlanFeature = (typeof planFeatures)[number]["id"];
type Entitlements = Readonly<Record<PlanFeature, boolean>>;

type PlanDetails = Readonly<{
  name: string;
  monthlyPrice: number;
  accessPointLimit: number;
  entitlements: Entitlements;
  multiBranch: "unavailable" | "planned";
}>;

export type Plan = PlanDetails & Readonly<{ id: PlanId }>;
