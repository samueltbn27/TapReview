import { adminPoints } from "@/lib/admin/data";
import { authorizeAdmin, responseData, responseForRpc } from "@/lib/auth/rest";

export async function GET() {
  const admin = await authorizeAdmin();
  if (admin.response) return admin.response;
  const { data, error } = await adminPoints(admin.identity.supabase);
  return error ? responseForRpc(error) : responseData(data.map((point) => ({
    id: point.id, businessId: point.business_id, label: point.label, visitType: point.visit_type,
    active: point.active, createdAt: point.created_at,
  })));
}
