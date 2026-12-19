import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { authCookieOptions, supabaseUserConfig } from "./user-config";
import type { UserSchema } from "./user-schema";

export async function createUserClient() {
  const config = supabaseUserConfig();
  if (!config) return null;

  const cookieStore = await cookies();
  return createServerClient<UserSchema>(config.url, config.key, {
    cookieOptions: authCookieOptions(),
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components are read-only. The proxy refreshes session cookies.
        }
      },
    },
  });
}
