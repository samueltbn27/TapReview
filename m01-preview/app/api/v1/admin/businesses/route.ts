import { authorizeAdmin, responseData, responseForRpc } from "@/lib/auth/rest";
import { adminBusinesses } from "@/lib/admin/data";

export async function GET() {
  const admin = await authorizeAdmin();
  if (admin.response) return admin.response;
  const { data, error } = await adminBusinesses(admin.identity.supabase);
  return error ? responseForRpc(error) : responseData(data);
}
