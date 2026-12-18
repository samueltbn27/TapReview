import { z } from "zod";
import { getIdentity } from "@/lib/auth/identity";
import { apiFailure, apiResponse, mutationOriginAllowed } from "@/lib/supabase/rest";
import { createServiceClient } from "@/lib/supabase/service";

const simulation = z.strictObject({
  planId: z.enum(["pro", "business"]),
  outcome: z.enum(["pending", "success", "failed", "cancelled"]),
  reference: z.uuid(),
  method: z.enum(["qris_demo", "va_demo", "ewallet_demo"]),
});

export async function POST(request: Request, { params }: { params: Promise<{ businessId: string }> }) {
  if (process.env.TAPREVIEW_SUBSCRIPTION_PREVIEW !== "1" || process.env.VERCEL_ENV === "production") {
    return apiFailure(404, "NOT_FOUND", "Simulasi langganan tidak tersedia.");
  }
  if (!mutationOriginAllowed(request)) return apiFailure(403, "FORBIDDEN", "Asal permintaan tidak diizinkan.");
  const identity = await getIdentity();
  if (!identity) return apiFailure(401, "UNAUTHORIZED", "Silakan masuk terlebih dahulu.");
  if (identity.role !== "business_owner") return apiFailure(403, "FORBIDDEN", "Akses bisnis ditolak.");
  const { businessId } = await params;
  const body = simulation.safeParse(await request.json().catch(() => null));
  if (!body.success || !z.uuid().safeParse(businessId).success) {
    return apiFailure(422, "VALIDATION_ERROR", "Periksa isian simulasi.");
  }
  const { planId, outcome, reference, method } = body.data;
  const client = createServiceClient();
  if (!client) return apiFailure(500, "INTERNAL_ERROR", "Simulasi belum dapat diproses.");
  const { data, error } = await client.rpc("simulate_subscription", {
    p_business_id: businessId, p_plan_id: planId, p_outcome: outcome,
    p_reference: reference, p_method: method, p_actor_id: identity.user.id,
  });
  if (!error) return apiResponse({ data });
  if (error.code === "PT403") return apiFailure(403, "FORBIDDEN", "Akses bisnis ditolak.");
  if (error.code === "PT409") return apiFailure(409, "CONFLICT", "Transaksi bertentangan dengan status atau batas paket.");
  if (error.code === "PT422") return apiFailure(422, "VALIDATION_ERROR", "Periksa isian simulasi.");
  return apiFailure(500, "INTERNAL_ERROR", "Simulasi belum dapat diproses.");
}
