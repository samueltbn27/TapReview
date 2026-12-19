# Review ERD Awal vs Kebutuhan Aktual TapReview (M01–M05)

Dokumen ini membandingkan rancangan ERD awal Anda (7 tabel) terhadap kontrak database, API, dan implementasi aktual aplikasi TapReview di branch integrasi (`m01-preview/` + `docs/integration/DATABASE-CONTRACT.md`), sekaligus menyertakan rancangan ERD revisi yang siap dipakai pada Supabase.

---

## 1. Ringkasan Temuan

Rancangan ERD awal Anda sudah menangkap **inti domain feedback pelanggan (M01)** dengan tepat: `businesses`, `access_points`, `aspects`, `menus`, `feedbacks`, `aspect_ratings`, dan `menu_ratings`.

Namun, aplikasi TapReview yang terintegrasi (M01 Pelanggan + M02 Dashboard Merchant + M04 Landing & Langganan + M05 Super Admin & NFC/QR) membutuhkan:
- **5 tabel tambahan di schema `public`** (`profiles`, `plans`, `business_subscriptions`, `subscription_transactions`, `audit_logs`)
- **1 tabel internal di schema `private`** (`private.public_feedback_limits` untuk rate limiter lintas instance)
- **Penyesuaian nama tabel/kolom, snapshot historis, composite FK tenant, dan field keamanan** pada 7 tabel awal Anda
- **Perbaikan notasi kardinalitas ERD** (beberapa relasi 1-to-many masih tergambar 1-to-1)
- **Row Level Security (RLS) + 16 fungsi PostgreSQL RPC** (`SECURITY DEFINER`) karena aplikasi tidak melakukan mutasi tabel langsung dari klien

---

## 2. Tabel Baru yang Wajib Ditambahkan

| Tabel | Tujuan & Modul Pemakai | Kolom Kunci |
|---|---|---|
| `public.profiles` | Identitas & role user (`business_owner` \| `super_admin`) yang terhubung ke `auth.users(id)` (Supabase Auth, M02, M05) | `id` (PK & FK `auth.users`), `display_name`, `role`, `created_at` |
| `public.plans` | Katalog paket dinamis untuk Landing/Pricing M04 & batas kuota titik akses M05 (Free Rp0/1, Pro Rp29.000/10, Business Rp79.000/30) | `id` (`free`\|`pro`\|`business`), `name`, `monthly_price`, `access_point_limit`, `entitlements` (JSONB), `active` |
| `public.business_subscriptions` | Menggantikan `businesses.plan_tier` agar mendukung histori paket, masa berlaku (`expires_at`), downgrade, dan hanya 1 paket aktif per bisnis | `id`, `business_id`, `plan_id`, `status`, `activated_at`, `expires_at`, `auto_renew` |
| `public.subscription_transactions` | Riwayat transaksi checkout & simulasi pembayaran M04 + monitoring Super Admin M05 | `id`, `business_id`, `plan_id`, `amount`, `method`, `status`, `is_simulation`, `reference` (UUID unik), `created_at` |
| `public.audit_logs` | Jejak audit aksi Super Admin M05 (suspend bisnis, nonaktifkan titik akses, perubahan paket) | `id`, `actor_id`, `business_id`, `action`, `target_id`, `created_at`, `metadata` (JSONB) |
| `private.public_feedback_limits` | Rate-limiting atomik lintas instance untuk endpoint publik `/api/v1/public/*` | `bucket` (SHA-256 hex), `expires_at`, `hits` |

---

## 3. Perubahan & Penambahan pada 7 Tabel ERD Awal Anda

| Tabel ERD Awal | Tabel Aktual di Supabase | Perubahan & Kekurangan yang Diperbaiki |
|---|---|---|
| `businesses` | `public.businesses` | • PK `business_id` → `id` (UUID).<br>• `owner_id` dibuat `UNIQUE` & FK ke `profiles(id)`.<br>• **Hapus** `plan_tier` (diganti relasi `business_subscriptions` + `plans`).<br>• **Tambah**: `slug` (UNIQUE), `category`, `status` (`active`\|`suspended`), `logo_url`, `timezone` (default `'Asia/Jakarta'`), `created_at`, `updated_at`. |
| `access_points` | `public.access_points` | • PK `ap_id` → `id`, `token` → `public_token` (UNIQUE global), `is_active` → `active`.<br>• **Tambah**: `created_at`, constraint `UNIQUE (business_id, id)` untuk composite FK tenant. |
| `aspects` | `public.questionnaire_aspects` | • Rename tabel `aspects` → `questionnaire_aspects`.<br>• PK `aspect_id` → `id`, `name` → `label`, `is_active` → `active`.<br>• **Tambah**: `code` (kode unik per `business_id` + `visit_type`), constraint `UNIQUE (business_id, visit_type, code)` & `UNIQUE (business_id, visit_type, id)`. |
| `menus` | `public.menus` | • PK `menu_id` → `id`, `is_active` → `active`.<br>• **Tambah**: `created_at`, `updated_at`, constraint `UNIQUE (business_id, id)`. |
| `feedbacks` | `public.feedbacks` | • PK `feedback_id` → `id`, FK `ap_id` → `access_point_id`, `submitted_at` → `created_at`.<br>• **Tambah**: `visit_type` (snapshot tipe kunjungan), `status` (`new`\|`reviewed`\|`resolved` untuk Inbox M02), `submission_fingerprint` (SHA-256 64-char hex untuk idempotency replay 200 vs konflik 409).<br>• **Constraint**: `UNIQUE (access_point_id, submission_key)`, composite FK `(business_id, access_point_id)`. |
| `aspect_ratings` | `public.feedback_aspect_ratings` | • Rename tabel & hapus surrogate PK `aspect_rating_id` → **composite PK `(feedback_id, aspect_id)`**.<br>• **Tambah**: `business_id`, `visit_type` (composite FK tenant + RLS), dan `aspect_label_snapshot` (agar histori tidak berubah jika nama aspek diedit). |
| `menu_ratings` | `public.feedback_menu_ratings` | • Rename tabel & hapus surrogate PK `menu_rating_id` → **composite PK `(feedback_id, menu_id)`**.<br>• **Tambah**: `business_id` (composite FK tenant + RLS) dan `menu_name_snapshot` (agar histori tetap utuh saat menu di-rename/diarsipkan). |

---

## 4. Perbaikan Kardinalitas pada Gambar ERD Awal

1. `access_points` ↔ `feedbacks`: di gambar tertulis `||` ke `||` (1-to-1). Seharusnya **1-to-many** (`||--o{`), karena satu titik NFC/QR menerima banyak feedback.
2. `feedbacks` ↔ `feedback_aspect_ratings` dan `feedbacks` ↔ `feedback_menu_ratings`: sisi tabel rating harus **many** (`o{`), bukan `||`.
3. `questionnaire_aspects` ↔ `feedback_aspect_ratings` dan `menus` ↔ `feedback_menu_ratings`: sisi tabel rating harus **many** (`o{`), bukan `||`.

---

## 5. Catatan Sinkronisasi Terbaru (Branch M04 Commit `18ffd8c`)

Pada branch `feature/landing-subscription` (`m04-preview/config/subscription.ts`), rekan Anda baru menambahkan metode pembayaran simulasi **`card` (Kartu Debit/Kredit)** serta pilihan **bank Virtual Account (`bca`, `mandiri`, `bni`, `bri`)**.
- Migrasi Gate 06 saat ini masih memakai enum `public.payment_method ('qris_demo', 'va_demo', 'ewallet_demo')` tanpa kolom bank VA.
- Jika perubahan M04 terbaru tersebut nanti diintegrasikan ke `m01-preview`, cukup tambahkan satu migrasi lanjutan kecil di `supabase/migrations/` (mis. menambah nilai enum `'card_demo'` dan kolom nullable `payment_channel text` pada `subscription_transactions`).

---

## 6. Diagram ERD Revisi (Sesuai Schema Supabase Aktual)

```mermaid
erDiagram
    AUTH_USERS {
        uuid id PK
    }

    PROFILES {
        uuid id PK, FK
        text display_name
        profile_role role
        timestamptz created_at
    }

    BUSINESSES {
        uuid id PK
        uuid owner_id UK, FK
        text name
        text slug UK
        text category
        business_status status
        text google_review_url
        text logo_url
        text timezone
        timestamptz created_at
        timestamptz updated_at
    }

    PLANS {
        text id PK
        text name
        integer monthly_price
        integer access_point_limit
        jsonb entitlements
        boolean active
    }

    BUSINESS_SUBSCRIPTIONS {
        uuid id PK
        uuid business_id FK
        text plan_id FK
        subscription_status status
        timestamptz activated_at
        timestamptz expires_at
        boolean auto_renew
    }

    SUBSCRIPTION_TRANSACTIONS {
        uuid id PK
        uuid business_id FK
        text plan_id FK
        integer amount
        payment_method method
        payment_status status
        boolean is_simulation
        uuid reference UK
        timestamptz created_at
    }

    AUDIT_LOGS {
        uuid id PK
        uuid actor_id FK
        uuid business_id FK
        text action
        uuid target_id
        timestamptz created_at
        jsonb metadata
    }

    ACCESS_POINTS {
        uuid id PK
        uuid business_id FK
        text public_token UK
        text label
        visit_type visit_type
        boolean active
        timestamptz created_at
    }

    QUESTIONNAIRE_ASPECTS {
        uuid id PK
        uuid business_id FK
        visit_type visit_type
        text code
        text label
        integer sort_order
        boolean active
    }

    MENUS {
        uuid id PK
        uuid business_id FK
        text name
        text category
        boolean active
        timestamptz created_at
        timestamptz updated_at
    }

    FEEDBACKS {
        uuid id PK
        uuid business_id FK
        uuid access_point_id FK
        visit_type visit_type
        smallint overall_rating
        text comment
        feedback_status status
        timestamptz created_at
        uuid submission_key
        text submission_fingerprint
    }

    FEEDBACK_ASPECT_RATINGS {
        uuid feedback_id PK, FK
        uuid aspect_id PK, FK
        uuid business_id FK
        visit_type visit_type
        text aspect_label_snapshot
        smallint rating
    }

    FEEDBACK_MENU_RATINGS {
        uuid feedback_id PK, FK
        uuid menu_id PK, FK
        uuid business_id FK
        text menu_name_snapshot
        smallint rating
    }

    AUTH_USERS ||--|| PROFILES : "1-to-1"
    PROFILES ||--o| BUSINESSES : "owns"
    PROFILES ||--o{ AUDIT_LOGS : "acts"
    BUSINESSES ||--o{ AUDIT_LOGS : "logged_for"
    BUSINESSES ||--o{ BUSINESS_SUBSCRIPTIONS : "has"
    PLANS ||--o{ BUSINESS_SUBSCRIPTIONS : "defines"
    BUSINESSES ||--o{ SUBSCRIPTION_TRANSACTIONS : "pays"
    PLANS ||--o{ SUBSCRIPTION_TRANSACTIONS : "for_plan"
    BUSINESSES ||--o{ ACCESS_POINTS : "has"
    BUSINESSES ||--o{ QUESTIONNAIRE_ASPECTS : "configures"
    BUSINESSES ||--o{ MENUS : "offers"
    BUSINESSES ||--o{ FEEDBACKS : "receives"
    ACCESS_POINTS ||--o{ FEEDBACKS : "collects"
    FEEDBACKS ||--o{ FEEDBACK_ASPECT_RATINGS : "details"
    QUESTIONNAIRE_ASPECTS ||--o{ FEEDBACK_ASPECT_RATINGS : "rated_in"
    FEEDBACKS ||--o{ FEEDBACK_MENU_RATINGS : "details"
    MENUS ||--o{ FEEDBACK_MENU_RATINGS : "rated_in"
```
