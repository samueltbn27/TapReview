import { authorizeBusiness, responseData, responseForRpc } from "@/lib/auth/rest";

export async function GET(_request: Request, { params }: { params: Promise<{ businessId: string }> }) {
  const { businessId } = await params;
  const access = await authorizeBusiness(businessId);
  if (access.response) return access.response;
  const { data, error } = await access.identity.supabase.from("subscription_transactions")
    .select("id,reference,plan_id,status,amount,method,created_at").eq("business_id", businessId)
    .order("created_at", { ascending: false }).limit(50);
  return error ? responseForRpc(error) : responseData(data.map((row) => ({
    id: row.id, reference: row.reference, planId: row.plan_id, status: row.status,
    amount: row.amount, method: row.method, createdAt: row.created_at, isSimulation: true,
  })));
}
