# TapReview Integration Roadmap

**Progres 67% (6/9).** Gate 06 lulus untuk cakupan lokal. PM menyetujui Gate 05.1 dan Gate 06. Gate 07 adalah **Current**, dengan persetujuan manual untuk setiap tindakan remote yang diwajibkan MASTER-PRD.

Dokumen ini adalah single source of truth untuk status dan progres integrasi TapReview. MASTER-PRD tetap menjadi acuan requirement produk. Status awal yang disepakati adalah Gate 01–03 **Completed**, Gate 04 **Current**, Gate 05–09 **Pending**, dengan progres **33% (3/9)**. Gate 05.1 merupakan checkpoint tambahan yang tidak masuk perhitungan.

`Progress = round(completed_gates / 9 × 100)`

Hanya gate berstatus **Completed** yang masuk pembilang. Catat hasil aktual dan tautan bukti sebelum mengubah status. Isi tanggal penyelesaian hanya jika dapat ditelusuri ke laporan, persetujuan yang bertanggal, atau pencatatan penyelesaian di Git. Gunakan **Tidak tercatat** jika tanggalnya belum dapat dibuktikan.

## Status dan tanggal penyelesaian

| Gate | Nama resmi | Status | Tanggal penyelesaian |
| --- | --- | --- | --- |
| 01 | Discovery & Repository Audit | Completed | Tidak tercatat. Audit bertanggal 2026-12-18 WIB. |
| 02 | Workspace Recovery & Contract Freeze | Completed | 2026-12-18 WIB, sesuai laporan PASS. |
| 03 | Supabase Database & Authentication | Completed | Tidak tercatat. Checkpoint verifikasi bertanggal 2026-12-18. |
| 04 | Module Consolidation | Completed | 2026-12-18, tanggal pencatatan PASS pada commit Gate 04. |
| 05 | End-to-End Business Integration | Completed | 2026-12-18, tanggal commit Gate 05 dengan bukti PASS lokal. |
| 06 | Quality Assurance & Security | Completed | 2026-12-18 WIB, sesuai laporan dan bukti PASS lokal. |
| 07 | Production Deployment | Current | — |
| 08 | Physical NFC & QR Integration | Pending | — |
| 09 | Final Release & Documentation | Pending | — |

Acuan utama adalah MASTER-PRD §§7–20 dan §§22–24, PRD Integrasi INT-01–10, serta ADR 0001–0005 tentang satu aplikasi, Supabase multitenant, token publik, feedback atomik, dan entitlement terpusat. Tautan ke dokumen tim di luar repo mengacu pada tata letak workspace lokal. [MASTER-PRD](../../TapReview-Dokumen-Tim/MASTER-PRD.md) · [PRD Integrasi](../../docs/PRD-INTEGRASI-SAAS.md) · [ADR tim](../../docs/adr/) · [Arsitektur dan keputusan integrasi](integration/ARCHITECTURE-BASELINE.md)

## Gate 01 — Discovery & Repository Audit

- **Objective.** Menetapkan kondisi aktual M01–M05 sebelum integrasi.
- **Scope.** Inventaris branch, workspace, perubahan M01, rute, dependency, mock, ERD, API, tooling, kesiapan Supabase/Vercel, dan perangkat.
- **Acceptance criteria.** Status setiap modul, konflik, hasil baseline aktual, blocker, dan rekomendasi baseline dapat ditinjau PM. Temuan PARTIAL pada kesiapan proyek tetap menjadi dasar keputusan lanjut.
- **Deliverables.** Laporan audit, matriks modul, daftar blocker, dan rekomendasi commit dasar.
- **Dependencies.** Akses repo, workspace donor, dan dokumen tim.
- **Evidence.** Audit mencatat verdict PARTIAL dan kandidat `97a9276`. PM menyetujui lanjut ke Gate 02. [Audit Gate 01 di workspace tim](../../AUDIT-ITERASI-01.md) · [Referensi audit dalam laporan Gate 02](integration/GATE-02-REPORT.md)

## Gate 02 — Workspace Recovery & Contract Freeze

- **Objective.** Mengamankan perubahan lokal dan menetapkan kontrak yang kompatibel untuk integrasi.
- **Scope.** Backup berbasis checksum, clean clone, pemulihan selektif M01, kepemilikan rute, GET/POST publik, rancangan Supabase/RLS, entitlement, environment dan kontrak NFC/QR.
- **Acceptance criteria.** Backup diverifikasi, baseline `97a9276` teridentifikasi, 29 tes M01 tetap lulus, status source M03 jelas, dan seluruh kontrak siap direview.
- **Deliverables.** Workspace integrasi, inventaris recovery, peta migrasi, kontrak API/database, matriks Auth/RLS, backlog, dan laporan gate.
- **Dependencies.** Audit Gate 01, persetujuan clone dan branch lokal, serta ERD M03 dan MASTER-PRD.
- **Evidence.** PASS lokal dan 29/29 regresi fixture. [Laporan Gate 02](integration/GATE-02-REPORT.md) · [Workspace recovery](integration/WORKSPACE-RECOVERY.md) · [Kontrak API](integration/API-CONTRACT.md) · [Kontrak database](integration/DATABASE-CONTRACT.md) · [Matriks Auth/RLS](integration/AUTH-RLS-MATRIX.md)

## Gate 03 — Supabase Database & Authentication

- **Objective.** Menyediakan database persisten, sesi dan otorisasi bersama, serta membuktikan satu alur merchant–pelanggan–merchant.
- **Scope.** Migrasi/seed Supabase, onboarding Free, RLS dan role, kuota atomik, REST publik, receipt idempoten, inbox dan monitoring admin minimum.
- **Acceptance criteria.** Migrasi berhasil pada Supabase uji. Dua tenant terisolasi, kuota paralel terjaga, feedback bertahan setelah restart, dan receipt cocok dengan inbox. Lint, typecheck, build dan regresi lulus.
- **Deliverables.** Migration berversi, pengaturan lokal, auth/authorization, API dan vertical slice persisten, serta laporan pengujian.
- **Dependencies.** Kontrak Gate 02, ERD M03, Supabase uji terisolasi, dan baseline M01.
- **Evidence.** PASS untuk cakupan lokal. Empat tes persisten dan 29 tes fixture lulus. Checkpoint verifikasi `00c6fc8`. [Laporan Gate 03](integration/GATE-03-REPORT.md)

## Gate 04 — Module Consolidation

- **Objective.** Menyatukan donor M01–M05 ke satu aplikasi Next.js dengan fondasi yang sama.
- **Scope.** Port landing, dashboard, langganan simulasi, titik akses/QR, dan admin. Selaraskan rute, tipe dan UI. Alihkan runtime ke Supabase dan pertahankan fixture uji terisolasi.
- **Acceptance criteria.** Semua modul tersedia sesuai role dalam satu workspace. Instalasi, lint, typecheck dan build lulus. Regresi Gate 03 tetap lulus dan dependency lanjutan terdokumentasi.
- **Deliverables.** Implementasi, matriks konsolidasi, traceability, conflict log, hasil tes, screenshot, known issues dan handoff.
- **Dependencies.** Gate 03 PASS lokal, source donor M02/M04/M05, design system TapReview, serta kepemilikan rute dari Gate 02.
- **Evidence.** PASS untuk konsolidasi lokal. Tujuh tes persisten lulus, terdiri atas empat regresi Gate 03 dan tiga smoke lintas modul. Seluruh 29 tes fixture M01 lulus. Commit Gate 04 `3b3848ce0810673f47ed635c257a99ef3bdd2aa5`. [Laporan Gate 04](integration/GATE04_REPORT.md) · [Hasil tes](integration/TEST_RESULTS.md) · [Traceability](integration/REQUIREMENTS_TRACEABILITY.md) · [Handoff Gate 05](integration/GATE05_HANDOFF.md)

## Gate 05 — End-to-End Business Integration

- **Objective.** Membuktikan alur bisnis lintas modul dari landing sampai tindak lanjut merchant dan monitoring admin.
- **Scope.** Registrasi tenant, onboarding Free, paket simulasi, pengaturan profil/menu, titik akses, feedback dine-in dan takeaway, inbox, analitik, serta suspend/deaktivasi. Referensi INT-01–08 dan T-01–19.
- **Acceptance criteria.** Data yang sama terbaca sepanjang alur. Receipt cocok dengan inbox dan agregat. Paket sukses mengubah entitlement, sedangkan pending/gagal/batal mengikuti aturan yang disepakati. Tenant kedua terisolasi. Titik nonaktif dan bisnis suspended menolak feedback baru. Catat cakupan yang benar-benar dijalankan.
- **Deliverables.** Skenario E2E lintas modul, hasil serta bukti browser/database, dan daftar dependency bisnis yang diselesaikan atau dibawa ke QA.
- **Dependencies.** Gate 04 PASS, review PM atas handoff, lingkungan uji terisolasi, dan keputusan aturan bisnis yang masih terbuka.
- **Evidence.** PASS untuk integrasi bisnis MVP di Supabase lokal. 11/11 tes persisten dan 29/29 regresi fixture M01 lulus. Commit Gate 05 `5058a4fe46d1ec6c4383eb0f3b455bb7970062a6`. [Laporan Gate 05](integration/GATE05_REPORT.md) · [Bukti E2E dan database](integration/END_TO_END_TEST_RESULTS.md) · [Handoff Gate 06](integration/GATE06_HANDOFF.md)

## Gate 06 — Quality Assurance & Security

- **Objective.** Menutup risiko kualitas dan keamanan yang menghalangi deployment.
- **Scope.** Clean install/build, regresi, responsivitas, keyboard/kontras/fokus, error dan retry, validasi input, isolasi dua tenant, otorisasi role, rate limit, secret scan, dan log yang aman. Referensi NFR-01–10, T-21–23 dan MASTER-PRD §19.
- **Acceptance criteria.** Pengecekan P0 lulus atau terselesaikan sebelum deployment. Build lokal dapat diulang. Bukti membedakan fixture, Supabase uji, dan batas browser/perangkat. Peninjauan keamanan mencatat risiko tersisa dan pemiliknya.
- **Deliverables.** Laporan QA/security, matriks hasil uji, bukti regresi dan aksesibilitas, serta daftar isu berprioritas.
- **Dependencies.** Gate 05 diterima, data sintetis, role uji dan lingkungan yang dapat diulang.
- **Evidence.** PASS lokal. M04 tersinkron, 18/18 tes persisten, 29/29 fixture, 3/3 unit, clean migration, QR software decoding dan production build/start lulus. Semgrep, Gitleaks dan npm audit tidak menemukan blocker. Commit integrasi M04 `2e8e975` dan commit Gate 06 `2b81f0a`. [Checkpoint M04](integration/GATE05_1_M04_SYNC_REPORT.md) · [Laporan Gate 06](integration/GATE06_REPORT.md) · [Hasil uji](integration/RELEASE_TEST_RESULTS.md) · [Audit keamanan](integration/SECURITY_AUDIT_REPORT.md)

## Gate 07 — Production Deployment

- **Objective.** Menjalankan build yang disetujui di Vercel dengan backend produksi dan origin HTTPS stabil.
- **Scope.** Konfigurasi Supabase/Vercel, environment variables, migrasi sesuai persetujuan, Auth callback dan email, domain stabil, smoke test serta prosedur rollback. Referensi MASTER-PRD §22.
- **Acceptance criteria.** PM mengotorisasi deployment. HTTPS, route publik, login/redirect, akses privat, database persisten, dan receipt berfungsi pada environment yang ditetapkan. Bukti deployment dan smoke dapat ditelusuri ke commit dan environment. Prosedur rollback tercatat.
- **Deliverables.** URL dan commit deployment, catatan migrasi, panduan environment, hasil smoke, dan runbook rollback.
- **Dependencies.** Gate 06 diterima, akses yang disetujui ke Supabase/Vercel, domain, dan persetujuan migrasi/deployment.
- **Evidence.** Build produksi dan smoke lokal terbukti pada Gate 06. Bukti Cloud dan HTTPS publik menjadi syarat penyelesaian Gate 07. [Runbook deployment](integration/DEPLOYMENT_RUNBOOK.md) · [Handoff Gate 07](integration/GATE07_HANDOFF.md)

## Gate 08 — Physical NFC & QR Integration

- **Objective.** Membuktikan kartu/tag NFC dan QR fisik membuka titik TapReview yang sama pada ponsel.
- **Scope.** Pemilihan jalur TapsHere atau tag NDEF yang disetujui, QR cetak, tap/scan pada ponsel, fallback kamera, submit dari perangkat, receipt dan inbox. Referensi ADM-06–08, INT-10 dan T-24.
- **Acceptance criteria.** Tap dan scan berakhir di URL HTTPS `/f/[token]` yang identik untuk titik yang sama. Form publik memuat tenant dan tipe yang sesuai. Kiriman tersimpan dan cocok dengan inbox. Tautan yang dinonaktifkan ditolak dan histori dipertahankan.
- **Deliverables.** Bukti perangkat dan media, hasil tap/scan dan fallback, waktu uji, status token, serta panduan konfigurasi tanpa kredensial.
- **Dependencies.** Origin HTTPS stabil dari Gate 07, titik uji, ponsel kompatibel, perangkat NFC/QR, persetujuan perubahan perangkat dan keputusan PM mengenai bukti ADM-07.
- **Evidence.** Gate 04 membuktikan QR hasil encoder dan URL yang sama secara software. Bukti ponsel fisik masih menunggu. [Kontrak perangkat](integration/NFC-QR-CONTRACT.md) · [Bukti software Gate 04](integration/GATE04_REPORT.md)

## Gate 09 — Final Release & Documentation

- **Objective.** Menutup rilis dengan bukti penerimaan yang dapat diulang dan panduan yang bisa digunakan tim.
- **Scope.** Checklist Definition of Done, catatan rilis, panduan setup/deploy/operasional, handoff pemilik modul, dokumentasi NFC/QR, bukti demo, dan known issues. Referensi MASTER-PRD §§22–24.
- **Acceptance criteria.** PM meninjau seluruh gate sebelumnya. Rilis dapat ditelusuri ke commit, deploy, migration, hasil E2E dan bukti perangkat. Tim dapat menjalankan panduan tanpa memerlukan kredensial dari repo. Isu tersisa mempunyai pemilik dan tindak lanjut.
- **Deliverables.** Laporan rilis final, satu paket dokumentasi dan bukti, catatan perubahan, runbook, serta handoff tim.
- **Dependencies.** Gate 01–08 diterima, URL dan commit rilis, serta persetujuan PM atas dokumentasi.
- **Evidence.** Belum ada bukti penerimaan final. Bukti dari gate sebelumnya menjadi masukan laporan rilis.
