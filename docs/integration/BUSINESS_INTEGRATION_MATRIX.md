# Gate 05 · Business integration matrix

Acuan MASTER-PRD §§7, 9–16 dan 20 serta PRD Integrasi INT-01–08. Alur wajib memakai Supabase persisten. Merchant dan admin memakai Supabase Auth. Pelanggan membuka titik akses sebagai guest.

| Alur bisnis | Jalur aplikasi dan sumber data | Bukti penerimaan |
| --- | --- | --- |
| Merchant baru | Landing → registrasi → dashboard. Onboarding membuat profil, bisnis, Free, dan aspek default dalam transaksi. | T-01/02/15. SQL membuktikan satu paket aktif dan nol transaksi pembayaran. Logout diikuti penolakan API privat 401 dan login membuka inbox kembali. |
| Profil dan menu | Profil, tambah/edit/arsip menu di dashboard. Resolver membaca identitas serta menu aktif dari tenant yang sama. | T-06/07/13. Nama baru dan link Google terlihat pada data publik. Menu arsip hilang dari form baru dan nama aslinya tetap pada detail histori. |
| Titik akses | Dashboard merchant, REST owner dan RPC PostgreSQL. URL titik tetap saat label atau tipe berubah dan menjadi sumber QR. | T-05–07/11/18/19. Kuota 1/10/30, reaktivasi ditolak pada batas Free, edit token stabil, suspend dan deaktivasi menolak GET/POST. Uji fisik berada di Gate 08. |
| Feedback pelanggan | Form publik → rating keseluruhan, aspek, menu dan komentar → transaksi PostgreSQL → receipt. | T-06–11. Dine-in 5 dan takeaway 1 via Chrome. Dua menu pada setiap kiriman, komentar ada/kosong. Respons pertama sengaja terputus setelah commit, lalu kiriman identik memperoleh receipt awal pada HTTP 200. |
| Inbox dan analitik | Inbox memakai rating snapshot. SQL menghitung jumlah dan rata-rata per keseluruhan, aspek, menu, serta tambahan per kunjungan/titik untuk Business. | T-12–14. Perubahan status new → reviewed → resolved dibuktikan lewat API dan SQL. Dataset dua feedback menghasilkan overall 3, menu 4 dan 1,5. Menu tanpa rating serta periode kosong menghasilkan rata-rata null. Free mendapat ringkasan. Pro mendapat aspek/menu. Business mendapat breakdown tambahan. |
| Paket dan siklus langganan | Katalog Supabase, checkout, receipt dan riwayat. Pending diselesaikan lewat transaksi dan referensi yang sama. Downgrade ke Free tidak membutuhkan pembayaran. | T-15–18. Harga 0/29.000/79.000. Pending/gagal/batal mempertahankan paket aktif. Sukses Pro/Business, replay, penolakan downgrade over-limit, perpindahan Business → Pro → Free, dan expiry kembali ke Free. |
| Portal admin | Monitoring memakai katalog dan status server yang sama. Admin dapat menangguhkan atau mengaktifkan bisnis dan menonaktifkan titik. | T-03/04/19. Admin valid menjalankan aksi dari browser. Akses merchant tidak sah ditolak. Aksi admin tercatat di audit. |
| Ketahanan data | Aplikasi Next.js dihentikan dan dimulai ulang, dengan PostgreSQL tetap berjalan. | T-10/12. Status dan riwayat simulasi, paket efektif, dan daftar umpan balik sama sebelum dan sesudah restart. Tes Gate 03 juga mengulang POST dari proses baru dan mencocokkan receipt. |

## Business rules

| ID | Verifikasi |
| --- | --- |
| BR-01 | Form guest berfungsi hanya untuk akses yang tersedia. GET dan POST menolak titik nonaktif maupun bisnis suspended. |
| BR-02–05 | Skala 1–5, aspek wajib sesuai tipe, menu opsional dan harus aktif, batas 1.000 karakter setelah trim. Suite menguji payload tidak valid dan kegagalan detail atomik. |
| BR-06 | Link Google Review yang sama terlihat sesudah receipt untuk skor 1 serta 5. Browser tetap di form TapReview ketika link tampil. |
| BR-07 | Merchant mengubah status tindak lanjut, dan SQL membuktikan skor tetap 5 pada feedback yang diselesaikan. |
| BR-08 | Agregat memakai rating masing-masing tabel dan jumlah sampel. Periode kosong dan menu tanpa rating memiliki rata-rata null. |
| BR-09–10 | Satu langganan efektif dan kuota 1/10/30. Permintaan paralel tepat di batas serta balapan downgrade dengan pembuatan titik tidak melampaui limit. |
| BR-11 | Downgrade eksplisit ditolak jika titik aktif melebihi paket tujuan. Merchant dapat menonaktifkan titik sebelum mencoba lagi. Histori feedback tetap ada. |
| BR-12–13 | Onboarding Free tanpa pembayaran. Pending/gagal/batal mempertahankan paket aktif. Aktivasi berbayar berjalan melalui simulasi yang dibatasi server. |
| BR-14 | Role dan tenant diverifikasi di route handler, RLS, dan RPC. PATCH langganan, histori, QR, dan analitik tenant lain ditolak. |
| BR-15 | QR berisi URL publik dengan token opaque yang stabil. Uji media NFC fisik menunggu tahap perangkat. |
| BR-16 | Data ilustratif tetap di landing. Flag simulasi mencirikan transaksi sintetis dan admin menampilkannya sebagai simulasi. |

[Traceability requirement](REQUIREMENTS_TRACEABILITY.md) · [Skenario Chrome Gate 05](../../m01-preview/persistent-tests/journeys.spec.ts)
