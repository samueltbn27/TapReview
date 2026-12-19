import type { NextRequest } from "next/server";
import { z } from "zod";
import { authorizeBusiness, mutationOriginAllowed, readJson, responseData, responseError, responseForRpc } from "@/lib/auth/rest";

export async function GET(_request: Request, { params }: { params: Promise<{ businessId: string }> }) {
  const { businessId } = await params;
  const access = await authorizeBusiness(businessId);
  if (access.response) return access.response;
  const { data, error } = await access.identity.supabase.rpc("get_entitlements", { p_business_id: businessId });
  return error ? responseForRpc(error) : responseData(data);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ businessId: string }> }) {
  if (!mutationOriginAllowed(request)) return responseError(403, "FORBIDDEN", "Asal permintaan tidak diizinkan.");
  const { businessId } = await params;
  const access = await authorizeBusiness(businessId);
  if (access.response) return access.response;
  const json = await readJson(request);
  if (json.response) return json.response;
  const input = z.strictObject({ planId: z.literal("free") }).safeParse(json.data);
  if (!input.success) return responseError(422, "VALIDATION_ERROR", "Pilih paket Free untuk perubahan tanpa pembayaran.");
  const { data, error } = await access.identity.supabase.rpc("switch_to_free", { p_business_id: businessId });
  return error ? responseForRpc(error) : responseData(data);
}
