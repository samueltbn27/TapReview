# Hasil QA M01

## Polesan bintang, pilihan menu, dan halaman terima kasih

Build produksi lokal, lint, dan typecheck lulus. Playwright lulus **29 dari 29 tes dalam 11,8 detik**, termasuk lima cek kontrak GET. Uji browser mencakup perubahan nilai dengan keyboard, jumlah bintang terisi, deskripsi skor, pilihan menu melalui sentuhan, rating menu yang muncul dan hilang saat pilihan diubah, validasi, retry, serta tautan Google Review opsional pada skor 1 dan 5.

Checkbox menu dan radio rating memenuhi area sentuh minimal 44 × 44 px pada lebar 320, 390, 768, 1024, dan 1440 px. Pada 390 × 844 px, semua rating pengalaman dine-in dan tombol Lanjutkan terlihat di layar awal. Pada 320 × 640 px, tombol Lanjutkan terlihat dan fokus validasi berada di atas toolbar. Pengujian memakai Chrome dan fixture lokal.

Tampilan terbaru meliputi [bintang dan rating terpilih](13-rating-terpilih-390.png), [pilihan serta rating menu](06-menu-390.png), dan [halaman terima kasih](07-terima-kasih-390.png).

## Pengukuran desain awal 16 Desember 2026

Formulir lokal diuji pada build produksi dengan fixture, macOS, Node 24, dan Chrome 159. Lint, typecheck, build, dan **29 dari 29 tes Playwright** lulus. Suite mencakup 5 cek kontrak GET, dine-in, takeaway, menu ganda atau lewati menu, validasi, klik ganda, retry dengan kunci awal, dan tombol Google Review untuk skor 1 dan 5.

Pada lebar 320, 390, 768, 1024, dan 1440 px, browser memverifikasi tiga langkah tanpa scroll horizontal, target rating minimal 44 × 44 px, serta penempatan label panjang untuk bisnis, titik akses, aspek, dan menu. Pemeriksaan axe pada langkah Pengalaman lulus di kelima lebar. Chrome juga menguji navigasi keyboard, emulasi sentuhan, fokus rating yang tidak tertutup toolbar, dan posisi tombol saat kolom saran fokus.

| Viewport | Scroll sebelum | Scroll sesudah | Tangkapan layar |
|---|---:|---:|---|
| 320 × 640 px | 312 px | 236 px | [Sebelum](sebelum-320.png) · [Sesudah](11-tombol-mobile-320.png) |
| 390 × 844 px | 0 px | 0 px | [Sebelum](sebelum-390.png) · [Sesudah](02-pengalaman-390.png) |
| 430 × 932 px | 0 px | 0 px | Diukur pada fixture dine-in |
| 1440 × 990 px | — | — | [Sebelum](sebelum-1440.png) · [Sesudah](05-pengalaman-1440.png) |

Scroll diukur pada langkah Pengalaman sebelum rating dipilih. Pembanding berasal dari pengukuran fixture pada 14 Desember. Tombol Lanjutkan terlihat dari layar awal pada 320 × 640 px. Pada 390 × 844 px, seluruh rating dine-in dan tombol terlihat dari layar awal.

Tangkapan layar tambahan pada 390 px meliputi [rating terpilih](13-rating-terpilih-390.png), [menu terpilih](06-menu-390.png), dan [kolom saran](14-saran-390.png). Pengujian pada HP fisik, VoiceOver, dan endpoint Supabase tim masih menunggu perangkat atau integrasi.

## Baseline QA 14 Desember 2026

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

### Riwayat scroll sebelum pembaruan desain

Pengukuran menggunakan Chrome headless dengan emulasi sentuhan, fixture dine-in, dan build production lokal. Angka adalah tinggi dokumen dikurangi tinggi viewport pada langkah **Pengalaman** sebelum skor diisi.

| Viewport | Sebelum | Sesudah |
|---|---:|---:|
| 320 × 640 px | 624 px | 312 px |
| 390 × 844 px | 398 px | 0 px |
| 430 × 932 px | 325 px | 0 px |

Pada 320 × 640 px, tombol Lanjutkan terlihat sejak awal. Tes browser juga memastikan rating wajib yang belum diisi mendapat fokus dan terlihat di atas toolbar. Target rating minimal 44 × 44 px tetap lulus pada lima lebar viewport PRD.

## Screenshot terbaru

- Pengalaman [320 px](01-pengalaman-320.png), [390 px](02-pengalaman-390.png), [768 px](03-pengalaman-768.png), [1024 px](04-pengalaman-1024.png), [1440 px](05-pengalaman-1440.png)
- [Pemilihan menu](06-menu-390.png)
- [Halaman terima kasih](07-terima-kasih-390.png)
- [Tautan tidak tersedia](08-tautan-tidak-tersedia.png)
- [Retry setelah respons terputus](09-pengiriman-perlu-retry.png)
- [Tampilan pelanggan 390 px](10-tampilan-pelanggan-390.png) menggunakan simulasi bentuk respons produksi.
- [Layar awal 320 × 640 px dengan tombol Lanjutkan](11-tombol-mobile-320.png)
- [Nama dan logo bisnis dari respons simulasi pada 390 px](12-logo-bisnis-390.png)
- [Rating terpilih](13-rating-terpilih-390.png) dan [kolom saran](14-saran-390.png)
