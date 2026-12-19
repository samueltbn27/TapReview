# Gate 06 · Release test results

## Lingkungan

- Aplikasi dibangun dari salinan terisolasi `m01-preview/` dengan Node 24.21.0, npm 11.19.0 dan Next.js 16.5.0.
- Clean install menggunakan `npm ci --no-fund --no-audit` dan lockfile existing. npm memasang 415 package. Ada peringatan dukungan ESLint 9 yang telah ada di baseline.
- Supabase CLI 2.98.2 memakai image lokal PostgreSQL 17.6 dan proyek Docker baru pada API 55421 dan PostgreSQL 55422. Proyek sebelumnya dengan port 55321/55322 tetap berjalan. Stack bersih menerapkan keempat migration dan menjalankan seed. Data sintetis dibuat oleh test.
- Agent-browser skill tidak tersedia. E2E memakai Google Chrome yang dijalankan Playwright. Decoder independen memakai Apple Vision dan menjalankan decode PNG asli serta raster SVG dari browser.
- Fixture M01 memakai salinan build yang sama serta jalur fixture terisolasi. Hasilnya terpisah dari pengujian Supabase.

## Hasil aktual · 2026-12-18 WIB

| Pemeriksaan | Hasil | Bukti |
| --- | --- | --- |
| Clean install, lint, typecheck | PASS | `npm ci` memasang 415 paket. `npm run lint` dan `npm run typecheck` keluar dengan status 0. |
| Clean migration dan seed | PASS | Empat versi migration, 12 tabel RLS, lima relasi tenant komposit, indeks paket aktif, grants serta tiga paket. [Katalog SQL](../../m01-preview/evidence/gate06/database-verification.json) |
| Production build dan start | PASS | `npm run build` berhasil. Chrome dan request API menguji aplikasi yang dijalankan dengan `next start`. |
| Unit kontrak | PASS · 3/3 | URL eksternal/Google Review, batas rating dan komentar, serta tujuan navigasi login berdasarkan pilihan paket. [Unit tests](../../m01-preview/tests/unit-contract.mjs) |
| Suite persisten Chrome dan Supabase | PASS · 18/18 | 2,4 menit pada build akhir. 11 regresi Gate 05, dua M04 dan lima tes release. [Bukti reaktivasi dan paket paralel](../../m01-preview/evidence/gate06/concurrent-entitlement.json) |
| Regresi fixture M01 | PASS · 29/29 | 28,9 detik pada build akhir. Suite mencakup edge states, retry, sentuhan dan keyboard. |
| Responsif dan aksesibilitas | PASS dalam cakupan uji | Landing, customer, merchant dan admin pada 320/390/768/1024/1440 px. Tidak ditemukan overflow, error konsol, atau pelanggaran axe WCAG A/AA pada empat halaman yang diaudit di 390 px. Tidak semua halaman atau interaksi diperiksa dengan axe. |
| Decode QR software | PASS | PNG asli dan SVG yang dirender menghasilkan URL HTTPS serta token identik, menentukan `takeaway` dan satu entitlement, lalu resolver memberi 404 setelah titik dinonaktifkan. [Dialog unduh QR](../../m01-preview/evidence/gate06/qr-software.png) |
| Dependency dan secret scanning | PASS | `npm audit` dan Gitleaks tanpa temuan. Pindai 74 aset client bundle, tanpa kecocokan key server. [Audit](SECURITY_AUDIT_REPORT.md) |
| Semgrep | PASS | 74 aturan TypeScript pada 112 berkas, tanpa temuan atau error. Penyebab kegagalan startup sebelumnya adalah trust store host. |
| Supabase Cloud, Vercel, perangkat fisik | NOT TESTED | Menunggu Gate 07–08. Origin HTTPS di tes QR adalah nilai sintetis yang di-decode pada server loopback. |

Putaran kedua suite persisten menghasilkan 17 PASS dan 1 FAIL terkait fokus keyboard tabel pantauan admin pada 390 px. Skenario concurrency tambahan sudah lulus pada putaran tersebut. Setelah tabel diperbaiki dan assertion fokus ditambahkan, suite penuh lulus dengan pemeriksaan axe tetap aktif.

## Traceability penerimaan

| Cakupan | Requirement dan bukti |
| --- | --- |
| M01 | CUS-01–08 dan T-06–11. Guest membuka dine-in/takeaway, memberi rating overall, aspek dan beberapa menu, mengirim komentar, retry dan receipt dari DB. Skor 1 dan 5 melihat link Google Review bila tersedia. Suite fixture menguji keyboard, touch, edge states dan lima viewport. |
| M02 | BUS-01–06/09 dan T-12–14. Profil/menu, snapshot inbox, perubahan status, agregat dari dataset yang dicocokkan ke SQL, filter kosong dan kontrol akses sesuai paket diuji. |
| M03 | BE-01–08 dan T-02–05/09–11/22. Migrasi dan katalog bersih, grants/RLS/constraint, cookie expiry dan logout, tenant isolation, body limit, rollback, duplicate dan restart. |
| M04 | WEB-01–07/10 dan T-01/15–18/21/23. Delta donor, landings, CTA, katalog Rp0/29.000/79.000, checkout berautentikasi, Free/Pro/Business, hasil transaksi, expiry/downgrade dan riwayat. |
| M05 | ADM-01–06/08 dan T-05–07/11/19. Monitoring dan aksi admin, QR download, decode PNG/SVG, tipe kunjungan dan status akses publik. Hardware ADM-07/T-24 dijadwalkan di Gate 08. |

## Reproduksi lokal

1. Dari `m01-preview/` siapkan Supabase lokal sesuai [README](../../m01-preview/README.md). Gunakan project DB kosong terisolasi jika ingin mengulang verifikasi seluruh migrasi. Port tes yang didukung adalah 55321/55322 dan 55421/55422. Isi `.env.local` dari stack uji. Untuk uji pendaftaran otomatis, stack sintetis memakai email-confirmation off.
2. Jalankan `npm ci`, `npm run lint`, `npm run build` dan `npm run typecheck`. Gunakan `node --test tests/unit-contract.mjs` untuk unit test. Jalankan `npm run test:persistent` pada macOS dengan Chrome, Swift/Vision dan psql. Pastikan `.env.local` memuat URL database test yang dipasangkan dengan URL Supabase lokal. Playwright menyalakan serta menghentikan server build lokal.
3. Jalankan `npm run test:e2e` dari salinan build untuk menjaga bukti historis. Suite menghasilkan screenshot dan JSON bukti baru dengan data sintetis.

[Uji bisnis](../../m01-preview/persistent-tests/journeys.spec.ts) · [Uji release dan QR](../../m01-preview/persistent-tests/release.spec.ts) · [Uji visual](../../m01-preview/persistent-tests/release-visual.spec.ts)
