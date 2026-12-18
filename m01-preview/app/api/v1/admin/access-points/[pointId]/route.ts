import type { NextRequest } from "next/server";
import { z } from "zod";
import { authorizeAdmin, mutationOriginAllowed, readJson, responseData, responseError, responseForRpc } from "@/lib/auth/rest";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ pointId: string }> }) {
  if (!mutationOriginAllowed(request)) return responseError(403, "FORBIDDEN", "Akses tidak diizinkan.");
  const admin = await authorizeAdmin();
  if (admin.response) return admin.response;
  const { pointId } = await params;
  const json = await readJson(request);
  if (json.response) return json.response;
  const input = z.strictObject({ active: z.literal(false) }).safeParse(json.data);
  if (!z.uuid().safeParse(pointId).success || !input.success) return responseError(422, "VALIDATION_ERROR", "Periksa titik akses.");
  const { error } = await admin.identity.supabase.rpc("admin_disable_access_point", { p_access_point_id: pointId });
  return error ? responseForRpc(error) : responseData({ id: pointId, active: false });
}
