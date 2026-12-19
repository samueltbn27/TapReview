import "server-only";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/service";

export const simulationInput = z.strictObject({
  planId: z.enum(["pro", "business"]),
  outcome: z.enum(["pending", "success", "failed", "cancelled"]),
  reference: z.uuid(),
  method: z.enum(["qris_demo", "va_demo", "ewallet_demo"]),
});

export const simulationSettlement = simulationInput.pick({ reference: true })
  .extend({ outcome: z.enum(["success", "failed", "cancelled"]) });

export function simulationEnabled() {
  return process.env.TAPREVIEW_SUBSCRIPTION_PREVIEW === "1" && process.env.VERCEL_ENV !== "production";
}

export async function simulateSubscription(businessId: string, actorId: string, input: z.infer<typeof simulationInput>) {
  const client = createServiceClient();
  if (!client) return { data: null, error: { code: "INTERNAL_ERROR", details: "" } };
  const { planId, outcome, reference, method } = input;
  return client.rpc("simulate_subscription", {
    p_business_id: businessId, p_plan_id: planId, p_outcome: outcome,
    p_reference: reference, p_method: method, p_actor_id: actorId,
  });
}
