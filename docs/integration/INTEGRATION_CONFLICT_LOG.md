# Gate 04 · Integration conflict log

| Konflik aktual | Keputusan |
|---|---|
| Root dan dashboard donor saling menempati URL yang sama. M05 juga punya stub form publik. | M04 memiliki root, M02 menyediakan shell merchant, M04/M05 mengisi rute di dalamnya, M01 memiliki form, dan Gate 03 memiliki resolver serta submit. |
| M02 memakai fixture, M04 punya daftar paket statis dan alur transaksi preview, M05 punya cookie demo serta store in-memory. | Runtime konsolidasi memakai Supabase untuk identitas, data, transaksi dan kuota. Ilustrasi pemasaran tetap berlabel contoh, dan fixture M01 tetap di jalur tes. |
| Donor M04 memakai Next/lockfile lain. Donor M05 memakai Next, React, Tailwind, eslint dan Vitest dengan versi berbeda. | Pertahankan stack Gate 03. Tambahkan `qrcode` dan tipenya pada npm lockfile yang sama. Playwright bersama menjalankan tes konsolidasi. |
| Komponen tombol donor M04 mengandalkan varian `ghost` dan utilitas yang tidak tersedia di baseline, serta `@apply` dari root CSS donor. | Link CTA memakai gaya marketing terlingkup. Tombol fungsional memakai primitive bersama. Terapkan deklarasi CSS CTA tanpa menyalin Tailwind root kedua. |
| Query katalog mock dan data entitlement berpotensi berbeda antarhalaman. | Landing, estimator, checkout dan API katalog membaca RPC yang sama. Dashboard dan transaksi memakai entitlement PostgreSQL. |
| Focus setelah POST M01 sesekali masih pada elemen lama selama render sukses. | Sinkronkan fokus heading dengan state sukses yang sudah dirender. Assertion dari suite asli dipertahankan. |
| Smoke test admin awal menghitung live region global bawaan Next sebagai alert gagal. | Periksa alert di area utama halaman dan verifikasi HTTP 200 pada endpoint admin bersesuaian. |
