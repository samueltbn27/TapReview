import { NextResponse } from "next/server";

import { AppError, isAppError } from "@/lib/errors";

const NO_STORE = { "cache-control": "no-store" } as const;

export function apiOk(
  data: unknown,
  options?: { status?: number; meta?: Record<string, unknown> },
): NextResponse {
  return NextResponse.json(
    {
      data,
      ...(options?.meta ? { meta: options.meta } : {}),
    },
    {
      status: options?.status ?? 200,
      headers: NO_STORE,
    },
  );
}

export function apiError(error: unknown): NextResponse {
  if (isAppError(error)) {
    return NextResponse.json(
      {
        error: {
          code: error.code,
          message: error.message,
          ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
        },
      },
      { status: error.status, headers: NO_STORE },
    );
  }

  console.error("[api] unhandled error", error);

  return NextResponse.json(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: "Terjadi kesalahan pada server.",
      },
    },
    { status: 500, headers: NO_STORE },
  );
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AppError(
      "VALIDATION_ERROR",
      "Body request harus berupa JSON yang valid.",
      422,
    );
  }
}

export function readString(
  body: unknown,
  field: string,
): string | undefined {
  if (typeof body !== "object" || body === null) {
    return undefined;
  }

  const value = (body as Record<string, unknown>)[field];

  return typeof value === "string" ? value : undefined;
}

export function readBoolean(
  body: unknown,
  field: string,
): boolean | undefined {
  if (typeof body !== "object" || body === null) {
    return undefined;
  }

  const value = (body as Record<string, unknown>)[field];

  return typeof value === "boolean" ? value : undefined;
}
