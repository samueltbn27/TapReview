# Kontrak NFC dan QR · Gate 02

**18 Desember 2026 · Siap untuk review PM, M01, M03, dan M05**

NFC dan QR adalah dua cara membuka titik akses yang sama. Satu titik tetap dihitung satu terhadap paket merchant. Kontrak ini menyiapkan URL dan kriteria penerimaan tanpa mengubah kartu, dashboard TapsHere, atau deployment. [Kontrak API](API-CONTRACT.md) · [Kontrak database](DATABASE-CONTRACT.md)

## URL publik dan siklus hidup titik

| Bagian | Kontrak | Traceability |
|---|---|---|
| URL kanonis | `https://<deployment-domain>/f/<access-token>`. Bentuk URL dari origin HTTPS stabil yang ditetapkan per lingkungan, dengan domain TapReview yang disetujui tim untuk produksi. M05 saat ini membaca `APP_URL`, dengan fallback `NEXT_PUBLIC_APP_URL`; konfigurasi integrasi memilih satu sumber origin. Jangan turunkan URL publik dari header request atau URL deployment per commit. | BR-15, ADM-05–07 |
| Token | Satu token opaque unik dan case-sensitive per titik, aman untuk satu segmen URL dan dibangkitkan secara acak di server. M05 saat ini menghasilkan 16 byte acak yang ditampilkan sebagai 32 karakter heksadesimal. Angka ini contoh format pembangkitan; kontrak publik tidak mengandalkan regex heksadesimal fixture. Token menjadi locator publik, tanpa ID bisnis, kredensial, sesi, atau PII di URL. | BR-15, CUS-01, ADM-05 |
| Konteks form | URL dibuka di M01 tanpa login. M03 memetakan token ke bisnis, label titik, jenis kunjungan, serta menu dan aspek aktif. M05 menggunakan satu field `publicUrl` untuk salin tautan dan membuat QR. Pemetaan ke merchant dan tipe kunjungan berasal dari server. | BR-01, BR-05, CUS-01/03/04, ADM-05–07 |
| Perilaku perubahan | Pertahankan token saat label atau data profil/menu berubah. Tipe kunjungan yang diubah mengatur bukaan form berikutnya; histori kiriman mempertahankan tipenya. Pastikan label fisik meja atau takeaway masih sesuai sebelum memakai titik yang tipenya berubah. Titik tidak aktif atau bisnis suspended menghasilkan 404 pada GET dan submit publik. Halaman dapat tetap memuat shell dengan pesan aman. Histori tetap tersedia untuk pengguna berhak. | BR-01, CUS-01/03/06, ADM-03/05/08, T-11 |
| Kuota | Membuat atau mengaktifkan ulang titik memeriksa paket efektif secara atomik. Free 1, Pro 10, Business 30, terlepas dari jumlah media fisik yang mengarah ke titik tersebut. | BR-09/10, ADM-05, T-05 |

Token tetap stabil selama aksesnya sah. Bila suatu saat perlu rotasi, terbitkan tautan baru secara terkontrol, perbarui tujuan TapsHere apabila dinamis, dan cetak QR baru jika memakai URL TapReview langsung. Token lama harus tidak bisa menerima masukan setelah dinonaktifkan. Perubahan domain produksi memerlukan rencana kompatibilitas tautan cetak; utamakan mempertahankan domain dan path stabil.

## Pilihan media dan keputusan vendor

| Kondisi yang diverifikasi setelah Gate 02 | Pilihan |
|---|---|
| Kartu TapsHere yang dimiliki mendukung penggantian target menjadi URL HTTPS TapReview, lalu tap berakhir di URL kanonis tanpa alur ulasan vendor | Pakai pengaturan target yang tersedia di dashboard. Redirect vendor boleh menjadi jalur untuk kartu ini bila diperlukan. URL akhirnya tetap milik TapReview. Tidak diperlukan API TapsHere. |
| QR bawaan kartu mengarah ke link dinamis yang sama | Boleh digunakan jika hasil scan cocok dengan titik, jenis kunjungan dan URL akhir kartu. Buktikan dari perangkat, karena jenis QR spesifik kartu belum diketahui. |
| QR bawaan statis, menuju halaman vendor, atau tidak jelas mengikuti target | Buat dan cetak QR langsung dari TapReview untuk titik yang sama. Jadikan QR langsung cadangan ketika NFC atau redirect vendor tidak tersedia. |
| Kartu tidak menerima URL TapReview atau menampilkan filter ulasan di jalur pelanggan | Gunakan QR TapReview sambil memilih tag yang dapat ditulis. Penulisan record NDEF URI dipertimbangkan hanya setelah jenis tag serta izin perubahan perangkat dikonfirmasi; kartu yang terkunci atau dikelola vendor tidak diasumsikan dapat ditulis ulang. |

TapsHere secara publik menjelaskan penggantian tautan tujuan melalui dashboard. Dukungan spesifik kartu pengguna terhadap URL ini, Smart Filter, status QR bawaan, dan keberlangsungan redirect untuk paket pengguna belum diuji. Untuk TapReview, feedback diproses di M01 terlebih dahulu. Opsi Google Review hanya ditampilkan setelah receipt berhasil, untuk semua skor, tanpa redirect otomatis atau filter dari vendor. PM perlu menetapkan apakah bukti kartu TapsHere dengan redirect dinamis memenuhi ADM-07 yang menyebut penulisan URL NDEF. Jika bukti penulisan sendiri diperlukan, siapkan satu tag uji yang dapat ditulis setelah izin. [Informasi publik TapsHere](https://tapshere.id/) · BR-06 dan CUS-08.

## QR generator dan lingkungan

- Pertahankan rancangan endpoint M05 `GET /api/v1/access-points/{pointId}/qr?format=svg|png&download=1` untuk merchant pemilik atau admin yang berhak. Identitas internal hanya dipakai pada endpoint privat. Endpoint memeriksa hak akses lalu menghasilkan QR dari `publicUrl` yang sama dengan fungsi salin tautan. Source M05 menggunakan margin empat modul, kontras gelap/putih, dan koreksi error M. Gunakan SVG untuk cetak dan PNG untuk berbagi. UI perlu menyatakan jika titik nonaktif supaya operator tidak memasang QR yang belum dapat menerima feedback. [Route QR M05](https://github.com/samueltbn27/TapReview/blob/d25c6fbb4f2563a31ba3442f1c8cac2680a0f34b/m05-preview/app/api/v1/access-points/%5BpointId%5D/qr/route.ts#L18) · ADM-06/08.
- Loopback untuk pengujian software lokal. `localhost` di HP tidak merujuk ke workstation. Untuk perangkat, gunakan domain staging HTTPS yang disetujui dan dapat diakses tanpa akun oleh titik uji publik serta kedua endpoint M01, dengan database dan token uji terpisah. Deployment Protection tidak boleh membuat ponsel pelanggan berhenti di layar login pada uji fisik. Tentukan akses staging bersama PM tanpa membagikan token bypass lewat media fisik. M01 membuat UUID untuk submit dengan `crypto.randomUUID()`, yang membutuhkan secure context. [Vercel Deployment Protection](https://vercel.com/docs/deployment-protection) · [MDN randomUUID](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID).
- Staging untuk kartu uji yang dapat diubah. Domain produksi yang stabil untuk cetak akhir. Cocokkan URL dan jenis kunjungan sebelum mencetak atau mengubah perangkat. Bila menggunakan tag sendiri, verifikasi kapasitas dan kondisi write-lock, lalu baca kembali NDEF setelah penulisan. Tunda lock permanen sampai URL final disetujui.

## Kriteria penerimaan perangkat dan software

| ID MASTER-PRD | Prosedur setelah build terintegrasi | Hasil wajib |
|---|---|---|
| T-05 · BR-09/10, ADM-05 | Buat satu titik Free, ambil URL dan QR untuk media kedua, lalu ajukan pembuatan atau reaktivasi titik kedua secara paralel. | Dua media membuka titik pertama dan kuota tetap satu. Perubahan kedua melampaui batas dan ditolak secara atomik. |
| T-06 · CUS-01/03/04, ADM-06/07 | Buka URL makan di tempat langsung, scan QR, lalu tap kartu jika tersedia. | Ketiganya berakhir di titik dan merchant yang sama, dengan menu aktif dan aspek makan di tempat. Form publik tidak meminta login. |
| T-07 · BR-05, CUS-01/03, ADM-06/07 | Scan QR takeaway yang dibuat untuk titik tersendiri. Tap kartu takeaway jika ada kartu kedua atau konfigurasi staging yang disetujui. | Tautan membuka label takeaway, aspek kemasan, dan menu aktif merchant, tanpa aspek kunjungan tempat makan. |
| T-11 · CUS-01/06, ADM-03/08 | Nonaktifkan titik, lalu buka ulang tautan dari media fisik dan coba kirim dari form yang telah dibuka. Ulangi untuk bisnis suspended dan token tidak dikenal. | Resolve dan submit ditolak dengan 404. Shell M01 menunjukkan pesan yang aman. Histori kiriman lama tetap ada untuk merchant yang berhak. |
| T-24 · GO-05, ADM-06/07 | Uji minimal satu tap NFC dan satu scan QR pada ponsel yang tersedia. Gunakan kamera tanpa NFC sebagai fallback. Kirim satu feedback uji dan periksa receipt serta inbox merchant. | URL HTTPS akhir identik untuk titik yang sama. Feedback tersimpan satu kali dan muncul pada bisnis serta titik yang tepat. |

Catat lingkungan dan commit, perangkat dan browser, jenis media, tipe kunjungan, URL akhir dalam bentuk aman, hasil, dan waktu pengujian. Bila gagal, uji URL langsung terlebih dahulu untuk membedakan masalah jaringan/konfigurasi TapReview dari redirect vendor, kualitas cetak, atau NFC ponsel.

**Bukti yang sudah ada.** Gate 01 memeriksa respons QR SVG/PNG M05 dan bentuk URL loopback pada fixture. Gate 02 menetapkan kontrak serta langkah pengujian. Bukti tap, scan, redirect vendor, submit dari ponsel, dan sinkron inbox masih menunggu lingkungan uji HTTPS serta persetujuan tindakan fisik. [Audit iterasi 01 lokal](../../../AUDIT-ITERASI-01.md)
