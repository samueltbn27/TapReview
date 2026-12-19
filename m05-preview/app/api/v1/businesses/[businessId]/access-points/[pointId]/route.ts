import { NextRequest } from "next/server";

import { apiError, apiOk, readBoolean, readJson, readString } from "@/lib/api";
import { assertBusinessAccess, requireSession } from "@/lib/api-auth";
import type { ServiceActor } from "@/services/access-point.service";
import {
  listAccessPoints,
  updateAccessPoint,
} from "@/services/access-point.service";

function toActor(session: Awaited<ReturnType<typeof requireSession>>): ServiceActor {
  return session.kind === "admin"
    ? { id: session.actorId, role: "super_admin" }
    : { id: session.actorId, role: "business_owner" };
}

export async function PATCH(
  request: NextRequest,
  {
    params,
  }: { params: Promise<{ businessId: string; pointId: string }> },
) {
  try {
    const session = await requireSession();
    const { businessId, pointId } = await params;
    assertBusinessAccess(session, businessId);
    const body = await readJson(request);

    const point = updateAccessPoint(
      businessId,
      pointId,
      {
        label: readString(body, "label"),
        visitType: readString(body, "visitType"),
        active: readBoolean(body, "active"),
      },
      toActor(session),
    );

    const usage = listAccessPoints(businessId).usage;

    return apiOk({ point, usage });
  } catch (error) {
    return apiError(error);
  }
}
