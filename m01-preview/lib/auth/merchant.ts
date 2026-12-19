import "server-only";
import { z } from "zod";
import { createUserClient } from "@/lib/supabase/server-user";
import { tapreviewOrigin } from "@/lib/supabase/user-config";
import { businessName } from "./forms";

type UserClient = NonNullable<Awaited<ReturnType<typeof createUserClient>>>;

export function onboardingSuggestion(metadata: Record<string, unknown> | undefined) {
  const proposed = businessName.safeParse(metadata?.proposed_business_name);
  return proposed.success ? proposed.data : undefined;
}

export function onboardMerchant(supabase: UserClient, name: string) {
  return supabase.rpc("onboard_merchant", {
    p_display_name: name,
    p_business_name: name,
  });
}

const entitlementSchema = z.object({
  planId: z.enum(["free", "pro", "business"]).nullable(),
  limit: z.number().int().nonnegative(),
  activePoints: z.number().int().nonnegative(),
  expiresAt: z.iso.datetime({ offset: true }).nullable(),
});

export async function readEntitlement(supabase: UserClient, businessId: string) {
  const { data, error } = await supabase.rpc("get_entitlements", { p_business_id: businessId });
  const entitlement = entitlementSchema.safeParse(data);
  if (error || !entitlement.success) throw new Error("Paket bisnis belum dapat dimuat.");
  return entitlement.data;
}

export function pointUrl(token: string) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return `${tapreviewOrigin() ?? ""}${basePath}/f/${encodeURIComponent(token)}`;
}

const planNames = { free: "Free", pro: "Pro", business: "Business" };

export function planName(planId: unknown) {
  if (planId === "free" || planId === "pro" || planId === "business") return planNames[planId];
  return "Belum aktif";
}
