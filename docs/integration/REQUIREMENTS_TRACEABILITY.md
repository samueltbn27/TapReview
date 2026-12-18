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
