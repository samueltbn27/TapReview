import { apiFailure, apiResponse } from "@/lib/supabase/rest";
import { createServiceClient } from "@/lib/supabase/service";

export async function GET() {
  const client = createServiceClient();
  if (!client) return apiFailure(500, "INTERNAL_ERROR", "Katalog paket belum dapat dimuat.");
  const { data, error } = await client.rpc("public_plan_catalog");
  if (error) return apiFailure(500, "INTERNAL_ERROR", "Katalog paket belum dapat dimuat.");
  return apiResponse({ data });
}
