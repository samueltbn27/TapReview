# Gate 02 · Workspace Recovery & Contract Freeze

**Overall verdict — PASS untuk Gate 02.** Clone dan pemulihan M01 terverifikasi. Kontrak siap direview oleh Project Manager dan pemilik modul. Backend persisten, port fitur donor, staging, deployment, dan perangkat merupakan pekerjaan gate berikutnya.

**Tanggal** 18 Desember 2026 WIB. Acuan [MASTER-PRD](../../../TapReview-Dokumen-Tim/MASTER-PRD.md), [audit Gate 01](../../../AUDIT-ITERASI-01.md), PRD dan ADR lintas modul, serta panduan M01. Bukti pengujian di bawah berasal dari Gate 02 kecuali jika disebut historis.

## Workspace recovery dan integration baseline

- Workspace asal tetap dapat digunakan. Backup memuat **26.606 file, 2.293 direktori dan 26 symbolic link**. Inventaris per file, jumlah byte, SHA-256, dan target symlink cocok pada asal dan salinan. [Recovery dan verifikasi checksum](WORKSPACE-RECOVERY.md)
- Clone resmi berada di `TapReview/integration-workspace/` pada branch lokal `integration/tapreview-mvp`, HEAD dan `origin/main` sama dengan `97a9276512b9666be169c7cd691684195db4db89`. **18 file berbeda** dari audit dan **5 gambar tambahan** dipulihkan. Isi `AGENTS.md` yang dibawa identik dengan donor M02. `package.json` dan npm lockfile tetap sama dengan baseline Git.
- Satu target aplikasi berada di `m01-preview/`. M01 mempertahankan UI dan Bahasa Indonesia, M02 menjadi shell merchant, M03 memiliki sesi dan akses data REST, M04 memiliki landing/paket, M05 memiliki titik akses/QR dan admin. Benturan halaman utama, dashboard, form, dan resolver sudah diberi satu pemilik per URL di dokumen. Porting masih tercatat sebagai pekerjaan berikutnya. [Arsitektur](ARCHITECTURE-BASELINE.md) · [Kepemilikan rute](ROUTE-OWNERSHIP.md) · [Peta migrasi](MODULE-MIGRATION-MAP.md)

## M03 availability dan contract freeze

ERD M03 adalah artefak yang tersedia untuk review. Pemeriksaan workspace, dokumen tim, dan lima ref Git lokal tidak menemukan migration SQL, schema Supabase runnable, package Supabase Auth, API M03 persisten, atau policy RLS yang dapat diuji. Status ini berlaku untuk source yang tersedia, sehingga keberadaan source di luar cakupan masih perlu dikonfirmasi pemilik M03. [Kontrak database](DATABASE-CONTRACT.md) · [Matriks Auth dan RLS](AUTH-RLS-MATRIX.md)

| Keputusan | Bentuk dan bukti |
|---|---|
| GET publik | Respons bertingkat `business`, `accessPoint`, `aspects`, dan `menus`. Aspek/menu memakai UUID. Token URL adalah identitas publik titik, sedangkan label dan tipe ditampilkan. Parser Zod sekarang mewajibkan `googleReviewUrl: string \| null`; cek kontrak membedakan null dan field hilang. |
| POST publik | Server menyelesaikan bisnis, titik, dan tipe dari token. Usulan transaksi menyimpan satu feedback dan detail/snapshot sekaligus. Untuk titik aktif, replay identik memakai receipt asli dengan 200, isi berbeda 409, kiriman baru 201. Titik nonaktif atau bisnis suspended memberi 404. Google Review tetap opsional lintas skor. |
| Auth, RLS, entitlement | Supabase Auth dengan role merchant/admin yang divalidasi server. Pelanggan memakai form tanpa akun. Entitlement datang dari satu layanan server dengan Free 1, Pro 10, Business 30 titik aktif. Rancangan menyertakan batas tenant, grants/RLS, dan transaksi kuota untuk review. |
| NFC dan QR | Target akhir `https://<deployment-domain>/f/<access-token>`. QR langsung dari TapReview dapat menjadi cadangan. Redirect TapsHere dipakai bila kartu mendukung target TapReview dan membuka titik yang sama. Perangkat maupun akun vendor belum diuji. |

[Kontrak GET/POST](API-CONTRACT.md) · [Kontrak NFC/QR dan T-24](NFC-QR-CONTRACT.md)

## Actual test results

Node 24.21.0, npm 11.19.0, Next 16.5.0, React 19.3.0, Zod 4.6.7, serta Playwright 1.63.0 dengan Chrome lokal.

| Pemeriksaan | Hasil aktual |
|---|---|
| Instalasi dari lockfile | **PASS** `npm ci --ignore-scripts --no-audit --no-fund` di clone dengan akses registry. Percobaan offline sebelumnya kekurangan paket Geist. SHA-256 lockfile tetap sama. |
| Build, tipe, lint | **PASS** `npm run build`, `npm run typecheck`, dan `npm run lint`. |
| Regresi M01 | **PASS 29/29 Playwright dalam 21,7 detik**, termasuk lima skenario kontrak GET. Tes dijalankan dari salinan build recovered branch untuk mempertahankan screenshot asli. Data berasal dari fixture. |
| Tooling | GitHub MCP dan Context7 merespons. Supabase CLI **3.7.0** dan Vercel CLI **69.5.0** berjalan dari instalasi npm sementara dengan telemetry dinonaktifkan. Executable global, MCP Supabase/Vercel dan agent-browser belum tersedia. Docker CLI ada, daemon belum aktif. |
| Git, database, dan perangkat | HEAD tetap di commit baseline. Seluruh perubahan Gate 02 lokal. Uji Supabase, merge modul, deployment, scan dan tap fisik masih menunggu iterasi berikutnya. |

Perbandingan lockfile donor M04 menemukan 73 entri native opsional tanpa versi. npm membaca entri tersebut sebagai versi kosong, konsisten dengan `Invalid Version` yang direproduksi di Gate 01. Clone mempertahankan lockfile M01 sebagai satu baseline. [Toolchain dan environment](ARCHITECTURE-BASELINE.md)

## Remaining blockers dan keputusan PM

1. **Fondasi M03 dan lingkungan uji.** Konfirmasi apakah pemilik M03 memiliki source runnable untuk diserahkan. Jika ERD adalah artefak terakhir, review kontrak DB/Auth/RLS sebagai dasar migration lokal. Pilih runtime container lokal yang aktif atau Supabase project uji yang sudah disetujui tim dan terisolasi dari production.
2. **Konfirmasi kebijakan lintas modul.** Review prioritas status aktif saat replay, perilaku kedaluwarsa/pemulihan ke Free, minimum audit untuk suspend, dan pembagian fitur tindak lanjut dasar dengan fitur berbayar. Review wire contract privat saat porting domain masing-masing.
3. **Bukti perangkat dan staging.** Tentukan apakah redirect TapsHere memenuhi ADM-07 atau demo juga membutuhkan satu tag NDEF yang ditulis langsung. Setujui origin HTTPS staging sebelum uji perangkat dan verifikasi apakah QR bawaan mengikuti pengaturan target.

## Recommended next iteration

Usulan Gate 03 adalah **fondasi M03 dan satu alur Free di database uji** setelah review PM. Ukur satu onboarding merchant, dua tenant untuk pembuktian isolasi, satu menu dan titik Free, satu submit persisten, serta receipt yang cocok dengan inbox dan data admin. Gate implementasi berikutnya juga harus membuktikan limit titik dan submit idempoten pada permintaan paralel. [Backlog dan pengujian penerimaan](IMPLEMENTATION-BACKLOG.md)
