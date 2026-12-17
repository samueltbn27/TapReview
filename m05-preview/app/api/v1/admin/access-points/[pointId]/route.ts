import { NextRequest } from "next/server";

import { apiError, apiOk, readBoolean, readJson } from "@/lib/api";
import { assertSuperAdmin, requireSession } from "@/lib/api-auth";
import { AppError } from "@/lib/errors";
import { toggleAccessPointAsAdmin } from "@/services/access-point.service";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ pointId: string }> },
) {
  try {
    const session = await requireSession();
    assertSuperAdmin(session);
    const { pointId } = await params;
    const body = await readJson(request);
    const active = readBoolean(body, "active");

    if (active === undefined) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Field active wajib berupa boolean.",
        422,
        { active: "Field active wajib berupa boolean." },
      );
    }

    const point = toggleAccessPointAsAdmin(pointId, active, {
      id: session.actorId,
      role: "super_admin",
    });

    return apiOk(point);
  } catch (error) {
    return apiError(error);
  }
}
