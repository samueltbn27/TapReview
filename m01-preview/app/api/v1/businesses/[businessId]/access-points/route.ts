import type { NextRequest } from "next/server";
import { pointInput } from "@/lib/auth/forms";
import { pointUrl, readEntitlement } from "@/lib/auth/merchant";
import { authorizeBusiness, mutationOriginAllowed, readJson, responseData, responseError, responseForRpc } from "@/lib/auth/rest";

type Context = { params: Promise<{ businessId: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  const { businessId } = await params;
  const access = await authorizeBusiness(businessId);
  if (access.response) return access.response;

  const { supabase } = access.identity;
  try {
    await readEntitlement(supabase, businessId);
  } catch {
    return responseError(500, "INTERNAL_ERROR", "Paket bisnis belum dapat dimuat.");
  }

  const { data, error } = await supabase.from("access_points").select("id,label,public_token,visit_type,active")
    .eq("business_id", businessId).order("created_at").order("id");
  if (error) return responseForRpc(error);
  return responseData(data.map((point) => ({
    id: point.id,
    token: point.public_token,
    label: point.label,
    visitType: point.visit_type,
    active: point.active,
    publicUrl: pointUrl(point.public_token),
  })));
}

export async function POST(request: NextRequest, { params }: Context) {
  if (!mutationOriginAllowed(request)) return responseError(403, "FORBIDDEN", "Akses tidak diizinkan.");
  const { businessId } = await params;
  const access = await authorizeBusiness(businessId);
  if (access.response) return access.response;

  const json = await readJson(request);
  if (json.response) return json.response;
  const input = pointInput.safeParse(json.data);
  if (!input.success) return responseError(422, "VALIDATION_ERROR", "Periksa label dan tipe kunjungan.");

  const { data, error } = await access.identity.supabase.rpc("create_access_point", {
    p_business_id: businessId,
    p_label: input.data.label,
    p_visit_type: input.data.visitType,
  });
  return error ? responseForRpc(error) : responseData({ ...data, publicUrl: pointUrl(data.token) }, 201);
}
