import type { NextRequest } from "next/server";
import { z } from "zod";
import { authorizeBusiness, mutationOriginAllowed, readJson, responseData, responseError, responseForRpc } from "@/lib/auth/rest";

type Context = { params: Promise<{ businessId: string; pointId: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  if (!mutationOriginAllowed(request)) return responseError(403, "FORBIDDEN", "Akses tidak diizinkan.");
  const { businessId, pointId } = await params;
  const access = await authorizeBusiness(businessId);
  if (access.response) return access.response;

  const input = z.strictObject({ active: z.boolean() }).safeParse(await readJson(request));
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
