import type { NextRequest } from "next/server";
import { refreshSupabaseSession } from "@/lib/supabase/session";

export async function proxy(request: NextRequest) {
  return refreshSupabaseSession(request);
}

export const config = {
  matcher: ["/login", "/register", "/dashboard/:path*", "/admin/:path*", "/api/v1/businesses/:path*", "/api/v1/admin/:path*", "/api/v1/access-points/:path*", "/subscription/:path*"],
};
