# Gate 04 · Requirements traceability

Acuan MASTER-PRD §10 dan §12–16, PRD Integrasi INT-01–10, serta kontrak Gate 02. Status di bawah berlaku pada implementasi dan bukti lokal.

| Requirement | Implementasi | Bukti atau batas |
|---|---|---|
| CUS-01–08, INT-06/08 | Form M01 dan endpoint persisten Gate 03 | Regresi T-06–11, T-21–22. Fokus heading sukses diuji lagi. |
| BE-01–08, INT-02 | Migration berversi, SSR Auth, query RLS, role check di server dan validasi RPC | T-02–05, T-09–11, T-19, T-22. Merchant lain mendapat 403 untuk mutasi titik. QR tenant lain memberi 404. |
| BUS-01–06, BUS-09, INT-04/07 | Overview, inbox terfilter dan berpaginasi, status follow-up, menu CRUD dengan arsip, profil, analitik dan slot M04/M05 | T-12–14. Profil dan Google Review terproyeksi, menu arsip hilang dari resolver dan nama snapshot tetap terlihat. Free melihat agregat dasar. Pro melihat aspek dan menu. Rata-rata untuk menu tanpa sampel adalah null. |
| WEB-01–07, INT-01/03 | Landing donor penuh, anchor, katalog bersama, simpan pilihan paket saat login, checkout simulasi, receipt dan status langganan | T-01, T-15–17. Harga katalog di landing. Simulasi pending/gagal/batal mempertahankan Free, sukses browser mengaktifkan Pro. |
| ADM-01–06/08, INT-05 | Portal admin, monitoring bisnis/plan/titik, suspend, deaktivasi dan QR dari URL kanonis | T-03, T-05–07, T-11, T-19. PNG yang diunduh sama dengan hasil encoder URL titik. Edit tipe mempertahankan token. Suspend dan deaktivasi memblokir resolve. |
| WEB-10, INT-09 | Satu root build, lint, typecheck dan suite yang bisa diulang | Lihat [hasil verifikasi](TEST_RESULTS.md). |
| ADM-07, INT-10, T-24 | Target NFC sama dengan URL QR | Uji perangkat fisik, konfigurasi vendor dan origin HTTPS menunggu gate yang berwenang. |
| CUS-09, BUS-07/08/10, WEB-08/09, ADM-09/10 | Fondasi kontrak Gate 02–03 tetap tersedia | Fitur lanjutan mengikuti roadmap resmi dan [handoff](GATE05_HANDOFF.md). |

## Gate 05 · Integrasi bisnis end-to-end

| Requirement | Bukti persisten Gate 05 |
| --- | --- |
| INT-01–02, BE-02–05, T-01–04 | Navigasi landing/registrasi/dashboard, lifecycle sesi, dua tenant dengan penolakan analitik dan mutasi langganan lintas tenant, QR privat, dan akses admin. |
| INT-03, WEB-04–08, BR-09–13, T-05/15–18 | Free tanpa pembayaran, simulasi pending sampai terminal pada referensi yang sama, Pro dan Business lewat checkout, kuota 1/10/30, downgrade dan expiry. |
| INT-04, BUS-04/05, CUS-01/03/04, T-06/07/13 | Profil baru dan URL ulasan tampil pada resolver. Daftar menu tenant terkini dan snapshot tetap konsisten. |
| INT-05, ADM-02–06/08, T-05/11/19 | Titik dikelola merchant, status admin memengaruhi akses publik, dan aksi admin tercatat. Kesamaan URL NFC/QR dibuktikan secara software oleh regresi Gate 04. |
| INT-06/08, CUS-01–08, BE-06, T-06–11 | Submit dua tipe dan dua menu pada tiap kiriman. Respons hilang pertama tetap menghasilkan satu receipt. Google Review tampil pada kedua skor. |
| INT-07, BUS-01–03/06/09, BR-07/08, T-12–14 | Inbox, status tindak lanjut, snapshot, analitik overview/filter dan breakdown server sesuai sampel serta paket. |
| INT-09/10, ADM-07, T-21–24 | Build dan regresi lokal menjadi input Gate 06. Bukti perangkat fisik T-24 menunggu Gate 08. |

[Matriks bisnis Gate 05](BUSINESS_INTEGRATION_MATRIX.md) · [Hasil E2E Gate 05](END_TO_END_TEST_RESULTS.md)
