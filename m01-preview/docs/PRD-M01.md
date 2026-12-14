# PRD M01 — Customer Feedback TapReview

**Penanggung jawab** Muhamad Husni Al Muhjiri  
**Status** CUS-01 sampai CUS-08 terverifikasi pada preview lokal. Integrasi bersama masih dalam tahap persiapan.  
**Acuan** MASTER-PRD v1.0-draft, terutama §10–12 dan §17–24. MASTER-PRD tetap menjadi sumber utama requirement dan prioritas produk.

## Tujuan dan batas modul

Pelanggan kafe, restoran, coffee shop, dan UMKM dapat memberi umpan balik dalam Bahasa Indonesia setelah membuka QR atau NFC. Form dapat langsung digunakan tanpa akun. Target pengisian normal dari GO-01 adalah 1–2 menit dalam uji pengguna.

M01 memiliki halaman `/f/[token]`, langkah penilaian, validasi untuk pelanggan, klien API, keadaan setelah submit, dan pengujian alur tersebut. Autentikasi merchant, dashboard, POS, langganan, dan pembuatan QR/NFC berada di luar scope M01.

## Alur pelanggan

1. Pelanggan membuka `/f/[token]`. Setelah titik terverifikasi, tampilkan nama bisnis, label titik akses, dan tipe kunjungan. Saat tautan tidak tersedia, arahkan pelanggan untuk memindai ulang atau meminta tautan kepada staf. Saat koneksi gagal atau layanan membatasi permintaan, sediakan opsi muat ulang dengan pesan yang sesuai.
2. Pada langkah **Pengalaman**, pelanggan memberi rating keseluruhan dan rating setiap aspek aktif. Baseline makan di tempat mencakup makanan dan minuman, pelayanan, kebersihan, kenyamanan, dan harga. Baseline bawa pulang mencakup makanan dan minuman, pelayanan, kemasan, dan harga. Daftar mengikuti titik akses dan konfigurasi bisnis yang dikirim API.
3. Pada langkah **Menu**, pelanggan memilih menu aktif yang dicoba dan memberi rating pada setiap pilihan. Pelanggan bisa menghapus pilihan atau melewati langkah ini. Katalog kosong memiliki petunjuk untuk melanjutkan.
4. Pada langkah **Kirim**, pelanggan dapat mengisi kritik dan saran. Form menampilkan pemberitahuan privasi singkat sebelum pengiriman. Setelah kegagalan sementara, pelanggan dapat mencoba kembali dengan isian yang masih tampil.
5. Setelah konfirmasi API, tampilkan halaman **Terima kasih**. Jika bisnis memiliki URL Google Review yang valid, tampilkan tindakan opsional yang dapat dipilih pelanggan untuk membuka tab baru.

## Requirement dan kriteria penerimaan

| ID | Prioritas | Kriteria penerimaan M01 | Verifikasi |
|---|---|---|---|
| CUS-01 | P0 | Token aktif untuk bisnis aktif menampilkan identitas dan tipe kunjungan yang tepat. Token invalid, titik nonaktif, dan bisnis ditangguhkan memakai keadaan tautan tidak tersedia. | T-06, T-07, T-11 |
| CUS-02 | P0 | Rating keseluruhan wajib, dapat diubah sebelum submit, dan hanya menerima bilangan bulat 1–5. Form memandu fokus ke rating yang belum diisi. | T-08, T-09, T-21 |
| CUS-03 | P0 | Rating wajib untuk setiap aspek aktif yang dikembalikan API sesuai bisnis dan tipe kunjungan. Takeaway mencakup kemasan dan mengecualikan aspek tempat pada baseline BR-05. | T-06, T-07, T-09 |
| CUS-04 | P0 | Pelanggan bisa memilih beberapa menu aktif tanpa duplikasi, memberi rating per pilihan, dan melewati langkah menu. Server memvalidasi menu terhadap bisnis dan status aktif. | T-08, T-09, T-13 |
| CUS-05 | P0 | Komentar opsional. Input kosong diterima, spasi tepi dipangkas, dan input lebih dari 1.000 karakter setelah trim ditolak. | T-08, T-09 |
| CUS-06 | P0 | Satu feedback dan seluruh detailnya disimpan dalam satu transaksi pada backend bersama. Klik ganda dan retry kiriman yang sama menghasilkan satu feedback. Payload berbeda dengan kunci lama menghasilkan HTTP 409. | T-09, T-10 |
| CUS-07 | P0 | Halaman terima kasih tampil setelah klien menerima konfirmasi yang valid. Form menampilkan status pengiriman dan mempertahankan input pada kegagalan sementara agar pelanggan dapat mencoba kembali. | T-08, T-10, T-22 |
| CUS-08 | P0 | URL Google Review yang dikonfigurasi dan valid menawarkan tindakan opsional yang sama untuk skor 1 sampai 5. Pelanggan memilih sendiri kapan membuka tautan. BR-06 mengecualikan insentif. | T-08 |
| CUS-09 | P1 | Ukur klik tautan sebagai klik. Implementasi menunggu persetujuan kontrak event dan penyimpanan oleh tim. | Uji setelah kontrak event tersedia |

## Pengalaman, privasi, dan kualitas

- Gunakan tata letak mobile-first, progress tiga langkah, label rating yang dapat dibaca, validasi dekat input, fokus yang terlihat, dan kontrol yang dapat dipakai dengan keyboard serta sentuhan. Uji semua langkah pada lebar 320, 390, 768, 1024, dan 1440 px.
- Pakai Bahasa Indonesia, komponen bersama TapReview, dan warna utama `#0D9488` dengan warna kontrol yang memenuhi target kontras. Preview memakai Geist, komponen shadcn/ui yang disesuaikan, dan ikon Lucide. Desain menargetkan WCAG 2.2 AA. Uji dengan pembaca layar dan browser pada HP fisik masih diperlukan.
- Form hanya meminta penilaian dan komentar opsional. Identitas pelanggan, kontak, rincian transaksi, dan lokasi presisi berada di luar kebutuhan pengiriman. Tautan Google Review harus memakai HTTPS sesuai allowlist tim dan menjaga rating serta komentar internal tetap di TapReview.
- Ikuti target performa MASTER-PRD §18. Pengukuran penggunaan nyata untuk LCP, INP, CLS, dan durasi pengisian masih perlu dijalankan. Hasil lab lokal beserta kondisinya tersedia di [laporan QA](../evidence/QA.md).

## Integrasi dan Definition of Done

| Pemilik | Handoff |
|---|---|
| M01 | Memelihara route pelanggan, alur form, klien API, fixture lokal, dan bukti uji. |
| M02 | Menyediakan data bisnis, menu aktif, dan konfigurasi aspek. Memverifikasi feedback dan histori tampil di inbox atau dashboard. |
| M03 | Membekukan kontrak GET bersama M01/M05, menyediakan endpoint berbasis Supabase, serta memverifikasi transaksi, validasi tenant, rate limit, dan idempotensi lintas instance. |
| M04 | Menyelaraskan komponen shared dan fondasi aplikasi dengan target Vercel. |
| M05 | Menyediakan token dan tipe titik akses. Menguji penonaktifan titik serta pemindaian QR/NFC pada perangkat. |

Klien memakai `GET /api/v1/public/access-points/{token}` dan `POST /api/v1/public/feedback`. Bentuk respons GET masih draf untuk review M03/M05. Payload POST mengikuti MASTER-PRD §10.3. Rincian integrasi ada di [handoff](../README.md#handoff-integrasi).

P0 preview telah lulus build, lint, typecheck, serta 26 pengujian browser dan kontrak. Build tanpa fixture juga lulus smoke test GET dan POST menuju API simulasi lokal. Definition of Done untuk versi terintegrasi memerlukan verifikasi ulang terhadap endpoint bersama, bukti penulisan dan retry di Supabase, pemeriksaan histori atau inbox M02, serta uji QR/NFC fisik. Status per skenario dan screenshot tersedia di [laporan QA](../evidence/QA.md).

## Catatan keputusan

1. [ADR 0001 — Proyeksi publik titik akses](adr/0001-proyeksi-publik-titik-akses.md)
2. [ADR 0002 — Mock lokal di balik kontrak API](adr/0002-mock-lokal-di-balik-kontrak-api.md)
3. [ADR 0003 — Retry mempertahankan kiriman awal](adr/0003-retry-mempertahankan-kiriman-awal.md)
