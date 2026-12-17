import { NextRequest } from "next/server";

import { apiError, apiOk } from "@/lib/api";
import { AppError } from "@/lib/errors";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { getPublicAccessPoint } from "@/services/access-point.service";

const TOKEN_PATTERN = /^[a-f0-9]{16,64}$/;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  try {
    if (
      !checkRateLimit(clientKey(request, "public-access-point"), 120, 60_000)
    ) {
      throw new AppError(
        "RATE_LIMITED",
        "Terlalu banyak permintaan. Coba lagi beberapa saat.",
        429,
      );
    }

    const { token } = await params;

    if (!TOKEN_PATTERN.test(token)) {
      throw new AppError(
        "NOT_FOUND",
        "Tautan feedback tidak tersedia atau sudah tidak aktif.",
        404,
      );
    }

    const resolved = getPublicAccessPoint(token);

    if (!resolved) {
      throw new AppError(
        "NOT_FOUND",
        "Tautan feedback tidak tersedia atau sudah tidak aktif.",
        404,
      );
    }

    return apiOk(resolved);
  } catch (error) {
    return apiError(error);
  }
}
