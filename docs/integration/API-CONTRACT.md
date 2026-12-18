# Kontrak REST bersama · Gate 02

**Status** Baseline freeze untuk review PM dan M03/M05. Implementasi backend persisten masuk iterasi setelah gate ini. Acuan MASTER-PRD §10.2–10.4, BR-01–07, BR-14–16, CUS-01–08, BE-03–04, BE-06–09, dan T-06–13/T-22.

Gate 03 menerapkan kontrak ini di Route Handlers dengan Supabase lokal. [Hasil pengujian dan batas verifikasi](GATE-03-REPORT.md)

## Aturan umum

- Base path `/api/v1`. JSON memakai camelCase. Sukses memakai `{ data, meta? }` dan error memakai `{ error: { code, message, fieldErrors? } }`. Semua respons kedua route publik ini memakai `Cache-Control: no-store`.
- Kedua endpoint publik dapat dipanggil tanpa sesi merchant. Limiter lintas instance wajib sebelum data nyata. HTTP 429 memakai `RATE_LIMITED` dan `Retry-After` jika waktu retry tersedia. Gunakan pesan Indonesia yang aman dan data diagnostik tanpa nilai token atau komentar.
- DTO wire mempunyai schema Zod dan tipe TypeScript turunan di [kontrak M01](../../m01-preview/lib/customer/contract.ts). Saat adapter M03 dibangun, gunakan schema yang sama tanpa membuat tipe wire kedua. [Referensi Zod](https://zod.dev/api)

## GET `/api/v1/public/access-points/{token}`

Token opaque pada URL adalah identitas publik titik. `accessPoint.label` adalah identitas yang dilihat pelanggan; UUID internal titik dan bisnis tetap digunakan oleh API privat serta database.

```ts
type VisitType = "dine_in" | "takeaway";
type AccessPointResponse = {
  data: {
    business: { name: string; googleReviewUrl: string | null; logoUrl?: string | null };
    accessPoint: { label: string; visitType: VisitType };
    aspects: { id: string; label: string }[];
    menus: { id: string; name: string; category?: string | null }[];
  };
};
```

- `googleReviewUrl` selalu ada sebagai string atau `null`. Gunakan satu validator link tulis ulasan HTTPS dari kontrak M01 untuk profil M02 dan resolver M03/M05. Baseline saat ini menerima `search.google.com/local/writereview` dan `g.page/<slug>/review`; nilai kosong/tidak valid diproyeksikan sebagai `null`. Logo opsional menggunakan HTTPS yang lolos validator M01.
- `aspects` berisi UUID unik aspek aktif untuk bisnis serta tipe kunjungan terkait, dengan urutan `sort_order` lalu ID yang stabil. `menus` berisi UUID unik menu aktif milik bisnis. Gunakan array kosong jika suatu daftar benar-benar kosong. Label dan nama wajib terisi. Respons bebas identitas owner, role, ID tenant internal, status internal, atau histori feedback.
- Token tidak dikenal, titik nonaktif, dan bisnis suspended menggunakan respons 404 yang sama. `isFixture: true` hanya boleh muncul pada adapter uji M01 yang terisolasi. [Tes kontrak GET](../../m01-preview/tests/access-point.contract.spec.ts)

## POST `/api/v1/public/feedback`

```ts
type Rating = 1 | 2 | 3 | 4 | 5;
type FeedbackPayload = {
  accessToken: string;
  submissionKey: string;
  overallRating: Rating;
  aspectRatings: { aspectId: string; rating: Rating }[];
  menuRatings: { menuId: string; rating: Rating }[];
  comment?: string;
};
type FeedbackResponse = { data: { feedbackId: string; submittedAt: string } };
type ApiErrorResponse = {
  error: { code: string; message: string; fieldErrors?: Record<string, string> };
};
```

1. Baca JSON maksimal 64 KiB. Token berupa string nonkosong sampai 256 karakter. `submissionKey`, `aspectId`, `menuId`, dan `feedbackId` adalah UUID. Tolak field POST tambahan, termasuk bisnis, UUID titik, tipe kunjungan, dan waktu.
2. Identifikasi bisnis, titik akses dan tipe kunjungan di server dari token dan verifikasi titik serta bisnis aktif. Untuk kiriman baru, setiap aspek aktif wajib diberi tepat satu rating, menu opsional hanya dari menu aktif bisnis yang sama, dan ID duplikat ditolak. Komentar di-trim, dibatasi 1.000 menurut panjang string JavaScript/UTF-16 sesuai UI yang ada, serta kosong diperlakukan sebagai tidak diisi.
3. Gunakan transaksi yang memverifikasi titik dan menemukan kiriman lama berdasarkan pasangan `(access_point_id, submission_key)`. Pada titik/bisnis aktif, replay identik mendapat receipt awal sebelum menilai ulang menu/aspek terbaru. Jika titik sudah nonaktif atau bisnis suspended, kembalikan 404 sesuai BR-01/T-11. Payload berbeda dengan key yang sama menghasilkan 409. Bandingkan payload kanonis setelah trim komentar, normalisasi UUID, dan pengurutan detail.
4. Kiriman baru menyimpan feedback, semua detail, dan snapshot label/nama/tipe dalam satu transaksi. Respons sukses memakai UUID tersimpan dan timestamp ISO 8601 UTC/offset. Terima kasih hanya muncul setelah receipt sah. Google Review opsional tersedia untuk semua skor setelah sukses, tanpa insentif atau pengalihan otomatis. [Kontrak transaksi database](DATABASE-CONTRACT.md)

| HTTP | Kode / perilaku |
|---|---|
| 200 | GET berhasil atau POST replay identik. |
| 201 | POST menyimpan kiriman baru. |
| 404 | `NOT_FOUND`, untuk titik/token publik tidak tersedia. |
| 409 | `IDEMPOTENCY_MISMATCH`, satu key dipakai dengan isi berbeda. |
| 413 | `BODY_TOO_LARGE`, body melewati 64 KiB. |
| 422 | `VALIDATION_ERROR`, JSON tidak terbaca, field keliru, atau konfigurasi rating tidak cocok; sesuai adapter M01 saat ini. Gunakan `fieldErrors` bila pemetaan bidang tersedia. |
| 429 | `RATE_LIMITED`. Klien mempertahankan input dan kunci retry. |
| 500 | `INTERNAL_ERROR`, pesan aman tanpa stack trace. |

API privat memakai keluarga rute pada [route ownership](ROUTE-OWNERSHIP.md). Di sana gunakan 401 untuk sesi yang dibutuhkan, 403 untuk role/entitlement yang ditolak, dan 409 untuk batas titik atau konflik. Kesepakatan ini tidak mengubah wire contract route privat yang belum diimplementasikan.

## Bukti penerimaan berikutnya

| ID | Bukti yang diperlukan |
|---|---|
| T-06/T-07/T-11 | DTO dine-in dan takeaway valid, menu aktif dan scope benar, `googleReviewUrl` tetap ada, proyeksi tanpa ID internal, dan tiga kondisi unavailable sama-sama 404. |
| T-08/T-09 | Skor 1 dan 5, menu ganda/opsional dan snapshot, input tidak valid tidak menulis parsial, CTA Google opsional sesudah receipt. |
| T-10/T-22 | Dua request sekaligus satu receipt, konflik payload 409, retry setelah respons hilang, 429 dari limiter nyata, dan log tanpa input sensitif. |
| T-12/T-13 | Receipt cocok dengan baris inbox/agregat yang sama; histori tetap setelah arsip/rename menu. |

## Ekstensi privat Gate 05

- `GET /api/v1/businesses/{businessId}/subscription` tetap mengembalikan entitlement efektif dan menambahkan `expiresAt`, dengan nilai null untuk Free.
- `PATCH /api/v1/businesses/{businessId}/subscription` menerima `{ "planId": "free" }` dari owner tenant. Downgrade yang melampaui kuota tujuan memberi 409 `ACCESS_POINT_LIMIT_REACHED`. Free yang sudah aktif dapat dipilih lagi tanpa membuat transaksi pembayaran.
- `POST /api/v1/businesses/{businessId}/subscription/simulate` tetap menerima paket berbayar dan outcome. Pending menjadi terminal dengan referensi dan metode asli. Pengulangan outcome identik mengembalikan transaksi yang sama. Perubahan paket dan kuota berbagi lock per bisnis.
- `GET /api/v1/businesses/{businessId}/analytics` menambahkan flag `advanced`, `byVisit`, dan `byAccessPoint`. Kedua daftar hanya berisi data bila server mengizinkan analitik lanjutan untuk tenant tersebut.
- `GET /api/v1/admin/subscriptions?businessId={uuid}` memfilter riwayat status dan simulasi di server sebelum menerapkan batas hasil. Parameter opsional tetap memerlukan role super admin.
