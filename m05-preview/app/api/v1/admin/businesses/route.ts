import { apiError, apiOk } from "@/lib/api";
import { assertSuperAdmin, requireSession } from "@/lib/api-auth";
import { listBusinessRows } from "@/services/admin.service";

export async function GET() {
  try {
    const session = await requireSession();
    assertSuperAdmin(session);

    return apiOk(listBusinessRows());
  } catch (error) {
    return apiError(error);
  }
}
