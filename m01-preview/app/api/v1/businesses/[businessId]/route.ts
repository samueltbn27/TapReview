import type { NextRequest } from "next/server";
import { authorizeBusiness, mutationOriginAllowed, readJson, responseData, responseError, responseForRpc } from "@/lib/auth/rest";
import { profileInput } from "@/lib/auth/module-input";

type Context = { params: Promise<{ businessId: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  const { businessId } = await params;
  const access = await authorizeBusiness(businessId);
  if (access.response) return access.response;
  const { data, error } = await access.identity.supabase.from("businesses")
    .select("id,name,category,logo_url,google_review_url,status").eq("id", businessId).single();
  if (error) return responseForRpc(error);
  return responseData({ id: data.id, name: data.name, status: data.status, category: data.category,
    logoUrl: data.logo_url, googleReviewUrl: data.google_review_url });
}

export async function PATCH(request: NextRequest, { params }: Context) {
  if (!mutationOriginAllowed(request)) return responseError(403, "FORBIDDEN", "Akses tidak diizinkan.");
  const { businessId } = await params;
  const access = await authorizeBusiness(businessId);
  if (access.response) return access.response;
  const json = await readJson(request);
  if (json.response) return json.response;
  const input = profileInput.safeParse(json.data);
  if (!input.success) return responseError(422, "VALIDATION_ERROR", "Periksa profil bisnis.");
  const { name, category, logoUrl, googleReviewUrl } = input.data;
  const { error } = await access.identity.supabase.rpc("update_business_profile", {
    p_business_id: businessId, p_name: name, p_category: category,
    p_logo_url: logoUrl, p_google_review_url: googleReviewUrl,
  });
  return error ? responseForRpc(error) : responseData({ id: businessId });
}
