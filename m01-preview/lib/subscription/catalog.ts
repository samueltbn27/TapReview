import "server-only";
import { cache } from "react";
import { z } from "zod";
import { planIds, type Plan } from "@/config/plans";
import { createServiceClient } from "@/lib/supabase/service";

const catalog = z.array(z.object({
  id: z.enum(planIds),
  name: z.string(),
  monthlyPrice: z.number().int().nonnegative(),
  accessPointLimit: z.number().int().positive(),
  entitlements: z.object({
    feedback: z.boolean(), basicDashboard: z.boolean(), detailedAnalytics: z.boolean(),
    advancedFeedbackManagement: z.boolean(), advancedAnalytics: z.boolean(),
  }),
}));

export const readPlanCatalog = cache(async (): Promise<Plan[] | null> => {
  const client = createServiceClient();
  if (!client) return null;
  const { data, error } = await client.rpc("public_plan_catalog");
  if (error) return null;
  const parsed = catalog.safeParse(data);
  return parsed.success ? parsed.data.map((plan) => ({
    ...plan, multiBranch: plan.id === "business" ? "planned" : "unavailable",
  })) : null;
});
