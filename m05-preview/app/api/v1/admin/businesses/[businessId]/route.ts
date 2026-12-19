import { NextRequest } from "next/server";

import { apiError, apiOk, readJson, readString } from "@/lib/api";
import { assertSuperAdmin, requireSession } from "@/lib/api-auth";
import { updateBusinessStatus } from "@/services/admin.service";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ businessId: string }> },
) {
  try {
    const session = await requireSession();
    assertSuperAdmin(session);
    const { businessId } = await params;
    const body = await readJson(request);

    const row = updateBusinessStatus(businessId, readString(body, "status"), {
      id: session.actorId,
      role: "super_admin",
    });

    return apiOk(row);
  } catch (error) {
    return apiError(error);
  }
}
