import { authorizeBusiness, responseData, responseForRpc } from "@/lib/auth/rest";

export async function GET(_request: Request, { params }: { params: Promise<{ businessId: string }> }) {
  const { businessId } = await params;
  const access = await authorizeBusiness(businessId);
  if (access.response) return access.response;
  const { data, error } = await access.identity.supabase.rpc("get_entitlements", { p_business_id: businessId });
  return error ? responseForRpc(error) : responseData(data);
}
