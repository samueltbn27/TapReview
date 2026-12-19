import { apiError, apiOk } from "@/lib/api";
import { assertSuperAdmin, requireSession } from "@/lib/api-auth";
import { getAdminOverview } from "@/services/admin.service";

export async function GET() {
  try {
    const session = await requireSession();
    assertSuperAdmin(session);

    return apiOk(getAdminOverview());
  } catch (error) {
    return apiError(error);
  }
}
