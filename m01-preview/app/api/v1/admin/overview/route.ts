import { getIdentity } from "@/lib/auth/identity";
import { responseData, responseError, responseForRpc } from "@/lib/auth/rest";

export async function GET() {
  const identity = await getIdentity();
  if (!identity) return responseError(401, "AUTH_REQUIRED", "Silakan masuk terlebih dahulu.");
  if (identity.role !== "super_admin") return responseError(403, "FORBIDDEN", "Akses tidak diizinkan.");

  const { data, error } = await identity.supabase.rpc("admin_overview");
  return error ? responseForRpc(error) : responseData(data);
}
