import type { IncomingMessage, ServerResponse } from "node:http";

const BASE_HEADERS: Record<string, string> = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

export function sendJson(
  res: ServerResponse,
  status: number,
  body: unknown,
  extraHeaders?: Record<string, string>,
): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, { ...BASE_HEADERS, ...extraHeaders });
  res.end(payload);
}

export function sendError(
  res: ServerResponse,
  status: number,
  code: string,
  message: string,
  extra?: { fieldErrors?: Record<string, string>; headers?: Record<string, string> },
): void {
  const errorBody: { code: string; message: string; fieldErrors?: Record<string, string> } = {
    code,
    message,
  };
  if (extra?.fieldErrors) {
    errorBody.fieldErrors = extra.fieldErrors;
  }
  sendJson(res, status, { error: errorBody }, extra?.headers);
}

export function sendRpcError(
  res: ServerResponse,
  error: { code?: string; details?: string | null },
): void {
  switch (error.code) {
    case "PT401":
      sendError(res, 401, "AUTH_REQUIRED", "Silakan masuk terlebih dahulu.");
      return;
    case "PT403":
      sendError(res, 403, "FORBIDDEN", "Akses tidak diizinkan.");
      return;
    case "PT404":
      sendError(res, 404, "NOT_FOUND", "Data tidak ditemukan.");
      return;
    case "PT409":
      sendError(
        res,
        409,
        error.details === "ACCESS_POINT_LIMIT_REACHED"
          ? "ACCESS_POINT_LIMIT_REACHED"
          : error.details === "IDEMPOTENCY_MISMATCH"
            ? "IDEMPOTENCY_MISMATCH"
            : "CONFLICT",
        "Perubahan melampaui batas atau bentrok dengan data lain.",
      );
      return;
    case "PT422":
      sendError(res, 422, "VALIDATION_ERROR", "Periksa kembali isian Anda.");
      return;
    default:
      sendError(res, 500, "INTERNAL_ERROR", "Data belum dapat diproses.");
  }
}

export type BoundedJsonResult =
  | { kind: "ok"; data: unknown }
  | { kind: "too-large" }
  | { kind: "invalid" };

export async function readBoundedJson(
  req: IncomingMessage,
  maxBytes: number,
): Promise<BoundedJsonResult> {
  const declared = req.headers["content-length"];
  if (declared && Number(declared) > maxBytes) {
    return { kind: "too-large" };
  }

  const chunks: Buffer[] = [];
  let total = 0;

  for await (const chunk of req) {
    const buf = typeof chunk === "string" ? Buffer.from(chunk) : (chunk as Buffer);
    total += buf.byteLength;
    if (total > maxBytes) {
      return { kind: "too-large" };
    }
    chunks.push(buf);
  }

  try {
    const raw = Buffer.concat(chunks).toString("utf8");
    return { kind: "ok", data: JSON.parse(raw) as unknown };
  } catch {
    return { kind: "invalid" };
  }
}

export function extractBearerToken(req: IncomingMessage): string | null {
  const header = req.headers.authorization;
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match?.[1]?.trim() || null;
}
