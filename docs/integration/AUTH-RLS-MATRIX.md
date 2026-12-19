# Kontrak Auth dan Matriks RLS · Gate 02

**Status** Baseline usulan untuk review PM dan M03. Belum ada policy, migration, atau implementasi autentikasi M03 yang dapat diverifikasi pada Gate 02.

**Rujukan** MASTER-PRD §9, §10, §11, §14, dan §19. BE-02–BE-05, BE-08/09, BR-01, BR-07, BR-13–BR-16, ADM-01/03/05/08, BUS-01–BUS-06. [Kontrak Database](DATABASE-CONTRACT.md) · [Kontrak API](API-CONTRACT.md)

## Sesi, identitas, dan otorisasi

- `/login` dan `/register` menggunakan Supabase Auth untuk akun merchant. Di server gunakan klien SSR per request dan verifikasi identitas dengan `getClaims()` atau `getUser()` ketika perlu status pengguna terkini. Cookie membawa sesi Supabase. Nilai cookie peran demo, payload JWT tanpa verifikasi, `getSession()` sebagai satu-satunya bukti, dan `user_metadata` tidak menetapkan hak akses. [Panduan SSR Supabase](https://supabase.com/docs/guides/auth/server-side/creating-a-client?queryGroups=framework&framework=nextjs)
- Aplikasi membedakan role tepercaya `business_owner` dan `super_admin` dari `profiles` setelah identitas Supabase tervalidasi. Dalam database, kedua akun datang melalui role Postgres `authenticated`. Kepemilikan didasarkan pada `businesses.owner_id = auth.uid()`; UUID bisnis di URL tetap harus diverifikasi. Pemeriksaan privilege membaca data role/kepemilikan terkini, sehingga aturan tidak bergantung pada metadata yang dapat diubah klien.
- Registrasi diarahkan ke onboarding sesudah identitas diverifikasi sesuai konfigurasi Auth. Operasi onboarding idempoten membuat atau melengkapi profil owner, bisnis, dan Free dalam satu transaksi aplikasi. Role owner dipilih oleh jalur tepercaya. Super admin dibuat atau dipromosikan melalui proses administratif yang disetujui, dengan audit. Guest ke portal privat diarahkan ke login, sedangkan API menjawab 401. Sesi sah tanpa role, tenant atau entitlement yang tepat dijawab dengan 403. Rute publik yang tidak tersedia menjawab 404 sesuai API contract.
- Route Handlers memeriksa sesi, role, kepemilikan, dan entitlement untuk setiap operasi. Guard halaman adalah lapisan UX dan tidak menggantikan pemeriksaan endpoint maupun database. Untuk mutasi browser dengan cookie, verifikasi origin sesuai origin TapReview dan pertahankan kebijakan cookie SSR yang disetujui. Logout menyelesaikan sesi melalui Supabase Auth dan mengembalikan pengguna ke rute yang sesuai.
- Pelanggan mengakses `/f/[token]` dan GET/POST publik tanpa akun. Token opaque mengidentifikasi titik, sedangkan server menetapkan konteks bisnis dan batas proyeksi atau penulisan. QR/NFC tidak memuat sesi, role, atau konfigurasi rahasia.

## Matriks akses data

Tabel menjabarkan hak aplikasi yang diwujudkan dengan grants, RLS dan operasi terbatas. Untuk mutasi tersegel yang disebut “aksi”, jalur yang diizinkan adalah fungsi atau layanan transaksional dengan cek identitas lengkap. Akses tabel mentah yang diperlukan route merchant memakai identitas pengguna saat ini dan grant kolom minimum. Pelanggan publik hanya mendapat respons HTTP yang diproyeksikan.

| Sumber daya | Publik / anon langsung | Owner pada bisnis sendiri | Owner pada bisnis lain | Super admin terverifikasi |
|---|---|---|---|---|
| `profiles` | Tolak | Baca profil sendiri. Edit nama melalui field yang diizinkan. Role tetap terkontrol. | Tolak | Baca identitas seperlunya untuk admin. Perubahan role melalui jalur administratif terpisah. |
| `businesses` | Tolak. GET resolve memproyeksikan identitas publik lewat handler. | Baca bisnis sendiri dan ubah field profil yang diizinkan. Owner dan status hanya melalui aksi yang berwenang. | Tolak | Baca lintas bisnis untuk monitoring. Suspend/aktifkan melalui aksi yang mencatat audit. |
| `menus`, `questionnaire_aspects` | Tolak. GET resolve mengirim daftar aktif sesuai titik. | Baca dan kelola menu milik sendiri melalui aksi. Konfigurasi aspek melalui aksi tenant saat CUS-03 dan BUS-08 terkait siap. | Tolak | Ringkasan yang dibutuhkan monitoring. Perubahan merchant tetap menjadi kewenangan yang didefinisikan per aksi. |
| `access_points` | Tolak. Resolve dan submit melalui dua endpoint publik. | Baca, buat, ubah label/tipe/status, dan minta QR milik sendiri. Pembuatan/reaktivasi mengikuti batas transaksional. | Tolak | Monitoring lintas bisnis dan perubahan titik melalui aksi admin yang memakai aturan status serta limit. |
| `feedbacks` | Tolak baca dan tulis tabel. Rute POST terbatas menulis setelah validasi. | Baca inbox sendiri dan ubah status tindak lanjut melalui aksi. Tidak memiliki grant untuk rating, komentar, fingerprint, kunci, waktu, atau hapus feedback. | Tolak | Ringkasan dan hitungan monitoring sesuai kebutuhan. Teks masukan pelanggan hanya dibuka melalui kebutuhan dan izin yang disetujui. |
| `feedback_aspect_ratings`, `feedback_menu_ratings` | Tolak | Baca detail dan agregat sesuai bisnis serta paket melalui proyeksi layanan. Penulisan terjadi bersama feedback yang valid. | Tolak | Akses proyeksi agregat untuk monitoring bila dibutuhkan. Tidak ada jalur edit skor. |
| `plans` | Tolak tabel. `GET /api/v1/plans` mengembalikan katalog publik aktif lewat proyeksi terbatas. | Baca katalog dari API dan paket efektif sendiri. | Katalog publik saja | Baca katalog dan proyeksi paket untuk monitoring. Perubahan katalog mengikuti proses administratif proyek. |
| `business_subscriptions`, `subscription_transactions` | Tolak | Baca status tenant sendiri. Jalankan simulasi melalui aksi pada lingkungan uji yang diizinkan. | Tolak | Baca langganan lintas tenant dan status transaksi simulasi pada proyeksi admin. |
| `audit_logs` | Tolak | Tolak pada baseline | Tolak | Baca catatan yang diizinkan. Peristiwa dibuat oleh operasi tepercaya dan bersifat append-only untuk peran aplikasi. |

M02 mengambil data tenant dengan klaim identitas sah. Analitik rinci dan operasi yang dibatasi paket diumumkan melalui API sesuai entitlement. Jika view atau fungsi dipakai untuk proyeksi, pastikan caller tidak dapat membaca tabel dasar atau kolom yang dipakai untuk menghitung data berbayar melalui grant alternatif. Bedakan ringkasan Free, tindak lanjut status dasar, dan analitik rinci. Definisi fitur lanjutan mengikuti matriks paket yang dibekukan tim.

## Kebijakan grants, RLS, dan fungsi

1. Aktifkan RLS pada setiap tabel berisi data tenant, termasuk detail, profil, langganan dan audit. Batasi grants untuk `anon`, `authenticated`, dan peran server secara eksplisit. Pengaturan default privileges harus menghasilkan penolakan untuk objek baru sampai grants yang tepat ditetapkan. RLS membatasi baris dan grants/views/functions membatasi kolom atau operasi. [Panduan RLS Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Pengamanan Data API](https://supabase.com/docs/guides/api/securing-your-api)
2. Dasarkan `USING` pada tenant yang dapat dibaca. `WITH CHECK` untuk mutasi yang diizinkan memastikan owner dan tenant tetap sama sesudah perubahan. Host tidak memberi klien `UPDATE` bebas pada `business_id`, `owner_id`, `role`, `status` admin, skor, atau paket efektif. Pemeriksaan tenant yang melibatkan detail harus konsisten dengan FK komposit agar ID dari tenant lain tidak bisa tertaut.
3. Sebagai baseline, publik mengakses resolve dan write melalui Route Handlers serta layanan/fungsi DB terbatas. Role server khusus dengan izin seminimal mungkin diutamakan. Jika proyek memakai secret/service role Supabase, simpan server-only, jangan mengirimkannya ke browser, dan verifikasi token, tenant, eligibility dan rate limit secara eksplisit karena role itu dapat melewati RLS. [API keys Supabase](https://supabase.com/docs/guides/getting-started/api-keys)
4. Gunakan fungsi `SECURITY INVOKER` bila grants dan RLS yang ada mencukupi. Untuk fungsi `SECURITY DEFINER` yang benar-benar diperlukan, sempitkan role owner/EXECUTE, kunci `search_path`, rujuk schema secara eksplisit, dan periksa otorisasi dalam fungsi. Cabut EXECUTE bawaan dari role publik yang tidak membutuhkan fungsi. Fungsi pembaca role untuk policy memakai UID caller yang terverifikasi, tidak mengambil parameter UID sewenang-wenang, serta menghindari siklus policy pada tabel profil. Fungsi transaksional menyelesaikan operasi dalam scope bisnis yang tervalidasi. [Panduan fungsi DB Supabase](https://supabase.com/docs/guides/database/functions)
5. Route `/demo-login`, pemilih role, cookie demo, dan data fixture dipisahkan dari build yang memuat data tenant nyata. Environment test memakai tenant sintetis. Kegagalan server memakai respons generik, dengan log tanpa token/kredensial atau komentar mentah.

## Bukti penerimaan untuk iterasi implementasi

| Test MASTER-PRD | Bukti yang dipersyaratkan |
|---|---|
| T-02 | Registrasi/logout, sesi kedaluwarsa, dan routing merchant. Guest gagal membuka dashboard melalui UI dan API. Free muncul setelah onboarding idempoten. |
| T-03 | Dua merchant nyata dari environment uji. A ditolak saat membaca/mutasi B lewat rute, REST, dan query Data API. Anak tabel tidak dapat direlasikan dengan tenant lain. |
| T-04 | Merchant ditolak dari `/admin` dan API admin. Payload registrasi dan edit profil tidak dapat mengubah role atau kepemilikan. |
| T-05, T-15–T-19 | Aksi titik dan paket mengecek owner, role admin, entitlement dan limit atomik. Simulasi hanya di environment yang diizinkan. Suspend menolak feedback publik dan meninggalkan audit. |
| T-06–T-11 | Pelanggan tanpa akun bisa resolve/kirim dengan token aktif. Guest gagal membaca feedback langsung dari tabel. Token tidak tersedia menghasilkan 404. Validasi dan retry tetap berlaku. |
| T-12–T-14 | Inbox dan agregat mencerminkan data persisten milik bisnis yang tepat, dengan snapshot stabil dan jumlah sampel. |
| T-22 | Verifikasi rate limiter lintas instance, grants dan RLS pemilik, exception service role yang dipagari, CSRF untuk mutasi cookie-auth, respons aman, serta ketiadaan kunci server di output build klien atau log. |

Status test ini **belum dijalankan terhadap Supabase** pada Gate 02. Gunakan environment test terisolasi setelah PM dan M03 menyetujui baseline serta akses yang diperlukan.
