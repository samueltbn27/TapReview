# Gate 05 · End-to-End Business Integration

**Verdict PASS untuk integrasi bisnis MVP pada Supabase lokal.** Merchant baru dapat mendaftar dari landing, menerima dan menindaklanjuti feedback publik, mengelola profil/menu/titik, serta memakai langganan Free, Pro dan Business melalui alur yang terhubung. Admin memakai sesi dan status bisnis/paket yang sama.

## Hasil bisnis

- Onboarding browser menghasilkan **1 paket Free aktif dan 0 transaksi pembayaran**. Logout menutup akses API dan login mengembalikan merchant ke dashboard serta inbox.
- Pelanggan guest mengirim dine-in dengan skor 5 dan takeaway dengan skor 1. Keduanya menilai dua menu. Kiriman pertama diputus setelah commit database dan retry mendapat HTTP 200 serta receipt semula. SQL mencatat **2 feedback, 9 rating aspek, 4 rating menu**, dan satu baris untuk setiap receipt. Google Review tersedia untuk kedua skor.
- Inbox memuat histori rating setelah menu diarsip, serta menyimpan perubahan status sampai Selesai. Analitik mencocokkan SQL dengan **overall 3/5, rata-rata menu 4 dan 1,5**, dan rata-rata null untuk menu tanpa sampel. Ringkasan Free, rincian Pro dan breakdown tambahan Business dikontrol server.
- Simulasi pending Business dapat diselesaikan dengan referensi yang sama. Pro dan Business terverifikasi pada kuota 10 dan 30, sedangkan Free pada 1. Downgrade over-limit ditolak. Merchant dapat mengurangi titik aktif lalu mengganti paket. Perpindahan ke Free tidak menulis transaksi pembayaran. Expiry kembali ke Free dan mempertahankan titik aktif tertua. Histori masih terbaca setelah restart Next.js.
- Admin dapat memfilter histori per bisnis, menangguhkan/mengaktifkan bisnis, serta menonaktifkan titik. GET dan POST publik merespons 404 setelah suspend atau deaktivasi. Role owner lain ditolak pada analitik, riwayat, QR privat dan mutasi langganan.

## Baseline dan perubahan

- Branch `integration/tapreview-mvp` dari konsolidasi Gate 04 `3b3848ce0810673f47ed635c257a99ef3bdd2aa5` serta roadmap `7be40e0cf88a424162ba2ece7458c7e04947b806`.
- Migration `20261218000400_business_journeys.sql` diterapkan pada database Supabase lokal PostgreSQL 17.6. Perubahan paket Free/berbayar memakai kuota bersama. Kontrak publik GET/POST feedback dipertahankan. [Ekstensi API privat](API-CONTRACT.md#ekstensi-privat-gate-05)
- **11/11 Playwright persisten lulus**, terdiri atas empat skenario Gate 05 dan tujuh regresi Gate 03–04. **29/29 fixture M01**, lint, typecheck, dan build produksi lokal lulus. Data uji sintetis tetap di lingkungan lokal. [Hasil dan diagnosis](END_TO_END_TEST_RESULTS.md)

## Bukti

- [Onboarding Free](../../m01-preview/evidence/gate05/merchant-onboarding-free.png) · [Profil](../../m01-preview/evidence/gate05/merchant-profil.png) · [Menu](../../m01-preview/evidence/gate05/merchant-menu.png) · [Titik akses](../../m01-preview/evidence/gate05/merchant-titik-dine-in.png)
- [Receipt dine-in](../../m01-preview/evidence/gate05/pelanggan-dine_in-receipt.png) · [Receipt takeaway](../../m01-preview/evidence/gate05/pelanggan-takeaway-receipt.png) · [Tindak lanjut inbox](../../m01-preview/evidence/gate05/merchant-inbox-tindak-lanjut.png) · [Analitik Pro](../../m01-preview/evidence/gate05/merchant-analitik-pro.png) · [Analitik Business](../../m01-preview/evidence/gate05/merchant-analitik-business.png)
- [Business menunggu](../../m01-preview/evidence/gate05/simulasi-business-menunggu.png) · [Business berhasil](../../m01-preview/evidence/gate05/simulasi-business-berhasil.png) · [Downgrade ditolak](../../m01-preview/evidence/gate05/downgrade-pro-ditolak.png) · [Downgrade Free berhasil](../../m01-preview/evidence/gate05/downgrade-free-berhasil.png) · [Expiry kembali ke Free](../../m01-preview/evidence/gate05/expiry-kembali-free.png)
- [Histori admin](../../m01-preview/evidence/gate05/admin-langganan-kedaluwarsa.png) · [Suspend bisnis](../../m01-preview/evidence/gate05/admin-suspend-bisnis.png) · [Titik nonaktif](../../m01-preview/evidence/gate05/admin-titik-nonaktif.png)

## Review PM

Gate 05 menyelesaikan integrasi bisnis lokal. Peninjauan keamanan menyeluruh, email staging, deployment produksi dan perangkat fisik mengikuti roadmap. Checkout yang diuji adalah simulasi, dan tidak ada tindakan remote pada gate ini.

[Matriks integrasi bisnis](BUSINESS_INTEGRATION_MATRIX.md) · [Requirement traceability](REQUIREMENTS_TRACEABILITY.md#gate-05--integrasi-bisnis-end-to-end) · [Known issues](KNOWN_ISSUES.md#gate-05--batas-verifikasi-dan-pekerjaan-berikutnya) · [Handoff Gate 06](GATE06_HANDOFF.md)
