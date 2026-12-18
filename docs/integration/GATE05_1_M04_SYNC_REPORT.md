# Gate 05.1 · M04 change integration

## Baseline dan discovery

Branch lokal `integration/tapreview-mvp` diverifikasi bersih pada `917843bea5aa666c660249484215318a45a2a075`. Implementasi Gate 05 dapat dipulihkan dari `5058a4fe46d1ec6c4383eb0f3b455bb7970062a6`. Supabase lokal mempunyai container PostgreSQL, Auth, PostgREST, dan gateway aktif. Konfigurasi lokal diabaikan Git.

GitHub MCP menunjukkan `feature/landing-subscription` di `f2d4adf85ff939412d84aa9f0237ad7709924b02`, karya Samuel Tambunan. Parent-nya adalah donor sebelumnya `596d8cde7d70acaa38a3c6143120494e8bea1365`. Branch `main` berada di `97a9276`. Hasil daftar PR menampilkan satu PR pelanggan dan tidak memuat PR M04. Seluruh 19 file perubahan commit donor diaudit dari patch GitHub. Git fetch, merge, dan checkout donor tidak diperlukan. [Commit M04](https://github.com/samueltbn27/TapReview/commit/f2d4adf85ff939412d84aa9f0237ad7709924b02)

## Integrasi selektif

| Area | Keputusan |
| --- | --- |
| Landing, brand, navigasi, footer | Bawa anchor satu halaman, underline navigasi, pembukaan panel FAQ dan animasi scroll. Animasi masuk tetap membuat konten dapat dibaca dan menghormati reduced motion. Pakai identitas, warna, font dan aset TapReview yang sudah terintegrasi. Donor tidak mengubah aset atau tipografi dasar. |
| Pricing | Estimator bulanan dihapus sesuai donor. Kartu dan tabel perbandingan tetap membaca katalog database. Free Rp0/1, Pro Rp29.000/10, dan Business Rp79.000/30. |
| Registrasi dan checkout | Bawa layout ringkasan paket dan formulir ke registrasi serta checkout/pembayaran. Login dan register tetap memakai Supabase Auth. Guest yang memilih Free tetap menuju registrasi. Merchant memakai data sesi, dengan onboarding yang mengaktifkan Free. |
| Confirmation dan dashboard | Bawa indikator sukses pada receipt. Ringkasan aktif tetap tersedia pada dashboard terintegrasi. Route dashboard preview, input profil fiktif dan konfirmasi Free terpisah tidak dipindahkan karena alur resmi sudah mengaktifkan Free saat onboarding dan menunjukkan paket efektif di dashboard. |
| Simulasi dan transaksi | Perilaku paket berbayar tetap nonaktif sudah ada dalam preview donor sebelum commit ini. Implementasi terintegrasi tetap mengikuti BR-12 dan Gate 05. Sukses simulasi mengaktifkan paket di lingkungan uji, dengan pending/gagal/batal, receipt, histori, downgrade, expiry, dan kuota atomik. |
| Dependency, API dan database | Delta donor tidak mengubah manifest, lockfile, schema, shared API, harga, entitlement, atau aturan paket. Tidak ada konflik requirement baru yang membutuhkan keputusan PM. |

## Berkas

- Landing `app/(marketing)/` serta `components/landing/{action,brand,footer,pricing,scroll-reveal}.tsx`. Komponen estimator dihapus.
- Auth dan subscription `app/register/page.tsx`, `components/business/auth-form.tsx`, `components/subscription/subscription-summary.tsx` serta halaman checkout, payment dan success.
- Regresi `persistent-tests/m04-sync.spec.ts` dan screenshot `evidence/gate05_1/`.

Roadmap checkpoint tetap 56% karena Gate 05.1 merupakan checkpoint tambahan.

## Verifikasi dan verdict

| Pemeriksaan | Hasil |
| --- | --- |
| Lint, typecheck, production build | PASS pada Next.js 16.5.0 |
| Chrome dan Supabase persisten | 13/13 PASS dalam 1,9 menit, terdiri atas 11 regresi baseline dan dua skenario M04 |
| Fixture M01 | 29/29 PASS dalam 38,1 detik |
| Landing M04 | Anchor dan target valid, harga 0/29.000/79.000 dari katalog, reduced motion, dan tanpa overflow pada 320/390/768/1024/1440 px |
| Langganan | Registrasi Free, login, checkout dengan sesi, simulasi, receipt, dan status Pro. Regresi lama membuktikan kuota, expiry, downgrade, Business dan monitoring admin. |

**Verdict PASS.** Bukti tangkapan Chrome memakai Playwright karena skill agent-browser tidak tersedia. [Landing 390 px](../../m01-preview/evidence/gate05_1/landing-390.png) · [Landing 1440 px](../../m01-preview/evidence/gate05_1/landing-1440.png) · [Registrasi Free](../../m01-preview/evidence/gate05_1/register-free.png)
