import type { NextRequest } from "next/server";
import { authorizeBusiness, responseData, responseForRpc } from "@/lib/auth/rest";
import { periodStart } from "@/lib/auth/module-input";

export async function GET(request: NextRequest, { params }: { params: Promise<{ businessId: string }> }) {
  const { businessId } = await params;
  const access = await authorizeBusiness(businessId);
  if (access.response) return access.response;
  const { data, error } = await access.identity.supabase.rpc("business_analytics", {
    p_business_id: businessId, p_from: periodStart(request.nextUrl.searchParams.get("periode")),
  });
  return error ? responseForRpc(error) : responseData(data);
}
