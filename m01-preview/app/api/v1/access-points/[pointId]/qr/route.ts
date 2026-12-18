import type { NextRequest } from "next/server";
import QRCode from "qrcode";
import { z } from "zod";
import { getIdentity } from "@/lib/auth/identity";
import { pointUrl } from "@/lib/auth/merchant";
import { responseError, responseForRpc } from "@/lib/auth/rest";
import { tapreviewOrigin } from "@/lib/supabase/user-config";

export async function GET(request: NextRequest, { params }: { params: Promise<{ pointId: string }> }) {
  const identity = await getIdentity();
  if (!identity) return responseError(401, "AUTH_REQUIRED", "Silakan masuk terlebih dahulu.");
  if (!identity.role) return responseError(403, "FORBIDDEN", "Akses tidak diizinkan.");
  const { pointId } = await params;
  const format = request.nextUrl.searchParams.get("format") ?? "png";
  if (!z.uuid().safeParse(pointId).success || (format !== "png" && format !== "svg"))
    return responseError(422, "VALIDATION_ERROR", "Periksa ID titik dan format QR.");
  const point = await identity.supabase.from("access_points").select("public_token").eq("id", pointId).maybeSingle();
  if (point.error) return responseForRpc(point.error);
  if (!point.data) return responseError(404, "NOT_FOUND", "Titik akses tidak ditemukan.");
  if (!tapreviewOrigin()) return responseError(503, "ORIGIN_UNAVAILABLE", "Alamat publik TapReview belum dikonfigurasi.");
  const url = pointUrl(point.data.public_token);
  const opts = { margin: 4, width: 480, errorCorrectionLevel: "M" as const };
  const body = format === "svg" ? await QRCode.toString(url, { ...opts, type: "svg" })
    : Uint8Array.from(await QRCode.toBuffer(url, { ...opts, type: "png" }));
  const headers = new Headers({
    "Content-Type": format === "png" ? "image/png" : "image/svg+xml",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  if (request.nextUrl.searchParams.get("download") === "1")
    headers.set("Content-Disposition", `attachment; filename="tapreview-${pointId}.${format}"`);
  return new Response(body, { headers });
}
