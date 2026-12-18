# Gate 04 · Known issues

- Integration Roadmap resmi sembilan gate tidak ditemukan dalam workspace proyek, snapshot backup yang terindeks, atau pohon branch Git lokal. Persentase memerlukan lokasi artefak resmi. Tidak dibuat roadmap pengganti.
- DB uji Supabase berada di mesin lokal. Konfirmasi email, kebijakan SMTP, origin HTTPS, deployment, tap NFC, scan QR dari ponsel, dan aktivasi kartu vendor belum diuji di Gate 04.
- Monitoring admin menampilkan hingga 100 titik, langganan dan transaksi terbaru per daftar. Paginasi/filter administrasi skala besar dapat diambil pada tahap hardening.
- Overview dan analitik bisnis mendukung 7/30 hari serta semua waktu untuk agregat dasar dan breakdown berhak. Analitik waktu granular, konfigurasi kuesioner, ekspor CSV, statistik inventaris, dan audit UI lengkap masih di luar bukti gate ini.
- Simulasi pembayaran dijalankan dengan flag server pada environment uji. Receipt pending dapat ditinjau pada riwayat. Penyelesaian pending lewat UI khusus belum tersedia. Kontak dan kebijakan legal lokal memiliki fallback informatif sampai tim menetapkan konten resmi.
