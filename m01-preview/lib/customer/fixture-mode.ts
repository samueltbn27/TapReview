import "server-only";

export function customerFixturesEnabled() {
  if (process.env.TAPREVIEW_MOCK !== "1" || process.env.VERCEL_ENV) return false;
  const backend = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!backend) return true;
  try {
    return ["127.0.0.1", "localhost", "[::1]"].includes(new URL(backend).hostname);
  } catch {
    return false;
  }
}
