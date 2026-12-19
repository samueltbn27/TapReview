import type { NextRequest } from "next/server";
import { z } from "zod";
import { authorizeAdmin, mutationOriginAllowed, readJson, responseData, responseError, responseForRpc } from "@/lib/auth/rest";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ businessId: string }> }) {
  if (!mutationOriginAllowed(request)) return responseError(403, "FORBIDDEN", "Akses tidak diizinkan.");
  const admin = await authorizeAdmin();
  if (admin.response) return admin.response;
  const { businessId } = await params;
  const json = await readJson(request);
  if (json.response) return json.response;
  const input = z.strictObject({ status: z.enum(["active", "suspended"]) }).safeParse(json.data);
  if (!z.uuid().safeParse(businessId).success || !input.success) return responseError(422, "VALIDATION_ERROR", "Periksa status bisnis.");
  const { data, error } = await admin.identity.supabase.rpc("admin_set_business_status", {
    p_business_id: businessId, p_status: input.data.status,
  });
  return error ? responseForRpc(error) : responseData(data);
}
