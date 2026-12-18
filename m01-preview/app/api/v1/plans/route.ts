import { apiFailure, apiResponse } from "@/lib/supabase/rest";
import { readPlanCatalog } from "@/lib/subscription/catalog";

export async function GET() {
  const plans = await readPlanCatalog();
  if (!plans) return apiFailure(500, "INTERNAL_ERROR", "Katalog paket belum dapat dimuat.");
  return apiResponse({ data: plans.map(({ id, name, monthlyPrice, accessPointLimit, entitlements }) => ({
    id, name, monthlyPrice, accessPointLimit, entitlements,
  })) });
}
