import type { NextRequest } from "next/server";
import { pointInput } from "@/lib/auth/forms";
import { z } from "zod";
import { authorizeBusiness, mutationOriginAllowed, readJson, responseData, responseError, responseForRpc } from "@/lib/auth/rest";

type Context = { params: Promise<{ businessId: string; pointId: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  if (!mutationOriginAllowed(request)) return responseError(403, "FORBIDDEN", "Akses tidak diizinkan.");
  const { businessId, pointId } = await params;
  const access = await authorizeBusiness(businessId);
  if (access.response) return access.response;

  const json = await readJson(request);
  if (json.response) return json.response;
  const raw = json.data;
  const input = z.strictObject({ active: z.boolean() }).safeParse(raw);
  const details = pointInput.extend({ active: z.boolean() }).strict().safeParse(raw);
  if (z.uuid().safeParse(pointId).success && details.success) {
    const result = await access.identity.supabase.rpc("update_access_point", {
      p_business_id: businessId, p_access_point_id: pointId, p_label: details.data.label,
      p_visit_type: details.data.visitType, p_active: details.data.active,
    });
    return result.error ? responseForRpc(result.error) : responseData({ id: pointId });
  }
  if (!z.uuid().safeParse(pointId).success || !input.success) {
    return responseError(422, "VALIDATION_ERROR", "ID titik atau status tidak valid.");
  }

  const { data, error } = await access.identity.supabase.rpc("set_access_point_active", {
    p_business_id: businessId,
    p_access_point_id: pointId,
    p_active: input.data.active,
  });
  return error ? responseForRpc(error) : responseData(data);
}
