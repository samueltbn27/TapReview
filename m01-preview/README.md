# TapReview · Workspace integrasi

Aplikasi integrasi lokal untuk alur merchant dan umpan balik pelanggan berdasarkan MASTER-PRD. Folder ini memuat M01 serta fondasi Supabase, dashboard merchant, dan monitoring admin untuk Gate 03. [Laporan Gate 03](../docs/integration/GATE-03-REPORT.md)

Lihat [PRD M01](docs/PRD-M01.md) untuk scope, kriteria penerimaan, status verifikasi, dan [catatan keputusan teknis](docs/PRD-M01.md#catatan-keputusan).

Gunakan skill `$tapreview-design` untuk menjaga konsistensi visual antarmodul. Skill tersedia di [TapReview Design](../.agents/skills/tapreview-design/SKILL.md).

## Menjalankan secara lokal

```sh
npm ci
supabase start -x realtime,storage-api,imgproxy,postgres-meta,studio,edge-runtime,logflare,vector,supavisor
npm run dev
```

Jalankan dari folder ini dengan Docker aktif. Sebelum `npm run dev`, salin `.env.example` ke `.env.local` dan isi nilai lokal dari `supabase status`. Gunakan API port 55321, publishable atau anon key untuk browser, serta secret atau service role key khusus server. Isi `TAPREVIEW_SITE_URL=http://127.0.0.1:3000` agar tautan titik akses mengikuti origin lokal. Biarkan `TAPREVIEW_MOCK=0`. Buka [registrasi merchant](http://127.0.0.1:3000/register) dan buat menu serta titik akses melalui dashboard.

### Fixture lokal M01

```sh
TAPREVIEW_MOCK=1 npm run dev
```

- [Makan di tempat](http://127.0.0.1:3000/f/demo-dine-in)
- [Bawa pulang](http://127.0.0.1:3000/f/demo-takeaway)
- [Tanpa menu dan tanpa Google Review](http://127.0.0.1:3000/f/demo-tanpa-menu)
- [Titik nonaktif](http://127.0.0.1:3000/f/demo-nonaktif)
- [Bisnis ditangguhkan](http://127.0.0.1:3000/f/demo-bisnis-ditangguhkan)

Fixture lokal berisi data fiktif dan form menampilkan label **Data uji**. URL Google fixture memakai ID tempat fiktif. Untuk memeriksa preview production dengan fixture, jalankan `npm run build` lalu `TAPREVIEW_MOCK=1 npm run start`.

### Menyambungkan API bersama

Handler persisten berjalan pada origin yang sama secara default. Jika M01 dijalankan terpisah dari backend untuk pengujian kompatibilitas, set `TAPREVIEW_PUBLIC_API_ORIGIN` ketika menjalankan dev atau build. Gunakan origin HTTPS milik backend bersama atau origin HTTP loopback untuk pengujian lokal.

```sh
TAPREVIEW_PUBLIC_API_ORIGIN=http://127.0.0.1:3000 npm run build
TAPREVIEW_MOCK=0 npm run start -- --port 3142
```

## QA lokal

```sh
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

Suite Playwright memakai Google Chrome yang sudah terpasang dan menjalankan build production lokal pada port 3141. Skenario dan hasil assertion ada di `tests/customer.spec.ts`. Screenshot disimpan di `evidence/`.

Untuk suite Supabase persisten, isi juga `TAPREVIEW_TEST_DATABASE_URL` dari DB URL lokal port 55322, lalu jalankan `npm run build && npm run test:persistent`. Suite memakai Chrome dan `psql`, membuat data sintetis, menjalankan aplikasi pada port 3143, serta menguji restart pada port 3144.

### Cek kontrak GET untuk M03/M05

Jalankan `npm run build && npm run test:contract` untuk menguji draf terhadap mock. Cek ini mencakup dua titik aktif, token tidak dikenal, titik nonaktif, dan bisnis yang ditangguhkan. Tes memeriksa bentuk JSON, batas field publik, jenis kunjungan, ID unik, HTTP status, dan cache header.

Saat endpoint bersama tersedia, jalankan perintah ini dengan fixture backend lokal yang sesuai. Token di contoh adalah placeholder.

```sh
TAPREVIEW_CONTRACT_BASE_URL=http://127.0.0.1:3000 \
TAPREVIEW_DINE_IN_TOKEN=token-fixture-dine-in \
TAPREVIEW_TAKEAWAY_TOKEN=token-fixture-takeaway \
TAPREVIEW_INACTIVE_TOKEN=token-fixture-inactive \
TAPREVIEW_SUSPENDED_TOKEN=token-fixture-suspended \
npm run test:contract
```

Mode ini menerima origin loopback, memakai server yang sudah berjalan, dan hanya mengirim GET. Tes akan memeriksa respons terhadap draf publik, termasuk mengecualikan field khusus fixture `isFixture`.

## Handoff integrasi

- **Fondasi M03/M04.** Alur M01 dan handler M03 sudah berjalan di aplikasi ini. Gunakan struktur, komponen shadcn/ui, font, dan token yang sama saat membawa UI modul lain.
- **M03 dan M05.** Tinjau [draf kontrak GET titik akses](#draf-kontrak-get-titik-akses) untuk penguncian bentuk respons dan perilaku token publik.
- **M03.** POST `/api/v1/public/feedback` menerima payload PRD §10.3. Respons `201` untuk kiriman baru dan `200` untuk retry berisi `{data:{feedbackId,submittedAt}}`. Dalam satu transaksi Supabase, resolve token, verifikasi status dan kepemilikan menu/aspek, lalu tulis feedback, detail, dan snapshot. Gunakan constraint unik per titik akses dan `submissionKey`; payload berbeda dengan kunci yang sama mendapat HTTP 409. Terapkan rate limit yang konsisten di lingkungan serverless. Respons 400/413/422 berarti kiriman ditolak tanpa penulisan; setelah putus koneksi atau 5xx, UI mengulangi payload awal.
- **M02.** Sediakan profil bisnis, menu aktif, dan konfigurasi aspek tenant. Perubahan profil muncul di M01 ketika pelanggan membuka atau memuat ulang tautan. Dashboard mengonsumsi hasil penyimpanan M03 beserta snapshot nama menu dan label aspek untuk histori. Baseline BR-02/03 memakai semua aspek aktif dan mengizinkan melewati rating menu.
- **M05.** QR dan NFC membuka URL HTTPS `/f/<token>`. Lakukan uji fisik pada HP dan tag yang tersedia setelah endpoint lokal bersama siap.
- **M03/M04.** Endpoint persisten memakai transaksi PostgreSQL dan mempertahankan receipt setelah aplikasi dimulai ulang. Fixture M01 hanya aktif melalui `TAPREVIEW_MOCK=1` di luar Vercel.
- **M01/M02/M03.** Sepakati allowlist Google Review. Preview menerima HTTPS Google Search `/local/writereview` dan `g.page/<slug>/review`. CUS-09 menunggu kontrak event klik; link opsional CUS-08 tersedia pada semua skor ketika URL valid.

## Draf kontrak GET titik akses

`GET /api/v1/public/access-points/{token}` mengikuti MASTER-PRD §10.2 dan §10.4, BR-01–06, serta CUS-01–04 dan CUS-08. Muhamad Husni Al Muhjiri menyetujui bentuk respons berikut sebagai usulan M01 untuk review M03/M05 pada 14 Desember 2026. Decoder ada di `lib/customer/contract.ts`. [ADR 0001](docs/adr/0001-proyeksi-publik-titik-akses.md) mencatat alasan dan status keputusan.

```ts
type PublicAccessPointResponse = {
  data: {
    business: { name: string; googleReviewUrl: string | null; logoUrl?: string | null };
    accessPoint: { label: string; visitType: "dine_in" | "takeaway" };
    aspects: Array<{ id: string; label: string }>;
    menus: Array<{ id: string; name: string; category?: string | null }>;
  };
};
```

| Bagian | Usulan untuk disepakati |
|---|---|
| Identitas publik | Berikan nama bisnis dan label titik sebagai teks nonkosong. Batasi payload ke bidang publik di atas. Nama `isFixture` dipakai fixture lokal. |
| Gambar profil | `business.logoUrl` adalah usulan opsional untuk ditinjau M02/M03. Jika tersedia, kembalikan URL HTTPS untuk gambar publik dari penyimpanan yang disetujui tim. Gunakan `null` atau abaikan field pada bisnis tanpa gambar. M01 menampilkan ikon cadangan apabila gambar tidak tersedia, tidak valid, atau gagal dimuat. |
| Aspek | Urutkan sesuai konfigurasi bisnis untuk tipe kunjungan. Gunakan UUID unik per daftar. Pada baseline BR-05, dine-in memiliki kebersihan dan kenyamanan, sedangkan takeaway memiliki kemasan. Pertahankan ID agar POST bisa memverifikasi pilihan yang pelanggan terima. |
| Menu | Kembalikan menu aktif dari bisnis yang terikat ke titik dan gunakan UUID unik per daftar. Katalog kosong memakai `[]`, sehingga pelanggan tetap bisa memberi rating umum. |
| Google Review | Kembalikan `null` saat URL belum dikonfigurasi. Gunakan URL HTTPS yang lolos allowlist tim. Pertahankan nilai yang sama untuk setiap skor pelanggan. |
| Status dan cache | Gunakan `200 { data: … }` untuk titik aktif pada bisnis aktif. Gunakan respons `404 { error: { code: "NOT_FOUND", message: string } }` yang sama untuk token tidak dikenal, titik nonaktif, dan bisnis suspended. Usulan header `Cache-Control: no-store` berlaku pada respons sukses dan error agar perubahan status segera tercermin. Endpoint publik memakai rate limit server dengan HTTP 429. |

**Review M03.** Cocokkan proyeksi publik, UUID, aturan nilai kosong, respons status, dan cache dengan handler Supabase. Untuk gambar opsional, resolve URL dari profil publik bisnis yang ditentukan token. Uji menu bisnis lain dan menu arsip melalui GET serta POST.

**Review M05.** Cocokkan sumber label dan `visitType`, resolve token dari QR/NFC, dan pastikan penonaktifan titik atau penangguhan bisnis menghasilkan 404 untuk tautan yang sama.

**Verifikasi draf.** Enam request ke server mock lokal menghasilkan tiga HTTP 200 untuk dine-in dengan lima aspek dan lima menu, takeaway dengan empat aspek dan lima menu, serta takeaway dengan katalog kosong. Ketiga kasus token tidak tersedia menghasilkan HTTP 404 dengan kode `NOT_FOUND`. Seluruh respons memiliki header `Cache-Control: no-store`. Verifikasi pada endpoint bersama menunggu review M03/M05.

UI menampilkan pesan terpisah ketika GET mendapat HTTP 429. Pada HTTP 429 saat POST, retry menggunakan isian dan kunci pengiriman sebelumnya. Uji browser mensimulasikan HTTP 429 di kedua endpoint.

Rekomendasi commit setelah integrasi lokal tervalidasi: `feat(customer): implement public NFC and QR feedback flow`.
