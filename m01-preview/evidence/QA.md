# Hasil QA M01

Tanggal 14 Desember 2026 WIB. Baseline repositori tim `a83c72e`, ditambah preview lokal tanpa commit. Lingkungan macOS, Node 24, Next.js 16.5.0 production build, Chrome 158.0.8127.108 headless, data fiktif. Pemilik perbaikan UI M01 Muhamad Husni Al Muhjiri.

| PRD | Ekspektasi | Hasil aktual di preview |
|---|---|---|
| CUS-01, T-06/07/11 | Identitas dan tipe sesuai titik. Token invalid, titik nonaktif, dan bisnis suspended ditolak. | PASS. Lima cek kontrak GET memverifikasi proyeksi publik, cache, dan status titik. POST ke titik nonaktif dan bisnis suspended mendapat 404. |
| CUS-02/03, T-06/07/09 | Rating keseluruhan dan setiap aspek aktif 1–5. Takeaway menampilkan kemasan. | PASS. Validasi dan fokus inline teruji, termasuk keyboard. API mock menolak 0, 6, pecahan, dan aspek tenant lain. |
| CUS-04, T-08/09/13 | Beberapa menu dapat dipilih, dinilai, dihapus dari pilihan, atau dilewati. Menu asing dan arsip ditolak. | PASS. Dua rating masuk ke payload. Menu arsip hilang dari daftar. API mock menolak menu asing, arsip, dan duplikat. Katalog kosong dapat dilewati. Histori snapshot perlu uji M02/M03. |
| CUS-05, T-08/09 | Saran opsional, di-trim, maksimal 1.000 karakter. | PASS. Komentar kosong diterima dan spasi tepi dibuang. UI dan API mock menolak 1.001 karakter. |
| CUS-06/07, T-10 | Klik ganda dan retry aman. Status sukses sesudah receipt terkonfirmasi. | PASS pada mock satu proses. Browser mengirim satu POST saat klik ganda. Ketika respons awal hilang setelah HTTP 201, retry memakai payload dan kunci yang sama, mendapat HTTP 200 dan ID yang sama. Payload berbeda dengan kunci lama mendapat 409. |
| CUS-08, T-08 | CTA Google tersedia secara opsional pada skor 1 dan 5 jika URL aman. | PASS. Skor 1 dan 5 memiliki CTA yang sama. URL kosong dan host palsu menghilangkan CTA. Google Place ID pada fixture fiktif. |
| CUS-09 | Catat klik pada CTA review. | BLOCKED. Menunggu kontrak event dari tim. |
| T-21 | Tidak ada overflow, rating dapat digunakan dengan keyboard dan sentuhan, aksesibilitas dasar. | PASS untuk tiga langkah di 320/390/768/1024/1440 px, keyboard desktop, sentuhan dalam emulasi Chrome, dan pemeriksaan axe. VoiceOver dan browser HP fisik belum diuji. |
| T-22, sisi M01 | Penanganan batas permintaan dan data formulir tidak konsisten. | PASS. GET 429 menampilkan pesan batas permintaan dan bisa dimuat ulang. POST 429 mempertahankan isian serta kunci retry. GET dengan ID menu/aspek duplikat dapat dimuat ulang setelah respons diperbaiki. Enforcement rate limit server memerlukan verifikasi M03. |
| T-23 | Lint, typecheck, build, dan alur production lokal. | PASS. Build, lint, dan typecheck berhasil. Seluruh 28 pengujian Playwright lulus dalam 17,5 detik. Lima cek kontrak lulus saat dijalankan terpisah. |
| T-24 | NFC fisik dan QR dunia nyata. | BLOCKED. URL web diuji lewat navigasi langsung; uji fisik menunggu M05 dan perangkat. |

Pada pengukuran lab build sebelum penyesuaian kecil jarak stepper dan outline fokus, halaman dine-in merespons HTTP 200 dan heading formulir terlihat pada 113, 88, dan 89 ms dalam tiga navigasi terpisah di Chrome headless 390 × 844, localhost, tanpa throttling. Pengukuran tersebut memakai waktu navigasi browser sampai heading terlihat. LCP tidak menghasilkan entri dalam pengukuran itu. INP dan Core Web Vitals penggunaan nyata belum diverifikasi.

Smoke test build tanpa fixture juga lulus. Next.js meneruskan GET dan POST ke API simulasi loopback melalui `TAPREVIEW_PUBLIC_API_ORIGIN`. Browser menampilkan identitas dari API, mengirim satu payload, lalu menampilkan halaman terima kasih setelah HTTP 201. Tampilan pelanggan tanpa label **Data uji** terverifikasi. Sambungan Supabase tim tetap memerlukan pengujian saat endpoint bersama tersedia.

Uji profil bisnis menggunakan respons API dan aset yang disimulasikan di Playwright. Perubahan nama dan URL gambar muncul setelah form dimuat ulang. Gambar kosong, format data salah, URL HTTP, dan kegagalan unduh mempertahankan ikon cadangan. Gambar yang valid muat di kartu bisnis 390 px dan request gambar tidak membawa header referrer.

## Scroll pada perangkat mobile

Pengukuran menggunakan Chrome headless dengan emulasi sentuhan, fixture dine-in, dan build production lokal. Angka adalah tinggi dokumen dikurangi tinggi viewport pada langkah **Pengalaman** sebelum skor diisi.

| Viewport | Sebelum | Sesudah |
|---|---:|---:|
| 320 × 640 px | 624 px | 312 px |
| 390 × 844 px | 398 px | 0 px |
| 430 × 932 px | 325 px | 0 px |

Pada 320 × 640 px, tombol Lanjutkan terlihat sejak awal. Tes browser juga memastikan rating wajib yang belum diisi mendapat fokus dan terlihat di atas toolbar. Target rating minimal 44 × 44 px tetap lulus pada lima lebar viewport PRD.

## Screenshot

- Pengalaman [320 px](01-pengalaman-320.png), [390 px](02-pengalaman-390.png), [768 px](03-pengalaman-768.png), [1024 px](04-pengalaman-1024.png), [1440 px](05-pengalaman-1440.png)
- [Pemilihan menu](06-menu-390.png)
- [Halaman terima kasih](07-terima-kasih-390.png)
- [Tautan tidak tersedia](08-tautan-tidak-tersedia.png)
- [Retry setelah respons terputus](09-pengiriman-perlu-retry.png)
- [Tampilan pelanggan 390 px](10-tampilan-pelanggan-390.png) menggunakan simulasi bentuk respons produksi.
- [Layar awal 320 × 640 px dengan tombol Lanjutkan](11-tombol-mobile-320.png)
- [Nama dan logo bisnis dari respons simulasi pada 390 px](12-logo-bisnis-390.png)
