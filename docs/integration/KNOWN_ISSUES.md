# Gate 04 · Known issues

- Integration Roadmap resmi sembilan gate tidak ditemukan dalam workspace proyek, snapshot backup yang terindeks, atau pohon branch Git lokal. Persentase memerlukan lokasi artefak resmi. Tidak dibuat roadmap pengganti.
- DB uji Supabase berada di mesin lokal. Konfirmasi email, kebijakan SMTP, origin HTTPS, deployment, tap NFC, scan QR dari ponsel, dan aktivasi kartu vendor belum diuji di Gate 04.
- Monitoring admin menampilkan hingga 100 titik, langganan dan transaksi terbaru per daftar. Paginasi/filter administrasi skala besar dapat diambil pada tahap hardening.
- Overview dan analitik bisnis mendukung 7/30 hari serta semua waktu untuk agregat dasar dan breakdown berhak. Analitik waktu granular, konfigurasi kuesioner, ekspor CSV, statistik inventaris, dan audit UI lengkap masih di luar bukti gate ini.
- Simulasi pembayaran dijalankan dengan flag server pada environment uji. Receipt pending dapat ditinjau pada riwayat. Penyelesaian pending lewat UI khusus belum tersedia. Kontak dan kebijakan legal lokal memiliki fallback informatif sampai tim menetapkan konten resmi.

## Gate 05 · Batas verifikasi dan pekerjaan berikutnya

- Roadmap sudah tersedia dalam repo. Pending kini bisa diselesaikan pada receipt merchant dan paket berbayar bisa diturunkan ke Free. Temuan Gate 04 di bagian atas merupakan catatan historis.
- Stack ini menjalankan Supabase lokal dan checkout simulasi. SMTP, URL callback staging, akses browser ponsel ke origin HTTPS, dan kebijakan provisioning produksi tetap perlu diverifikasi sebelum rilis.
- Batas hasil monitoring admin masih 100 baris terbaru per daftar. Untuk langganan dan transaksi, filter bisnis diterapkan di server sebelum batas hasil agar histori tenant tersebut tetap dapat dicari. Konfigurasi aspek, CSV, dan analitik lebih granular mengikuti prioritas P1, serta belum dipakai sebagai persyaratan kelulusan MVP pada gate ini.
- Verifikasi fisik dan setting TapsHere berada di Gate 08. Perubahan produksi berada di Gate 07. Peninjauan keamanan menyeluruh berada di Gate 06.
