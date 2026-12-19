# Tutorial Setup Database TapReview di Web Supabase

Panduan langkah demi langkah membuat seluruh tabel, keamanan (RLS), katalog paket, dan fungsi RPC TapReview secara otomatis lewat **Supabase Web Dashboard**.

---

## Langkah 1 — Buat / Buka Project Supabase

1. Login ke [https://supabase.com/dashboard](https://supabase.com/dashboard).
2. Klik **New project** (atau buka project kosong yang sudah Anda siapkan untuk TapReview).
3. Tunggu sampai status project menjadi **Active** (biasanya 1–2 menit).

---

## Langkah 2 — Jalankan Script Auto-Setup SQL

1. Di menu sebelah kiri Supabase Dashboard, klik **SQL Editor** (ikon `>_`).
2. Klik tombol **+ New query**.
3. Buka file script auto-setup di lokal Anda:
   - `~/MyWorks/tapreview/m03-preview/supabase/full_schema_supabase_editor.sql`
4. Salin (**Ctrl+A** → **Ctrl+C**) seluruh isi file tersebut, lalu tempel (**Ctrl+V**) ke kotak editor di Web Supabase.
5. Klik tombol **Run** (atau tekan **Ctrl+Enter**).
6. Tunggu beberapa detik hingga muncul pesan **`Success. No rows returned`**.

> **Catatan:** Script ini berjalan dalam 1 transaksi atomik (`begin; ... commit;`). Jika ada kendala di tengah jalan, tidak akan ada tabel setengah jadi. Jalankan script ini pada database kosong (baru).

---

## Langkah 3 — Verifikasi Tabel, RLS, Paket, dan Fungsi RPC

1. Buat tab query baru (**+ New query**) di **SQL Editor**.
2. Salin & tempel seluruh isi file:
   - `~/MyWorks/tapreview/m03-preview/supabase/verify_schema.sql`
3. Klik **Run**, lalu periksa hasil dari 3 query:
   - **Query 1 (Tabel & RLS):** harus muncul **13 baris** (12 tabel di schema `public` + 1 tabel `public_feedback_limits` di schema `private`) dan semuanya `rls_enabled = true`.
   - **Query 2 (Katalog Paket):** harus muncul **3 baris**:
     - `free` — `monthly_price: 0`, `access_point_limit: 1`
     - `pro` — `monthly_price: 29000`, `access_point_limit: 10`
     - `business` — `monthly_price: 79000`, `access_point_limit: 30`
   - **Query 3 (Fungsi RPC):** harus muncul seluruh fungsi RPC publik (`resolve_access_point`, `submit_feedback`, `onboard_merchant`, `business_analytics`, `admin_overview`, dll.).
4. Anda juga bisa klik menu **Table Editor** di sidebar kiri untuk melihat langsung 12 tabel yang baru dibuat (`profiles`, `businesses`, `access_points`, `questionnaire_aspects`, `menus`, `feedbacks`, `feedback_aspect_ratings`, `feedback_menu_ratings`, `plans`, `business_subscriptions`, `subscription_transactions`, `audit_logs`).

---

## Langkah 4 — Atur URL Autentikasi (Supabase Auth)

1. Di sidebar kiri Supabase Dashboard, buka **Authentication → URL Configuration**.
2. Atur **Site URL**:
   - Untuk development lokal: `http://127.0.0.1:3000`
3. Di bagian **Redirect URLs**, klik **Add URL** dan tambahkan:
   - `http://127.0.0.1:3000/auth/callback`
   - `http://127.0.0.1:3000/auth/confirm`
4. Klik **Save**.

> Jika nanti sudah deploy ke Vercel/domain HTTPS, tambahkan juga origin HTTPS tersebut pada Site URL & Redirect URLs.

---

## Langkah 5 — Ambil API Keys & Hubungkan ke `m03-preview`

1. Di sidebar kiri Supabase Dashboard, buka **Project Settings** (ikon gerigi) → **API Keys** (atau **Data API**).
2. Salin 3 nilai berikut:
   - **Project URL** (`https://<project-ref>.supabase.co`)
   - **Publishable key** (atau `anon` public key)
   - **Secret key** (atau `service_role` key — rahasia, khusus server!)
3. Di terminal lokal Anda:
   ```bash
   cd ~/MyWorks/tapreview/m03-preview
   cp .env.example .env
   ```
4. Buka `~/MyWorks/tapreview/m03-preview/.env` dan masukkan ketiga nilai tersebut:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-atau-anon-key>
   SUPABASE_SECRET_KEY=<secret-atau-service-role-key>
   ```
5. Uji koneksi dari lokal ke Supabase Anda:
   ```bash
   cd ~/MyWorks/tapreview/m03-preview
   npm run verify:supabase
   ```
   Jika berhasil, semua 4 pengecekan akan menampilkan `[OK]` dan diakhiri `Semua pemeriksaan M03 -> Supabase LULUS.`

---

## Langkah 6 — Hubungkan ke Aplikasi & Jalankan

- **Mode Direct (untuk pengujian langsung ke Supabase Anda):**
  ```bash
  cd ~/MyWorks/tapreview/m03-preview
  bash scripts/sync-env-to-m01.sh
  cd ~/MyWorks/tapreview/m01-preview
  npm run dev
  ```
- **Mode M03 API Bridge (jika ingin menjalankan server backend `m03-preview` di port 4003):**
  ```bash
  # Terminal 1
  cd ~/MyWorks/tapreview/m03-preview
  npm run dev

  # Terminal 2
  cd ~/MyWorks/tapreview/m03-preview
  bash scripts/sync-env-to-m01.sh --bridge
  cd ~/MyWorks/tapreview/m01-preview
  npm run dev
  ```

---

## Langkah 7 (Opsional) — Membuat Akun Super Admin

1. Daftar 1 akun seperti biasa melalui `/register` (atau buat user baru di **Authentication → Users → Add user**).
2. Buka **SQL Editor → New query**, lalu jalankan query dari `m03-preview/supabase/seed.example.sql` dengan mengganti email ke email akun admin Anda:
   ```sql
   insert into public.profiles (id, display_name, role)
   select id, 'Super Admin TapReview', 'super_admin'
   from auth.users
   where email = 'email-admin-anda@contoh.id'
   on conflict (id) do update
     set role = 'super_admin',
         display_name = excluded.display_name;
   ```
