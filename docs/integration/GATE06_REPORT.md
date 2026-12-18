# Gate 06 · Quality Assurance, Security & Release Readiness

**Verdict PASS untuk cakupan lokal.** Build akhir lulus 18/18 skenario Chrome/Supabase persisten, 29/29 fixture M01 dan 3/3 unit test, beserta clean install, lint, typecheck, production build dan start. Audit yang dilakukan tidak menemukan blocker critical/high. Roadmap maju ke 67% dan Gate 07 menunggu review PM. [Hasil aktual](RELEASE_TEST_RESULTS.md) · [Roadmap](../INTEGRATION_ROADMAP.md)

Tanggal verifikasi 2026-12-18 WIB. Workspace memakai `integration/tapreview-mvp` dan aplikasi `m01-preview/`. Referensi pemulihan tetap `917843bea5aa666c660249484215318a45a2a075` dengan implementasi bisnis Gate 05 pada `5058a4fe46d1ec6c4383eb0f3b455bb7970062a6`.

## Integrasi dan perbaikan

- Gate 05.1 mengintegrasikan perubahan Samuel pada `f2d4adf85ff939412d84aa9f0237ad7709924b02`. Tiga harga, kuota 1/10/30, aktivasi Free, dan lifecycle simulasi tetap membaca kontrak persisten yang sama. [Laporan Gate 05.1](GATE05_1_M04_SYNC_REPORT.md)
- API privat sekarang membatasi JSON hingga 16 KiB. POST feedback mempertahankan batas 64 KiB lewat pembaca JSON streaming yang sama. Input besar ditolak dengan 413 dan JSON tidak valid dengan 422, sesuai envelope API masing-masing.
- Mutasi REST berbasis sesi memeriksa Origin dan Fetch Metadata. Konfigurasi Next.js menambahkan proteksi framing, sniffing, referrer dan cache privat. Respons error tidak memasukkan exception atau detail basis data.
- Konfigurasi Vercel menolak rewrite API khusus pengembangan, mengabaikan flag fixture, dan menolak origin loopback sebagai URL kanonis. Origin situs dan titik akses memakai konfigurasi yang sama. Pembayaran simulasi tetap dibatasi untuk lingkungan uji dan Preview yang disetujui.
- Tabel pantauan bisnis admin dapat difokuskan lewat keyboard dan memiliki label serta outline fokus. Perbaikan ini menutup kegagalan axe `scrollable-region-focusable` yang muncul ketika isi tabel perlu digeser di layar 390 px.

## Bukti database dan bisnis

Supabase lokal baru menjalankan keempat migrasi dan seed pada PostgreSQL 17.6. Katalog memverifikasi 12 tabel RLS, lima foreign key komposit tenant di jalur feedback, indeks paket aktif, dan grants yang membatasi akses role. Suite memverifikasi guest, owner, admin, pembatasan lintas tenant, rollback atomik, replay, rate limit PostgreSQL dan persistensi setelah restart. Tidak ada migrasi baru atau perubahan schema. [Katalog migrasi](../../m01-preview/evidence/gate06/database-verification.json) · [Feedback dan agregasi](../../m01-preview/evidence/gate06/feedback-database.json) · [Langganan dan restart](../../m01-preview/evidence/gate06/subscription-database.json) · [Expiry dan audit admin](../../m01-preview/evidence/gate06/expiry-admin-database.json)

Saat dua titik direaktivasi bersamaan pada paket Free, satu berhasil dan satu ditolak dengan `PT409`. Operasi upgrade dan downgrade yang berjalan bersamaan menyisakan satu langganan aktif dan titik tetap dalam kuota. [Bukti kuota paralel](../../m01-preview/evidence/gate06/concurrent-entitlement.json)

Dua format QR diunduh dari build produksi lokal. PNG asli dan SVG yang dirender di Chrome sama-sama didekode menjadi URL HTTPS kanonis menuju token takeaway yang benar. Titik dihitung sekali terhadap kuota dan 404 setelah dinonaktifkan. Cakupan ADM-07/T-24, tap ponsel dan scan fisik berada di Gate 08. [Uji decoder](../../m01-preview/persistent-tests/release.spec.ts) · [Dialog QR](../../m01-preview/evidence/gate06/qr-software.png)

## Bukti Chrome

| Perjalanan | Tangkapan |
| --- | --- |
| Landing dan CTA | [390 px](../../m01-preview/evidence/gate06/landing-390.png) · [1440 px](../../m01-preview/evidence/gate06/landing-1440.png) |
| Pelanggan | [Form 390 px](../../m01-preview/evidence/gate06/customer-390.png) · [Menu dine-in](../../m01-preview/evidence/gate06/pelanggan-dine_in-menu.png) · [Menu takeaway](../../m01-preview/evidence/gate06/pelanggan-takeaway-menu.png) · [Receipt](../../m01-preview/evidence/gate06/pelanggan-dine_in-receipt.png) · [Tautan nonaktif, fixture](../../m01-preview/evidence/gate06/08-tautan-tidak-tersedia.png) · [Retry, fixture](../../m01-preview/evidence/gate06/09-pengiriman-perlu-retry.png) |
| Merchant | [Registrasi Free](../../m01-preview/evidence/gate05_1/register-free.png) · [Onboarding](../../m01-preview/evidence/gate06/merchant-onboarding-free.png) · [Profil](../../m01-preview/evidence/gate06/merchant-profil.png) · [Menu](../../m01-preview/evidence/gate06/merchant-menu.png) · [Titik akses](../../m01-preview/evidence/gate06/merchant-titik-dine-in.png) · [Inbox dan tindak lanjut](../../m01-preview/evidence/gate06/merchant-inbox-tindak-lanjut.png) · [Analitik Business](../../m01-preview/evidence/gate06/merchant-analitik-business.png) |
| Langganan | [Pending](../../m01-preview/evidence/gate06/simulasi-business-menunggu.png) · [Sukses](../../m01-preview/evidence/gate06/simulasi-business-berhasil.png) · [Kedaluwarsa dan kembali ke Free](../../m01-preview/evidence/gate06/expiry-kembali-free.png) |
| Super admin | [390 px](../../m01-preview/evidence/gate06/admin-390.png) · [1440 px](../../m01-preview/evidence/gate06/admin-1440.png) · [Suspend bisnis](../../m01-preview/evidence/gate06/admin-suspend-bisnis.png) |

## Perubahan berkas

- `m01-preview/app/api/v1/`, `lib/auth/rest.ts`, `lib/http-json.ts` dan `lib/customer/` untuk proteksi REST dan isolasi fixture.
- `m01-preview/next.config.ts`, `.env.example`, `config/site.ts` dan `lib/supabase/` untuk baseline hosting, header dan konfigurasi kanonis. `m01-preview/app/admin/page.tsx` untuk fokus keyboard tabel pantauan.
- `m01-preview/persistent-tests/`, `playwright.persistent.config.ts`, `tests/unit-contract.mjs` dan `evidence/gate06/` untuk regresi dan bukti. Package manifest dan lockfile tetap digunakan dari baseline.
- `docs/integration/` memuat laporan, hasil uji, audit keamanan, runbook dan handoff. [Hasil uji dan traceability](RELEASE_TEST_RESULTS.md) · [Audit keamanan](SECURITY_AUDIT_REPORT.md) · [Runbook deployment](DEPLOYMENT_RUNBOOK.md) · [Handoff Gate 07](GATE07_HANDOFF.md)

## Readiness dan batas verifikasi

Deployment menunggu review PM, kandidat Git yang disetujui, akses project Supabase/Vercel, backup dan rollback yang ditinjau, Auth Site URL/callback dan SMTP, serta origin HTTPS. Kanal kontak, kebijakan privasi dan ketentuan resmi menunggu materi tim sebelum menerima data pelanggan nyata. Pemeriksaan produksi Gate 06 berjalan lokal. Deployment Cloud, email dan refresh sesi Cloud, kapasitas beban deployment, tap kartu TapsHere THB-0031 dan scan QR ponsel belum diuji. Pengujian QR independen lokal memakai macOS Vision, sehingga langkah tersebut membutuhkan macOS atau decoder ekuivalen pada host lain. [Risiko tersisa](SECURITY_AUDIT_REPORT.md#residual-risk) · [Langkah Gate 07](GATE07_HANDOFF.md)
