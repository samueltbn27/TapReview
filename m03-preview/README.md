# TapReview `m03-preview` — Backend API & Supabase Database Bridge

Folder ini adalah pusat **Modul M03 (Backend API & Database Supabase)** untuk menghubungkan aplikasi TapReview (`m01-preview/`) ke project Supabase milik Anda.

## Isi Folder

- `docs/ERD-REVIEW-AND-REVISED.md` — Review lengkap rancangan ERD awal Anda vs kebutuhan aktual codebase + diagram ERD revisi (12 tabel `public` + 1 tabel `private` + 16 RPC).
- `supabase/migrations/` — 4 file migrasi SQL berversi (`20261218000100` s.d. `20261218000400`) yang sinkron dengan `m01-preview/supabase/migrations/`.
- `supabase/full_schema_supabase_editor.sql` — Gabungan keempat migrasi dalam 1 file siap copy-paste di **Supabase Dashboard → SQL Editor**.
- `supabase/verify_schema.sql` — Query verifikasi tabel, RLS, katalog paket, dan seluruh fungsi RPC di Supabase.
- `supabase/seed.example.sql` — Template promosi akun menjadi `super_admin`.
- `src/` — Standalone M03 Backend API Bridge Server (Node.js + TypeScript + `@supabase/supabase-js` + `zod`) yang mengimplementasikan seluruh kontrak `/api/v1/*` dan `/health`.
- `scripts/verify-supabase.mjs` — Script uji koneksi langsung ke Supabase Cloud milik Anda (tanpa dependency eksternal).
- `scripts/sync-env-to-m01.sh` — Helper untuk menyinkronkan kredensial Supabase dari `m03-preview/.env` ke `m01-preview/.env.local`.

---

## Langkah Setup ke Supabase Milik Anda

### 1. Terapkan Schema Database di Supabase

Pilih salah satu cara berikut pada project Supabase kosong (atau staging):

**Opsi A — Lewat Supabase Dashboard (Paling Cepat):**
1. Buka **Supabase Dashboard → SQL Editor → New query**.
2. Salin seluruh isi [full_schema_supabase_editor.sql](supabase/full_schema_supabase_editor.sql) lalu klik **Run**.
3. Jalankan [verify_schema.sql](supabase/verify_schema.sql) untuk memastikan:
   - 12 tabel `public` + 1 tabel `private` (`public_feedback_limits`) aktif dengan `rls_enabled = true`.
   - 3 paket tersedia di `public.plans` (`free`, `pro`, `business`).
   - Seluruh fungsi RPC publik terdaftar.

**Opsi B — Lewat Supabase CLI:**
```bash
cd ~/MyWorks/tapreview/m03-preview
supabase link --project-ref <PROJECT_REF_ANDA>
supabase db push --dry-run
supabase db push
```

### 2. Konfigurasi Supabase Auth

Di **Supabase Dashboard → Authentication → URL Configuration**:
- **Site URL**: `http://127.0.0.1:3000` (untuk lokal) atau origin HTTPS production/staging Anda.
- **Redirect URLs**: tambahkan:
  - `http://127.0.0.1:3000/auth/callback`
  - `http://127.0.0.1:3000/auth/confirm`
  - (dan origin HTTPS Vercel Anda jika sudah deploy)

### 3. Isi Kredensial Environment

```bash
cd ~/MyWorks/tapreview/m03-preview
cp .env.example .env
```

Isi 3 kredensial berikut dari **Supabase Dashboard → Project Settings → API Keys**:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY` (service role / secret key — **jangan pernah di-commit ke Git atau dikirim ke browser**)

### 4. Verifikasi Koneksi ke Supabase Anda

*(Membutuhkan Node.js 24.x, sesuai baseline `m01-preview`)*

```bash
cd ~/MyWorks/tapreview/m03-preview
npm run verify:supabase
```

---

## Cara Menghubungkan ke Aplikasi TapReview (`m01-preview`)

Terdapat dua mode koneksi yang didukung:

### Mode 1: Direct Single-Origin (Direkomendasikan untuk Vercel & Production)

Aplikasi `m01-preview` berkomunikasi langsung ke Supabase milik Anda melalui Route Handlers Next.js:

```bash
cd ~/MyWorks/tapreview/m03-preview
bash scripts/sync-env-to-m01.sh
```

Lalu jalankan `m01-preview`:
```bash
cd ~/MyWorks/tapreview/m01-preview
npm ci
npm run dev
```

### Mode 2: Standalone M03 API Bridge (Pengembangan Backend Terpisah)

Jika Anda ingin menjalankan `m03-preview` sebagai server API backend terpisah (port default `4003`) dan meneruskan endpoint publik dari `m01-preview` ke server ini:

```bash
# Terminal 1 — Jalankan server M03 Bridge
cd ~/MyWorks/tapreview/m03-preview
npm install
npm run dev
# Cek health: curl http://127.0.0.1:4003/health

# Terminal 2 — Sinkronkan env ke m01-preview dengan flag --bridge lalu jalankan m01-preview
cd ~/MyWorks/tapreview/m03-preview
bash scripts/sync-env-to-m01.sh --bridge
cd ~/MyWorks/tapreview/m01-preview
npm run dev
```

---

## Endpoint yang Disediakan Server M03 Bridge

| Method | Path | Auth | Fungsi RPC / Tabel Supabase |
|---|---|---|---|
| `GET` | `/health` | Publik | Cek koneksi Supabase & `public_plan_catalog` |
| `GET` | `/api/v1/plans` | Publik | `public_plan_catalog()` |
| `GET` | `/api/v1/public/access-points/:token` | Publik + Rate Limit | `resolve_access_point(p_token)` |
| `POST` | `/api/v1/public/feedback` | Publik + Rate Limit | `submit_feedback(p_payload)` |
| `POST` | `/api/v1/onboarding` | Bearer JWT | `onboard_merchant(...)` |
| `GET/PATCH` | `/api/v1/businesses/:businessId` | Owner JWT | `businesses` / `update_business_profile(...)` |
| `GET/POST` | `/api/v1/businesses/:businessId/menus` | Owner JWT | `menus` / `create_menu(...)` |
| `PATCH` | `/api/v1/businesses/:businessId/menus/:menuId` | Owner JWT | `update_menu(...)` |
| `GET/POST` | `/api/v1/businesses/:businessId/access-points` | Owner JWT | `access_points` / `create_access_point(...)` |
| `PATCH` | `/api/v1/businesses/:businessId/access-points/:pointId` | Owner JWT | `update_access_point(...)` / `set_access_point_active(...)` |
| `GET` | `/api/v1/businesses/:businessId/feedback` | Owner JWT | `feedbacks` |
| `PATCH` | `/api/v1/businesses/:businessId/feedback/:feedbackId` | Owner JWT | `set_feedback_status(...)` |
| `GET` | `/api/v1/businesses/:businessId/analytics` | Owner JWT | `business_analytics(...)` |
| `GET/PATCH` | `/api/v1/businesses/:businessId/subscription` | Owner JWT | `get_entitlements(...)` / `switch_to_free(...)` |
| `POST` | `/api/v1/businesses/:businessId/subscription/simulate` | Owner JWT (test only) | `simulate_subscription(...)` |
| `GET` | `/api/v1/businesses/:businessId/subscription/transactions` | Owner JWT | `subscription_transactions` |
| `GET` | `/api/v1/admin/overview` & `/businesses` | Super Admin JWT | `admin_overview()` |
| `PATCH` | `/api/v1/admin/businesses/:businessId` | Super Admin JWT | `admin_set_business_status(...)` |
| `GET/PATCH` | `/api/v1/admin/access-points[/:pointId]` | Super Admin JWT | `access_points` / `admin_disable_access_point(...)` |
| `GET` | `/api/v1/admin/subscriptions` | Super Admin JWT | `business_subscriptions` & `subscription_transactions` |
