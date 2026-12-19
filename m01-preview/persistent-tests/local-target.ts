export const appOrigin = "http://127.0.0.1:3143";

export function localTestTargets() {
  const supabase = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://invalid.test");
  const database = new URL(process.env.TAPREVIEW_TEST_DATABASE_URL ?? "postgres://invalid.test");
  const ports: Record<string, string> = { "55321": "55322", "55421": "55422" };
  if (supabase.origin !== `http://127.0.0.1:${supabase.port}`
    || !ports[supabase.port] || database.hostname !== "127.0.0.1"
    || database.port !== ports[supabase.port] || database.protocol !== "postgresql:") {
    throw new Error("Gunakan stack Supabase TapReview loopback dan pasangan port API/DB yang disetujui.");
  }
  return { supabase, database };
}
