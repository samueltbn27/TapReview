#!/usr/bin/env node
/**
 * TapReview M03 — Verifikasi Koneksi & Schema Supabase Cloud
 * Jalankan: npm run verify:supabase (pastikan .env sudah diisi)
 */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();

function fail(message) {
  console.error(`[GAGAL] ${message}`);
  process.exit(1);
}

if (!url || !publishableKey || !secretKey) {
  fail(
    "Variabel NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, dan SUPABASE_SECRET_KEY wajib diisi di m03-preview/.env",
  );
}

let baseUrl;
try {
  baseUrl = new URL(url).origin;
} catch {
  fail("NEXT_PUBLIC_SUPABASE_URL bukan URL yang valid.");
}

async function callRpc(fnName, body, key) {
  const res = await fetch(`${baseUrl}/rest/v1/rpc/${fnName}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: key,
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = text;
  }
  return { status: res.status, ok: res.ok, data: json };
}

async function main() {
  console.log(`Memverifikasi Supabase target: ${baseUrl}`);

  // 1. Cek Auth health
  const authRes = await fetch(`${baseUrl}/auth/v1/health`, {
    headers: { apikey: publishableKey },
  });
  if (!authRes.ok) {
    fail(`Supabase Auth tidak merespons sehat (HTTP ${authRes.status}).`);
  }
  console.log("[OK] Supabase Auth aktif.");

  // 2. Cek katalog paket via service_role RPC public_plan_catalog()
  const plansRes = await callRpc("public_plan_catalog", {}, secretKey);
  if (!plansRes.ok || !Array.isArray(plansRes.data) || plansRes.data.length !== 3) {
    fail(
      `RPC public_plan_catalog gagal atau belum berisi 3 paket (HTTP ${plansRes.status}). Pastikan migrasi SQL sudah dijalankan.`,
    );
  }
  const planSummary = plansRes.data
    .map((p) => `${p.id}: Rp${p.monthlyPrice} (${p.accessPointLimit} titik)`)
    .join(" | ");
  console.log(`[OK] Katalog paket terverifikasi: ${planSummary}`);

  // 3. Cek resolve_access_point() dengan token acak -> harus mengembalikan status 404 NOT_FOUND
  const resolveRes = await callRpc(
    "resolve_access_point",
    { p_token: "token-verifikasi-tidak-ada-m03" },
    secretKey,
  );
  if (!resolveRes.ok || resolveRes.data?.status !== 404) {
    fail(
      `RPC resolve_access_point mengembalikan hasil tidak terduga (HTTP ${resolveRes.status}).`,
    );
  }
  console.log("[OK] RPC resolve_access_point aktif & menolak token tak dikenal (404).");

  // 4. Pastikan anon/publishable key tidak bisa membaca tabel bisnis langsung (RLS + grants)
  const anonRes = await fetch(`${baseUrl}/rest/v1/businesses?select=id&limit=1`, {
    headers: {
      apikey: publishableKey,
      Authorization: `Bearer ${publishableKey}`,
    },
  });
  if (anonRes.ok) {
    const rows = await anonRes.json().catch(() => null);
    if (Array.isArray(rows) && rows.length > 0) {
      fail("PERINGATAN KEAMANAN: Role anon berhasil membaca baris di tabel businesses! Periksa RLS & grants.");
    }
  }
  console.log("[OK] Proteksi RLS & grants anon pada tabel businesses terverifikasi.");

  console.log("\nSemua pemeriksaan M03 -> Supabase LULUS.");
}

main().catch((err) => {
  fail(err instanceof Error ? err.message : "Terjadi kesalahan tidak terduga.");
});
