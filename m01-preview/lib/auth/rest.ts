import "server-only";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { getIdentity } from "./identity";
import { tapreviewOrigin } from "@/lib/supabase/user-config";

const noStore = { "Cache-Control": "no-store" };
const uuid = z.uuid();

export function responseData(data: unknown, status = 200) {
  return Response.json({ data }, { status, headers: noStore });
}

export function responseError(status: number, code: string, message: string) {
  return Response.json({ error: { code, message } }, { status, headers: noStore });
}

export function mutationOriginAllowed(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin) return origin === (tapreviewOrigin() ?? request.nextUrl.origin);
  return [null, "none", "same-origin"].includes(request.headers.get("sec-fetch-site"));
}

export function responseForRpc(error: { code: string; details: string }) {
  switch (error.code) {
    case "PT401": return responseError(401, "AUTH_REQUIRED", "Silakan masuk terlebih dahulu.");
    case "PT403": return responseError(403, "FORBIDDEN", "Akses tidak diizinkan.");
    case "PT404": return responseError(404, "NOT_FOUND", "Data tidak ditemukan.");
    case "PT409": return responseError(409,
      error.details === "ACCESS_POINT_LIMIT_REACHED" ? "ACCESS_POINT_LIMIT_REACHED" : "CONFLICT",
      "Perubahan melampaui batas atau bentrok dengan data lain.");
    case "PT422": return responseError(422, "VALIDATION_ERROR", "Periksa kembali isian Anda.");
    default: return responseError(500, "INTERNAL_ERROR", "Data belum dapat diproses.");
  }
}

export async function authorizeBusiness(businessId: string) {
  const identity = await getIdentity();
  if (!identity) return { response: responseError(401, "AUTH_REQUIRED", "Silakan masuk terlebih dahulu.") };
  if (!uuid.safeParse(businessId).success) {
    return { response: responseError(422, "VALIDATION_ERROR", "ID bisnis tidak valid.") };
  }
  if (identity.role !== "business_owner") {
    return { response: responseError(403, "FORBIDDEN", "Akses tidak diizinkan.") };
  }
  const { data, error } = await identity.supabase.from("businesses").select("id")
    .eq("id", businessId).eq("owner_id", identity.user.id).maybeSingle();
  if (error) return { response: responseForRpc(error) };
  if (!data) return { response: responseError(403, "FORBIDDEN", "Akses tidak diizinkan.") };
  return { identity };
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

export async function authorizeAdmin() {
  const identity = await getIdentity();
  if (!identity) return { response: responseError(401, "AUTH_REQUIRED", "Silakan masuk terlebih dahulu.") };
  if (identity.role !== "super_admin") return { response: responseError(403, "FORBIDDEN", "Akses tidak diizinkan.") };
  return { identity };
}
