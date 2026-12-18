import type { NextRequest } from "next/server";
import { z } from "zod";
import { authorizeBusiness, mutationOriginAllowed, readJson, responseData, responseError, responseForRpc } from "@/lib/auth/rest";
import { menuInput } from "@/lib/auth/forms";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ businessId: string; menuId: string }> }) {
  if (!mutationOriginAllowed(request)) return responseError(403, "FORBIDDEN", "Akses tidak diizinkan.");
  const { businessId, menuId } = await params;
  const access = await authorizeBusiness(businessId);
  if (access.response) return access.response;
  const json = await readJson(request);
  if (json.response) return json.response;
  const input = menuInput.extend({ active: z.boolean() }).safeParse(json.data);
  if (!z.uuid().safeParse(menuId).success || !input.success)
    return responseError(422, "VALIDATION_ERROR", "Periksa menu.");
  const { error } = await access.identity.supabase.rpc("update_menu", {
    p_business_id: businessId, p_menu_id: menuId, p_name: input.data.name,
    p_category: input.data.category || null, p_active: input.data.active,
  });
  return error ? responseForRpc(error) : responseData({ id: menuId });
}
