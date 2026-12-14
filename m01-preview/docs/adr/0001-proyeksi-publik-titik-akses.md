# Proyeksi publik titik akses untuk formulir pelanggan

**Status** Diusulkan oleh M01 pada 14 Desember 2026, menunggu review M03 dan M05.

MASTER-PRD menetapkan endpoint GET untuk titik akses, sementara bentuk JSON masih perlu disepakati agar M01, M03, dan M05 dapat mengembangkan modul secara paralel. M01 mengusulkan satu respons `{ data: { business, accessPoint, aspects, menus } }` yang memuat identitas publik, tipe kunjungan, aspek aktif yang sudah diurutkan, dan menu aktif untuk bisnis yang ditentukan oleh token. Satu respons mengurangi permintaan awal pelanggan dan memungkinkan backend menetapkan konteks bisnis yang sama untuk seluruh data formulir.

Mengambil identitas, aspek, dan menu melalui permintaan terpisah memudahkan pembaruan tiap daftar secara independen, tetapi menambah permintaan awal serta penanganan ketika hanya sebagian data berhasil dimuat. Pada bentuk yang diusulkan, endpoint GET hanya menyiapkan formulir. Endpoint POST tetap memverifikasi status titik serta kepemilikan aspek dan menu saat pelanggan mengirim feedback, karena konfigurasi dapat berubah sejak formulir dibuka.

Lima cek kontrak sudah berjalan pada mock lokal. M03 perlu mencocokkan proyeksi dengan sumber data backend, dan M05 perlu mengonfirmasi pemetaan token, tipe kunjungan, serta perilaku penonaktifan titik. [Kontrak dan cara verifikasi](../../README.md#draf-kontrak-get-titik-akses)
