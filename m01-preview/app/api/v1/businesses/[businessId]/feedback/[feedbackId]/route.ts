import type { NextRequest } from "next/server";
import { feedbackStatusInput } from "@/lib/auth/forms";
import { authorizeBusiness, mutationOriginAllowed, readJson, responseData, responseError, responseForRpc } from "@/lib/auth/rest";

type Context = { params: Promise<{ businessId: string; feedbackId: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  if (!mutationOriginAllowed(request)) return responseError(403, "FORBIDDEN", "Akses tidak diizinkan.");
  const { businessId, feedbackId } = await params;
  const access = await authorizeBusiness(businessId);
  if (access.response) return access.response;

  const json = await readJson(request);
  if (json.response) return json.response;
  const body = feedbackStatusInput.omit({ feedbackId: true }).strict().safeParse(json.data);
  const id = feedbackStatusInput.shape.feedbackId.safeParse(feedbackId);
  if (!body.success || !id.success) {
    return responseError(422, "VALIDATION_ERROR", "ID umpan balik atau status tidak valid.");
  }

  const { data, error } = await access.identity.supabase.rpc("set_feedback_status", {
    p_business_id: businessId,
    p_feedback_id: id.data,
    p_status: body.data.status,
  });
  return error ? responseForRpc(error) : responseData(data);
}
