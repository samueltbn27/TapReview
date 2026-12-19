const planIds = ["free", "pro", "business"] as const;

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
  active: boolean;
}>;

export type Plan = PlanDetails & Readonly<{ id: PlanId }>;

const freeEntitlements = {
  feedback: true,
  basicDashboard: true,
  detailedAnalytics: false,
  advancedFeedbackManagement: false,
  advancedAnalytics: false,
} as const satisfies Entitlements;

const proEntitlements = {
  ...freeEntitlements,
  detailedAnalytics: true,
  advancedFeedbackManagement: true,
} as const satisfies Entitlements;

export const plans = {
  free: {
    name: "Free",
    monthlyPrice: 0,
    accessPointLimit: 1,
    entitlements: freeEntitlements,
    multiBranch: "unavailable",
    active: true,
  },
  pro: {
    name: "Pro",
    monthlyPrice: 29000,
    accessPointLimit: 10,
    entitlements: proEntitlements,
    multiBranch: "unavailable",
    active: true,
  },
  business: {
    name: "Business",
    monthlyPrice: 79000,
    accessPointLimit: 30,
    entitlements: { ...proEntitlements, advancedAnalytics: true },
    multiBranch: "planned",
    active: true,
  },
} as const satisfies Readonly<Record<PlanId, PlanDetails>>;

export const planCatalog: readonly Plan[] = planIds
  .map((id) => ({ id, ...plans[id] }))
  .filter((plan) => plan.active);

export function getAvailablePlan(id: unknown): Plan | undefined {
  return planCatalog.find((plan) => plan.id === id);
}
