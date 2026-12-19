import { NextRequest } from "next/server";

import { apiError, apiOk, readJson, readString } from "@/lib/api";
import { assertBusinessAccess, requireSession } from "@/lib/api-auth";
import { APP_URL, IS_APP_URL_CONFIGURED } from "@/lib/config";
import type { ServiceActor } from "@/services/access-point.service";
import {
  createAccessPoint,
  listAccessPoints,
} from "@/services/access-point.service";

function toActor(session: Awaited<ReturnType<typeof requireSession>>): ServiceActor {
  return session.kind === "admin"
    ? { id: session.actorId, role: "super_admin" }
    : { id: session.actorId, role: "business_owner" };
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ businessId: string }> },
) {
  try {
    const session = await requireSession();
    const { businessId } = await params;
    assertBusinessAccess(session, businessId);
    const result = listAccessPoints(businessId);

    return apiOk(result.points, {
      meta: {
        usage: result.usage,
        appUrl: APP_URL,
        appUrlConfigured: IS_APP_URL_CONFIGURED,
      },
    });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ businessId: string }> },
) {
  try {
    const session = await requireSession();
    const { businessId } = await params;
    assertBusinessAccess(session, businessId);
    const body = await readJson(request);

    const point = createAccessPoint(
      businessId,
      {
        label: readString(body, "label"),
        visitType: readString(body, "visitType"),
      },
      toActor(session),
    );

    const usage = listAccessPoints(businessId).usage;

    return apiOk({ point, usage }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
