import type { NextRequest } from "next/server";
import { z } from "zod";
import { adminSubscriptions } from "@/lib/admin/data";
import { authorizeAdmin, responseData, responseError, responseForRpc } from "@/lib/auth/rest";

export async function GET(request: NextRequest) {
  const admin = await authorizeAdmin();
  if (admin.response) return admin.response;
  const business = z.uuid().nullable().safeParse(request.nextUrl.searchParams.get("businessId"));
  if (!business.success) return responseError(422, "VALIDATION_ERROR", "ID bisnis tidak valid.");
  const { data, error } = await adminSubscriptions(admin.identity.supabase, business.data ?? undefined);
  return error ? responseForRpc(error) : responseData(data);
}
