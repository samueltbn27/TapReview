# Kontrak Database · Gate 02

**Status** Baseline usulan untuk review PM dan M03. Pemeriksaan menemukan ERD yang dibagikan, dengan tujuh entitas bisnis, titik akses, aspek, menu, feedback, serta dua tipe rating rinci. Tidak ditemukan migration atau backend M03 yang dapat dijalankan pada scope audit. Dokumen menetapkan bentuk yang dapat direview sebelum migration lokal pada iterasi berikutnya.

**Rujukan** MASTER-PRD §9, §10, §11, §14, §19. BE-01, BE-03–BE-09, BR-01–BR-05, BR-07–BR-14, CUS-01–CUS-07, BUS-01–BUS-06, WEB-06/07, ADM-03/05/08. Skenario T-02–T-05, T-08–T-19, dan T-22. [Kontrak API](API-CONTRACT.md) · [Matriks Auth dan RLS](AUTH-RLS-MATRIX.md)

## Konvensi dan pemetaan ERD

Satu Supabase PostgreSQL per lingkungan memuat semua tenant. `business_id` merupakan batas tenant. UUID adalah identitas internal, `timestamptz` merepresentasikan waktu absolut, dan API memproyeksikan waktu dalam ISO 8601 UTC. Zona waktu bisnis untuk tampilan memakai nilai IANA, default `Asia/Jakarta`. Harga dan nominal pakai bilangan bulat Rupiah.

Pakai `id` sebagai PK tabel utama. ERD `business_id`, `menu_id`, `aspect_id`, `ap_id` dan `feedback_id` yang bertanda PK menjadi `id` pada tabel masing-masing. Kolom FK tetap memakai nama referensi seperti `business_id`, `access_point_id` dan `feedback_id`. `token` menjadi `public_token`, `is_active` menjadi `active`, `aspects` menjadi `questionnaire_aspects`, dan dua tabel rating menjadi `feedback_aspect_ratings` dan `feedback_menu_ratings`. `submitted_at` di ERD menjadi `feedbacks.created_at` dan diproyeksikan sebagai `submittedAt` di receipt. `plan_tier` pada bisnis menjadi proyeksi dari paket efektif. Tenggat, role, status suspend, histori, katalog dan transaksi melengkapi ERD.

## Tabel dan integritas

| Tabel | Primary key, relasi, data dan constraint |
|---|---|
| `profiles` | PK `id` sekaligus FK `auth.users(id)`. `display_name`, `role` terbatas pada `business_owner` atau `super_admin`. Pembuatan profil owner dan perubahan role melalui jalur tepercaya. |
| `businesses` | PK UUID. `owner_id` wajib, FK `profiles(id)`, unik untuk baseline satu bisnis per owner. `name`, `slug` unik, `category`, `status` bernilai `active` atau `suspended`, `google_review_url` nullable, `logo_url` nullable, `timezone`, dan waktu pembuatan/perubahan. Status hanya melalui jalur admin. URL dinormalisasi dan divalidasi oleh layanan profil. |
| `menus` | PK UUID dan FK `business_id`. `UNIQUE (business_id, id)` untuk referensi komposit. `name` wajib, `category` nullable, `active` wajib. Arsip menggunakan `active = false`; relasi historis tetap tersedia. |
| `questionnaire_aspects` | PK UUID dan FK `business_id`. `visit_type` adalah `dine_in` atau `takeaway`. `code` dan `label` wajib, `sort_order` bilangan bulat nonnegatif, `active` wajib. `UNIQUE (business_id, visit_type, code)` dan `UNIQUE (business_id, visit_type, id)`. Pergantian tipe aspek dibuat sebagai aspek baru agar histori dapat tetap mengacu pada tipe awal. |
| `access_points` | PK UUID dan FK `business_id`. `public_token` opaque dan unik global. `UNIQUE (business_id, id)`, `label`, `visit_type`, `active`, `created_at`. Token stabil saat edit biasa atau nonaktifkan/aktifkan ulang. Satu titik menyumbang satu unit batas paket. |
| `feedbacks` | PK UUID. FK komposit `(business_id, access_point_id)` ke `access_points(business_id, id)`. `visit_type` merupakan snapshot saat kirim, `overall_rating` integer 1–5, `comment` nullable setelah trim dan batas 1.000 karakter, `status` default `new` lalu `reviewed` atau `resolved`, `created_at`, `submission_key` UUID, dan fingerprint kanonik kiriman. `UNIQUE (access_point_id, submission_key)`, `UNIQUE (business_id, id)`, dan `UNIQUE (business_id, visit_type, id)`. |
| `feedback_aspect_ratings` | PK komposit `(feedback_id, aspect_id)`. FK komposit `(business_id, visit_type, feedback_id)` ke feedback dan `(business_id, visit_type, aspect_id)` ke aspek. `aspect_label_snapshot` wajib. `rating` integer 1–5. |
| `feedback_menu_ratings` | PK komposit `(feedback_id, menu_id)`. Dua FK komposit tenant `(business_id, feedback_id)` dan `(business_id, menu_id)`. `menu_name_snapshot` wajib. `rating` integer 1–5. |
| `plans` | PK teks `free`, `pro`, atau `business`. `name`, `monthly_price` integer nonnegatif, `access_point_limit` integer positif, `entitlements` berbentuk objek tervalidasi, dan `active`. Seed katalog Free 0/1, Pro 29.000/10, Business 79.000/30, dalam Rupiah bulanan dan jumlah titik aktif. |
| `business_subscriptions` | PK UUID. FK `business_id`, FK `plan_id` ke `plans(id)`. `status` yaitu `inactive`, `active`, `expired`, atau `cancelled`, `activated_at`, `expires_at` nullable, `auto_renew` false pada MVP. Bila waktu expiry ada, nilainya harus sesudah aktivasi. Indeks unik parsial `(business_id)` pada status `active`. Sinkronkan status yang sudah jatuh tempo di dalam transaksi perubahan paket. |
| `subscription_transactions` | PK UUID dan FK ke bisnis/paket. `amount` integer nonnegatif dari katalog di server, `method` yaitu `qris_demo`, `va_demo`, atau `ewallet_demo`, `status` yaitu `pending`, `success`, `failed`, atau `cancelled`. `reference` unik dan `is_simulation` wajib true untuk jalur simulasi. `created_at`. Transaksi tidak dibutuhkan untuk onboarding Free. |
| `audit_logs` | PK UUID, `actor_id` FK profil, `business_id` FK nullable untuk kejadian platform, `action`, `target_id`, `created_at`, `metadata` tervalidasi. Catat minimal perubahan status bisnis untuk ADM-03 dalam transaksi yang sama. Cakupan lengkap BE-09 dan ADM-10 tetap P1. Akses tulis hanya melalui operasi tepercaya. |

Kolom tenant pada detail memperkuat FK dan RLS. Registrasi, penghapusan administratif, dan arsip berada di jalur terkontrol. FK historis memakai pembatasan penghapusan sehingga penghapusan entitas induk tidak otomatis menghapus histori. Owner dapat mengubah `feedbacks.status` melalui operasi tindak lanjut. Snapshot, rating, waktu, komentar, dan kepemilikan bersifat tetap sepanjang pengelolaan merchant.

### Indeks baseline

- `businesses(owner_id)` dan `businesses(slug)` memakai indeks unik. `access_points(public_token)` unik untuk resolve tanpa scan seluruh tabel.
- Gunakan `access_points(business_id, active)` untuk limit, `menus(business_id, active)` untuk menu publik, dan `questionnaire_aspects(business_id, visit_type, active, sort_order, id)` untuk proyeksi aspek yang stabil.
- `feedbacks(business_id, created_at DESC, id DESC)` untuk inbox dan pagination. `feedbacks(access_point_id, created_at DESC)` untuk breakdown titik. Pakai `(business_id, aspect_id, feedback_id)` dan `(business_id, menu_id, feedback_id)` pada detail untuk agregat. PK/constraint unik memberi indeks tambahan masing-masing.
- Gunakan `subscription_transactions(business_id, created_at DESC)` untuk histori dan `audit_logs(business_id, created_at DESC)` untuk penelusuran. Indeks referensi child beserta kolom FK komposit direview melalui query plan pada lingkungan uji.

## Konsistensi GET dan transaksi POST

GET menyusun satu snapshot proyeksi dari titik dan bisnis aktif. Gunakan urutan aspek `sort_order, id` dan urutan menu deterministik. Label titik dan tipe kunjungan adalah identitas yang ditampilkan. Token dari URL menentukan titik tanpa memproyeksikan ID internal bisnis/titik. `googleReviewUrl` muncul sebagai string atau `null`. Respons token tidak tersedia dan proyeksi berlaku `no-store`.

1. Route Handler memvalidasi bentuk, ukuran body dan batas permintaan bersama. Setelah parsing, PostgreSQL menyelesaikan titik via token. Dalam transaksi, ambil lock baris bisnis `FOR SHARE`, lalu baris titik `FOR UPDATE`. Seluruh perubahan status, menu, aspek, titik dan paket yang memengaruhi validasi mengambil lock bisnis `FOR UPDATE` terlebih dahulu. Urutan bisnis → titik konsisten. Verifikasi kembali token, kepemilikan, status dan tipe setelah lock. Titik atau bisnis nonaktif memberi 404.
2. Cari receipt dengan pasangan `(access_point_id, submission_key)` sebelum validasi menu/aspek terhadap konfigurasi terkini. Normalisasi UUID, urutkan array detail berdasarkan ID, dan samakan komentar kosong dengan tidak ada komentar setelah trim. Simpan fingerprint deterministik, misalnya SHA-256 atas representasi kanonik berversi. Kunci sama dengan fingerprint identik memberi 200 dan receipt awal, bahkan bila menu/aspek telah diarsipkan sementara titik tetap aktif. Isi yang berbeda memberi 409. Lock titik menyederhanakan perlombaan request bersamaan, dan constraint unik menjaga invariannya.
3. Untuk kiriman baru, pastikan setiap aspek aktif sesuai tipe mendapat tepat satu rating. Cocokkan UUID menu terhadap menu aktif milik bisnis, tolak duplikasi, dan izinkan daftar menu kosong. Simpan bisnis, titik, tipe, timestamp, dan snapshot nama/label dari database. Tulis parent dan detail dalam satu transaksi/RPC. Kembalikan 201 dan receipt hanya setelah transaksi sukses. Satu kegagalan membatalkan seluruh penulisan.
4. Terapkan rate limit server lintas instance pada resolusi dan submit, dengan kebijakan retry yang terdokumentasi. Rancangan limiter memakai penyimpanan atomik dengan masa berlaku pada lingkungan uji atau layanan yang disetujui, tanpa counter proses sebagai sumber tunggal. Gunakan identitas permintaan seperlunya. Jangan simpan token mentah, kredensial, atau komentar di log.

Semantik batas panjang komentar mengikuti panjang string JavaScript/UTF-16 di handler. Validasi itu tetap berlaku sebelum transaksi, termasuk bila constraint PostgreSQL menggunakan hitungan karakter yang berbeda terhadap Unicode non-BMP. Jika jalur tulis baru dibuka, samakan validator atau review perubahan kontrak dan tes.

Lock titik membuat dua submit pada satu titik bergiliran. Ukur kontensi saat beban uji bertambah. Optimasi hanya dipertimbangkan setelah uji pengiriman paralel membuktikan receipt yang sama dan tidak ada penulisan parsial. [Referensi PostgreSQL](https://www.postgresql.org/docs/current/explicit-locking.html)

## Paket efektif dan batas transaksi

Sumber entitlement adalah query layanan server dari `business_subscriptions` dan `plans`. Pilih row aktif yang berlaku pada waktu database, dengan `expires_at` tidak diisi atau di masa depan. Onboarding membuat tenant dan satu Free secara idempoten sesudah identitas owner terverifikasi. Update paket, buat titik, dan aktifkan kembali titik mengambil lock `businesses` yang sama sebelum menghitung `access_points.active`. Operasi melebihi limit memberi 409. Dua create paralel untuk slot Free yang kosong hanya dapat memakai satu slot.

Simulasi sukses mengubah transaksi dan paket efektif secara atomik dan idempoten di lingkungan uji. Pending, gagal, dan batal mempertahankan paket lama. Downgrade dengan jumlah titik aktif di atas limit baru ditolak. Jika paket efektif tidak ditemukan, pemakaian entitlement baru ditolak secara eksplisit hingga status dipulihkan. Aturan fallback Free ketika kedaluwarsa dan perlakuan titik aktif yang sudah terlanjur ada memerlukan review PM sesuai MASTER-PRD §11. Histori feedback tetap tersedia sesuai hak akses.

## Bukti gate implementasi mendatang

| Kebutuhan | Test ID dan hasil yang diharapkan |
|---|---|
| Setup schema ulang dengan dua tenant sintetis, Free/Pro/Business, dua tipe kunjungan, menu aktif dan arsip | BE-01, T-23. Migrasi berversi berjalan pada database uji kosong. Tidak ada seed production. |
| TX dan isolasi data | BE-03/04/06, T-03, T-08–T-11. Query beda tenant ditolak, rating atau relasi invalid rollback, kiriman identik paralel mendapat satu receipt, kiriman berbeda mendapat 409, suspend memberi 404. |
| Snapshot dan agregasi | BR-07/08, T-12–T-14. Perubahan nama, arsip dan perubahan tipe titik tidak mengubah histori. Agregat memakai jumlah sampel yang tepat. Periode kosong memberi `0` dan `null`. |
| Entitlement dan audit | BE-07/09, T-05, T-15–T-19. Satu slot Free paralel, perubahan dari simulasi sukses saja, pembatasan downgrade, dan audit status admin. |
| Lingkungan dan rate limit | BE-08/09, T-22. Pembatasan terbukti lintas instance, respons aman, dan konfigurasi client/server terpisah. |
