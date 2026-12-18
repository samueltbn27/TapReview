import { adminSubscriptions } from "@/lib/admin/data";
import { authorizeAdmin, responseData, responseForRpc } from "@/lib/auth/rest";

export async function GET() {
  const admin = await authorizeAdmin();
  if (admin.response) return admin.response;
  const { data, error } = await adminSubscriptions(admin.identity.supabase);
  return error ? responseForRpc(error) : responseData(data);
}
