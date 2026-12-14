# Retry mempertahankan payload dan kunci pengiriman awal

**Status** Diterapkan pada preview M01. Verifikasi terhadap Supabase menunggu endpoint bersama.

Putus koneksi setelah POST dapat terjadi ketika server sudah menyimpan feedback dan konfirmasi belum sampai ke pelanggan. M01 menyimpan payload serta `submissionKey` dari percobaan pertama selama hasilnya belum pasti. Saat pelanggan menekan tombol coba lagi, klien mengirim ulang keduanya tanpa perubahan dan menunggu respons sukses yang valid sebelum menampilkan halaman terima kasih.

Membuat kunci baru pada setiap klik memungkinkan kiriman kedua dianggap feedback baru. Mengizinkan perubahan payload pada kunci lama dapat menghasilkan HTTP 409 tanpa membantu memastikan hasil percobaan pertama. Form mempertahankan isian dan mengunci perubahan saat menunggu retry. Jika server secara eksplisit menolak payload dengan HTTP 400, 413, atau 422, pelanggan dapat mengedit isian sebelum pengiriman berikutnya.

Snapshot kiriman disimpan di memori halaman. Pada preview, Playwright membuktikan bahwa retry setelah respons HTTP 201 terputus mendapat HTTP 200 dan ID feedback yang sama. Backend bersama perlu membuktikan hasil tersebut dengan penyimpanan atomik dan idempotensi lintas instance. [Skenario QA CUS-06/07](../../evidence/QA.md)
