import { NextRequest } from "next/server";

import { apiError, apiOk, readJson, readString } from "@/lib/api";
import { AppError } from "@/lib/errors";
import { getDemoState } from "@/lib/mock/store";
import {
  clearDemoSession,
  DEMO_ROLES,
  setDemoSession,
} from "@/lib/session";

export async function POST(request: NextRequest) {
  try {
    const body = await readJson(request);
    const role = readString(body, "role");

    if (!role || !DEMO_ROLES.some((item) => item.value === role)) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Peran demo tidak valid.",
        422,
        { role: "Pilih peran demo yang tersedia." },
      );
    }

    if (role.startsWith("owner:")) {
      const businessId = role.slice("owner:".length);
      const exists = getDemoState().businesses.some(
        (business) => business.id === businessId,
      );

      if (!exists) {
        throw new AppError("NOT_FOUND", "Bisnis demo tidak ditemukan.", 404);
      }
    }

    await setDemoSession(role);

    return apiOk({
      role,
      redirectTo: role === "admin" ? "/admin" : "/dashboard/access-points",
    });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE() {
  await clearDemoSession();
  return apiOk({ signedOut: true });
}
