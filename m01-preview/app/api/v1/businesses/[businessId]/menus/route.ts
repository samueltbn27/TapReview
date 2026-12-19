import type { NextRequest } from "next/server";
import { menuInput } from "@/lib/auth/forms";
import { authorizeBusiness, mutationOriginAllowed, readJson, responseData, responseError, responseForRpc } from "@/lib/auth/rest";

type Context = { params: Promise<{ businessId: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  const { businessId } = await params;
  const access = await authorizeBusiness(businessId);
  if (access.response) return access.response;

  const { data, error } = await access.identity.supabase.from("menus").select("id,name,category,active")
    .eq("business_id", businessId).order("name").order("id");
  return error ? responseForRpc(error) : responseData(data);
}

export async function POST(request: NextRequest, { params }: Context) {
  if (!mutationOriginAllowed(request)) return responseError(403, "FORBIDDEN", "Akses tidak diizinkan.");
  const { businessId } = await params;
  const access = await authorizeBusiness(businessId);
  if (access.response) return access.response;

  const json = await readJson(request);
  if (json.response) return json.response;
  const input = menuInput.extend({ category: menuInput.shape.category.nullish() }).safeParse(json.data);
  if (!input.success) return responseError(422, "VALIDATION_ERROR", "Periksa nama dan kategori menu.");

  const { data, error } = await access.identity.supabase.rpc("create_menu", {
    p_business_id: businessId,
    p_name: input.data.name,
    p_category: input.data.category || null,
  });
  return error ? responseForRpc(error) : responseData(data, 201);
}
