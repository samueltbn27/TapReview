# Kepemilikan rute dan API

**Gate 02 · Target rute dari keputusan PM · Pemetaan implementasi untuk review**

Semua jalur berikut berada di satu aplikasi Next.js pada `m01-preview/`. Route group hanya mengatur layout, metadata, dan batas modul. URL publik NFC/QR tetap `/f/[token]`. Acuan requirement adalah MASTER-PRD §6, §8.1, §10, §12–16, dan §20.2.

## Halaman kanonis

| URL | Pemilik dan target di dalam `m01-preview/app/` | Akses dan keputusan |
|---|---|---|
| `/` | M04 · `(marketing)/page.tsx` | Publik. Landing M04 menjadi halaman utama. Pertahankan `/#demo` dan anchor harga yang dipakai M04, `/#harga`. Arahkan tautan `/#pricing` yang masih diperlukan melalui alias anchor pada section yang sama. |
| `/login`, `/register` | M03 · `(auth)/login/page.tsx`, `(auth)/register/page.tsx` | Publik untuk masuk/mendaftar. Setelah sesi diverifikasi, owner menuju dashboard dan super admin menuju admin. Pertahankan pilihan paket valid selama alur login. |
| `/f/[token]` | M01 · `(customer)/f/[token]/page.tsx` | Publik, tanpa akun. Form M01 adalah satu satunya halaman penerima URL titik. Token yang tidak tersedia mendapat pesan aman. API terikat pada keputusan di [kontrak API](API-CONTRACT.md). |
| `/dashboard` | M02 · `(business)/dashboard/page.tsx` | `business_owner` dengan bisnis yang diizinkan. M02 menyediakan satu layout dashboard dan navigasi untuk seluruh halaman merchant. |
| `/dashboard/feedback` | M02 · `(business)/dashboard/feedback/page.tsx` | `business_owner`. Port UI `/dashboard/inbox`. Ganti tautan internal dan sediakan redirect untuk link lama hanya bila memang dipakai. |
| `/dashboard/menu` | M02 · `(business)/dashboard/menu/page.tsx` | `business_owner`. Menu bisnis sendiri. Aksi arsip mengeluarkan menu dari form baru dan mempertahankan histori. |
| `/dashboard/analytics` | M02 · `(business)/dashboard/analytics/page.tsx` | `business_owner`. Agregat sesuai tenant, periode, dan entitlement dari server. |
| `/dashboard/settings` | M02 · `(business)/dashboard/settings/page.tsx` | `business_owner`. Profil yang boleh diedit, termasuk validasi tautan Google Review dengan aturan yang sama seperti M01. |
| `/dashboard/subscription` | M04 · `(business)/dashboard/subscription/page.tsx` | `business_owner`, memakai layout M02. Ringkasan paket efektif dan penggunaan titik dari sumber server bersama. Menggantikan halaman status merchant preview M04. |
| `/subscription/checkout` | M04 · `(subscription)/subscription/checkout/page.tsx` | Simulasi untuk `business_owner` dengan sesi dan bisnis valid, serta flag server yang mengaktifkan simulasi. `plan` merupakan pilihan katalog. Validasi harga dan entitlement di server. |
| `/dashboard/access-points` | M05 · `(business)/dashboard/access-points/page.tsx` | `business_owner`, memakai layout M02. Buat, ubah, aktifkan titik, dan ambil QR/URL milik tenant tersebut. |
| `/admin/*` | M05 · `(admin)/admin/` | `super_admin`. Satu admin shell untuk overview, bisnis, langganan, dan titik akses. Autentikasi dan pemeriksaan role dari M03. |

Halaman pendukung M04 `/subscription/payment` dan `/subscription/success` tetap di scope simulasi, dengan gate server yang sama dan referensi transaksi milik tenant aktif. Tautan `/subscription/register` diarahkan ke `/register`. Tautan `/subscription/merchant` diarahkan ke `/dashboard/subscription` bila diperlukan selama transisi. Rute informasi `/akses/[tujuan]` dan redirect `/harga` dapat dipertahankan jika digunakan oleh menu publik yang diporting. Gunakan fallback informatif ketika fitur belum diaktifkan, supaya CTA marketing tidak menuju 404.

## Kepemilikan REST

Semua path API relatif terhadap `/api/v1`. M03 menjaga namespace, sesi, model error, dan implementasi akses data bersama. Pemilik domain di bawah menyediakan aturan bisnis dan UI. Pemeriksaan akses dilakukan di tiap handler atau service server, termasuk ketika layout halaman sudah memeriksa sesi.

| Metode dan path | Domain | Akses server |
|---|---|---|
| GET `/public/access-points/{token}` | M03 dengan M01/M05 | Publik, projection terbatas ke titik aktif dan bisnis aktif. |
| POST `/public/feedback` | M03 dengan M01 | Publik, token valid, validasi payload dan rate limit bersama. |
| GET `/plans` | M04 dengan M03 | Publik, katalog aktif dari sumber server. |
| GET/PATCH `/businesses/{businessId}`; GET/POST `/businesses/{businessId}/menus`; PATCH `/businesses/{businessId}/menus/{menuId}` | M02 | Owner bisnis yang sama. Mutasi terbatas pada profil/menu yang diizinkan. |
| GET `/businesses/{businessId}/feedback`; PATCH `/businesses/{businessId}/feedback/{feedbackId}`; GET `/businesses/{businessId}/analytics` | M02 | Owner bisnis yang sama. PATCH hanya status tindak lanjut. Analitik mengikuti entitlement. |
| GET/PATCH `/businesses/{businessId}/aspects` | M02/M03 · P1 | Owner bisnis yang sama. Aspek aktif baseline tersedia melalui resolver pada P0. |
| GET/POST `/businesses/{businessId}/access-points`; PATCH `/businesses/{businessId}/access-points/{pointId}`; GET `/access-points/{pointId}/qr` | M05 | Owner titik/bisnis yang sama. Perubahan status dicek dengan quota server. QR diproduksi dari public URL kanonis. Operasi admin memakai jalur admin terpisah. |
| GET `/businesses/{businessId}/subscription`; POST `/businesses/{businessId}/subscription/simulate`; GET `/businesses/{businessId}/subscription/transactions` | M04/M03 | Owner bisnis yang sama. Simulasi memerlukan gate environment. Riwayat lanjutan mengikuti P1. |
| GET `/admin/overview`, `/admin/businesses`, `/admin/subscriptions`, `/admin/access-points`; PATCH `/admin/businesses/{businessId}` dan `/admin/access-points/{pointId}` | M05/M03 | `super_admin` terverifikasi. Pencatatan perubahan status dan efek pada resolve publik mengikuti kontrak DB/Auth. |

## Resolusi konflik

- **Root dan shell.** M04 memiliki `/`; root dan dashboard skeleton milik demo M05 dikeluarkan. M02 memiliki merchant shell, dengan halaman M04/M05 sebagai anak layout yang sama. `/admin/*` tetap memakai shell M05.
- **Token.** M01 memiliki halaman `/f/[token]`; stub M05 dikeluarkan. Handler GET yang datar dari M05 menjadi rujukan logika titik saja. M03 memetakan hasil lookup menjadi DTO bertingkat M01. Dalam mode satu aplikasi, `TAPREVIEW_PUBLIC_API_ORIGIN` tidak dipakai karena rewrite `beforeFiles` akan mendahului handler lokal.
- **Sesi.** Hilangkan paket route `/demo-login` dan `/api/v1/demo/session` dari target. M03 memasok satu adapter Supabase Auth untuk route auth, dashboard, admin, dan REST. Halaman login atau redirect hanya menerima tujuan internal yang diizinkan. Guard untuk data privat tetap ditegakkan di server/DB.
- **Metadata dan gaya.** Root layout memuat font, tema, dan bahasa Indonesia. Metadata `noindex` milik form dipindahkan ke area pelanggan dan portal privat sesuai kebutuhan. Landing M04 memiliki metadata publik/sitemap sendiri. Jaga aturan print QR di area pemiliknya. Pakai satu komponen UI dasar dengan varian yang direkonsiliasi dari kontrak komponen lama.

**Traceability.** Ownership pelanggan `CUS-01–08 / T-06–11`; dashboard `BUS-01–06, BUS-09 / T-12–14, T-21`; sesi dan auth `BE-02–05, BE-08 / T-02–04, T-22`; landing dan checkout `WEB-01–07 / T-01, T-15–17`; admin dan hardware `ADM-01–08 / T-05–07, T-11, T-19, T-24`. Validasi tambahan pada integrasi adalah satu Route Handler per URL dan produksi lokal lulus `T-23`. [Peta migrasi source](MODULE-MIGRATION-MAP.md)
