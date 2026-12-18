# Gate 03 · Supabase Foundation & Persistent Vertical Slice

**Verdict PASS** untuk cakupan lokal Gate 03. Browser membuktikan registrasi merchant, aktivasi Free, pembuatan menu dan titik akses, pengisian M01 sebagai guest, serta kemunculan kiriman yang sama di inbox merchant. Admin dengan role valid dapat memantau bisnis dan jumlah kiriman. Bukti memakai data sintetis.

## Workspace dan environment

- Branch lokal `integration/tapreview-mvp`, HEAD `97a9276512b9666be169c7cd691684195db4db89`, aplikasi di `m01-preview/`. Perubahan Gate 03 masih di working tree.
- Supabase terisolasi di OrbStack dengan API port 55321, PostgreSQL 17.6 port 55322, Auth, dan PostgREST. CLI 3.7.0 tertahan saat menarik image PostgreSQL. CLI resmi 2.98.2 berhasil memakai image cache melalui konfigurasi TOML sementara dan salinan migration yang sama. Project CLI 3 memakai `supabase/config.jsonc`.
- File `.env.local` bermode 0600 dan diabaikan Git. Pemindaian 43 berkas bundle browser menemukan nol kecocokan dengan nilai kunci backend. Email confirmation lokal dinonaktifkan untuk tes registrasi.
- Preview lokal di [halaman registrasi](http://127.0.0.1:3145/register). Smoke test mendapat 200 pada registrasi, login, dan katalog paket, 307 untuk guest di dashboard, serta 404 untuk token fixture pada runtime persisten.
- Node 24.21.0, npm 11.19.0, Next.js 16.5.0, Playwright 1.63.0, dan Google Chrome. Context7 digunakan untuk SSR Auth dan alur migrasi lokal. [Supabase SSR Auth](https://supabase.com/docs/guides/auth/server-side/nextjs) · [Supabase local development](https://supabase.com/docs/guides/local-development) · [PostgreSQL RLS](https://www.postgresql.org/docs/17/ddl-rowsecurity.html) · [PostgreSQL transactions](https://www.postgresql.org/docs/17/tutorial-transactions.html)

## Requirement traceability

| Requirement | Implementasi dan bukti Gate 03 |
| --- | --- |
| BE-01, BE-08 | Dua versi migrasi tercatat di `supabase_migrations.schema_migrations`. Dua belas tabel domain memakai RLS. Seed menghasilkan Free 1, Pro 10, Business 30. Onboarding membuat lima aspek dine-in dan empat aspek takeaway. |
| BE-02–04, BR-14, T-02–04 | Supabase SSR memvalidasi user dan role di server. Registrasi, onboarding berulang, login, logout dan sesi setelah reload terbukti. Guest mendapat 401 pada API privat. Tenant lain mendapat 403 pada GET/POST REST dan PT403 pada RPC mutasi. RLS menyembunyikan baris lintas tenant. Merchant gagal menaikkan role dan mendapat 403 pada API admin. |
| BE-07, BR-09–13, ADM-05, WEB-04/06/07, T-05, T-15–18 sebagian | Entitlement bersama dengan kuota atomik per bisnis. Dua pembuatan titik Free paralel menghasilkan satu sukses dan satu PT409. Simulasi pending mempertahankan Free, sukses mengaktifkan Pro, dan replay memakai transaksi yang sama. Setelah expiry, rekonsiliasi kembali ke Free dengan titik tertua menurut `created_at, id`; kedua baris titik tetap ada. Checkout UI, downgrade eksplisit, dan aktivasi Business belum diuji. |
| BE-05–06, CUS-01–08, BR-01–07, T-06–12 | GET memuat identitas publik, tipe kunjungan, aspek, menu, dan `googleReviewUrl`. POST menentukan tenant dari token. Skor di luar batas, menu tenant lain, aspek kurang, dan komentar panjang ditolak. Token palsu, nonaktif dan bisnis suspended memberi 404 pada skenario terkait. Link Google tampil untuk skor 1 dan 5 setelah submit di browser. |
| BE-06, BE-09, T-10, T-22 | Scope idempotensi per titik dan fingerprint payload kanonis. Permintaan identik paralel memberi 201 dan 200 dengan receipt sama, isi berbeda memberi 409. Constraint detail yang sengaja gagal menghasilkan rollback seluruh kiriman. Limiter PostgreSQL memberi satu izin dari dua request paralel pada kuota satu. HTTP 429 mengembalikan `Retry-After: 60`. |
| BUS-01/04/05, ADM-01/03, T-12, T-19 | Shell merchant, pembuatan menu, pengelolaan titik minimum, inbox/tindak lanjut Free, dan monitoring admin. Browser mencocokkan komentar inbox dengan receipt dan detail rating menu pada DB. Admin sah mendapat 200. Analitik lanjutan memiliki flag entitlement; UI dan agregasi menunggu porting M02. |

## Actual test results

| Pemeriksaan | Hasil akhir | Lingkungan |
| --- | --- | --- |
| Migrasi dan seed paket | **PASS**. Versi `20261218000100` dan `20261218000200` tercatat. Kuota paket 1/10/30. | Supabase lokal dengan database baru |
| `npm run test:persistent` | **4/4 PASS dalam 10,2 detik**. Browser, REST, RLS, database, quota race, rollback, replay, dan restart. | Supabase lokal dan build produksi Next.js |
| `npm run test:e2e` | **29/29 PASS dalam 14,9 detik**. Termasuk retry jaringan, menu ganda, keyboard/axe, dan viewport 320, 390, 768, 1024, 1440 px. | Fixture M01 dengan salinan build akhir |
| `npm run lint`, `npm run typecheck`, `npm run build` | **PASS** ketiganya. | Working tree integrasi |

Tes restart membuat feedback dengan HTTP 201, menghentikan proses Next.js, dan mengulang POST dari proses baru. HTTP 200 mengembalikan UUID serta timestamp receipt yang sama. Satu baris feedback dan empat aspek takeaway tetap ada di PostgreSQL. Pada tes rollback, constraint detail menu sengaja dibuat gagal setelah parent dan aspek diproses. Ketiga tabel tetap kosong untuk tenant uji. Tes melepaskan constraint lalu berhasil mengirim ulang dengan kunci awal.

[Receipt pelanggan 390 px](../../m01-preview/evidence/gate03/receipt-390.png) · [Kiriman di inbox merchant](../../m01-preview/evidence/gate03/merchant-inbox.png) · [Suite browser dan API](../../m01-preview/persistent-tests/vertical.spec.ts) · [Suite rollback, restart, dan paket](../../m01-preview/persistent-tests/durability.spec.ts)

## Berkas Gate 03

- Migrasi dan konfigurasi di [supabase](../../m01-preview/supabase), template [.env.example](../../m01-preview/.env.example), serta dependensi dan skrip di `package.json` dan `package-lock.json`.
- Adapter [persistent.ts](../../m01-preview/lib/customer/persistent.ts) dan handler `app/api/v1/public/`. Auth di `lib/auth/`, `lib/supabase/`, `proxy.ts`, serta rute `/login`, `/register` dan `/auth/*`.
- Shell di `components/business/` dan `app/dashboard/`. Monitoring di `app/admin/`. Endpoint integrasi di `app/api/v1/businesses/`, `app/api/v1/plans/`, dan `app/api/v1/admin/`.
- Suite `persistent-tests/`, konfigurasi `playwright.persistent.config.ts`, gambar `evidence/gate03/`, dan petunjuk [setup aplikasi](../../m01-preview/README.md). UI M01 hasil recovery dan tes aslinya dipertahankan.

## Batas verifikasi dan handoff

- **Gate 03 lokal tidak punya blocker tersisa.** PM dan pemilik M03 perlu meninjau migrasi, policy RLS, dan provisioning admin sebelum staging. Gate 02 menemukan ERD sebagai baseline M03 yang tersedia, sehingga fondasi ini dibangun di jalur integrasi.
- Staging memerlukan keputusan PM mengenai project Supabase uji, origin HTTPS, allowlist redirect Auth, email delivery/confirmation, dan batas rate lintas tenant. Konfirmasi email dan staging belum diuji. Batas lokal GET adalah 1.200 per menit keseluruhan dan 180 per token. Batas POST adalah 600 dan 60.
- M02 dapat melanjutkan profil, katalog/aspek, agregat dan analitik dari tenant yang sama. M04 dapat menggunakan katalog paket dan simulasi sesuai environment. M05 dapat memakai UUID privat titik dan URL publik token untuk QR/NFC. Konsolidasi modul lengkap, Vercel, dan pengujian perangkat fisik menunggu gate berikutnya.
- Git remote, Supabase remote, deployment, dan konfigurasi TapsHere tidak diubah. Gate 04 menunggu review PM.
