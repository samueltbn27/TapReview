# Backlog implementasi setelah Gate 02

**Status** Untuk keputusan PM. Gate 02 berakhir pada review kontrak, dengan target implementasi pertama di lingkungan uji. Tidak ada item integrasi backend atau konsolidasi yang dinyatakan selesai oleh dokumen ini.

| Urutan | Item dan pemilik koordinasi | Deliverable dan bukti | Traceability MASTER-PRD |
|---|---|---|---|
| 1 · P0 | M03 dan PM mengonfirmasi source/ERD | Pilih source runnable yang diverifikasi atau setujui kontrak ERD sebagai fondasi baru di aplikasi existing. Siapkan environment uji dan dua tenant sintetis. | BE-01, BE-08, T-22/T-23 |
| 2 · P0 | Auth/DB lokal M03 | Migration dan seed berversi, login/register/logout, owner–bisnis dan Free idempoten, role admin tepercaya, grants/RLS dan guard yang dapat diuji. | BE-01–05, BR-14, T-02–04, T-15 |
| 3 · P0 | Paket dan titik minimal M04/M05/M03 | Katalog server dan quota atomik, satu titik Free nyata, rute pengelolaan dalam dashboard, resolver aktif dengan menu/aspek. | WEB-06/07, ADM-05/06/08, BR-09/10, T-05–07, T-11 |
| 4 · P0 | Sambungan form M01/M03 | Ganti transport mock dengan handler nyata di jalur uji, implementasikan transaksi/receipt dan limiter silang instance. Pertahankan form, retry, pesan Indonesia dan Google Review lintas skor. | CUS-01–08, BE-06/07, T-06–11/T-22 |
| 5 · P0 | Inbox/analitik awal M02 dan admin minimum M05 | Merchant yang benar dapat membaca kiriman, admin melihat sumber yang sama, suspend mencabut kelayakan titik, histori nama menu tetap. Buktikan satu alur Free di satu DB. | BUS-01–06, ADM-01–05/08, T-12–14, T-19 |
| 6 · P0 | Port landing, checkout, dan UI modul tersisa | Integrasikan source M02/M04/M05 selektif; satu root layout, satu lockfile, guard bersama. Simulasi Pro/Business mengaktifkan paket hanya pada lingkungan uji dan batas paket langsung berubah. | WEB-01–07, BUS-09, ADM-02/04/05, T-01, T-16/17, T-21/23 |
| 7 · P0 | QA integrated dan perangkat M01/M04/M05 | Build bersih dan staging HTTPS setelah izin. Bukti tap TapsHere dan scan QR, kedua tipe kunjungan, submit dari ponsel, inbox, penolakan setelah nonaktif, fallback QR independen. | ADM-06–08, CUS-01–08, BR-15, T-06–08/T-11–12/T-24 |
| Lanjutan | PM dan pemilik modul | Tentukan downgrade/expiry, audit lanjutan, pelacakan klik review, dan readiness komersial saat P0 terverifikasi. | BR-11, ADM-09/10, CUS-09, T-18 |

### Gate implementasi pertama yang diusulkan

Gunakan satu clone, satu build dan satu database uji. Lulus bila merchant memperoleh Free, bisa membuat satu titik saja, pelanggan bisa membuka form dan menghasilkan satu receipt yang terkait tepat ke tenant uji, serta inbox dan ringkasan admin menunjukkan data yang sama. Tes guest dan dua tenant, submit paralel, serta nonaktifkan titik dijalankan terhadap penyimpanan nyata. Pengujian fisik dan deployment mengikuti izin terpisah. [Kontrak data](DATABASE-CONTRACT.md) · [Kontrak Auth/RLS](AUTH-RLS-MATRIX.md)
