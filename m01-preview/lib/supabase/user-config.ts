export function supabaseUserConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}

export function tapreviewOrigin(): string | undefined {
  const value = process.env.TAPREVIEW_SITE_URL;
  if (!value) return undefined;

  try {
    const url = new URL(value);
    const isLoopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (process.env.VERCEL_ENV && isLoopback) return undefined;
    if ((url.protocol === "https:" || (url.protocol === "http:" && isLoopback)) &&
      url.href === new URL("/", url.origin).href) return url.origin;
  } catch {
    return undefined;
  }
  return undefined;
}

export function authCookieOptions() {
  const origin = tapreviewOrigin();
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: origin ? origin.startsWith("https:") : process.env.NODE_ENV === "production",
    path: "/",
  };
}
