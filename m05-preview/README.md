# TapReview — Modul 05 (Super Admin & NFC/QR)

Implementasi mandiri modul M05 untuk proyek TapReview. Aplikasi ini berjalan
penuh tanpa backend Supabase: data memakai **seed in-memory** dan autentikasi
memakai cookie peran demo. Semua kontrak API, aturan limit, dan guard server
sudah dibentuk agar mudah ditukar ke implementasi M03.

> Status: demo lokal, bukan produksi. Tidak ada pembayaran nyata, tidak ada
> data pelanggan asli, dan belum terhubung ke Supabase.

## Menjalankan

```bash
npm install
cp .env.example .env.local
npm run dev
```

Buka `http://localhost:3000`, lalu pilih peran demo:

| Peran | Kegunaan |
| --- | --- |
| Super Admin | Monitoring bisnis, langganan simulasi, semua titik akses |
| Pemilik Kopi Senja | Paket Pro (10 titik), membuat QR/NFC baru |
| Pemilik Bakso Pak Adha | Paket Free (1 titik), dipakai untuk demo batas paket |

## Perintah

```bash
npm run dev        # server lokal
npm run build      # production build
npm run start      # jalankan hasil build
npm run lint       # ESLint
npm run typecheck  # TypeScript tanpa emit
npm run test       # Vitest (limit, tenant, resolve, audit)
```

Uji asap terhadap build produksi (20 skenario: guard, halaman, API, QR,
limit, suspend, resolve):

```bash
npm run build
powershell -ExecutionPolicy Bypass -File scripts/smoke.ps1
```

## Yang sudah diimplementasikan

| Requirement PRD | Implementasi |
| --- | --- |
| ADM-01 | Layout `/admin` memeriksa cookie peran di server, bukan hanya UI |
| ADM-02 | Tabel bisnis: pemilik, paket, status, pemakaian titik, feedback |
| ADM-03 | Suspend/aktifkan bisnis + audit; resolve publik langsung menolak |
| ADM-04 | Halaman langganan + transaksi demo berlabel simulasi |
| ADM-05 | CRUD titik akses merchant dengan limit server (409) |
| ADM-06 | QR SVG/PNG dibuat server dari URL token yang sama |
| ADM-07 | Panduan tulis NFC + halaman resolve `/f/[token]` untuk uji tap |
| ADM-08 | Nonaktifkan titik → token lama 404, histori tetap |
| ADM-09 (P1) | Statistik platform dasar di ringkasan admin |
| ADM-10 (P1) | Audit log untuk suspend dan perubahan titik |

## Struktur penting

```text
app/(admin)/admin/                       dashboard super admin
app/(business)/dashboard/access-points/  pengelolaan titik akses merchant
app/f/[token]/                           pratinjau resolve token publik
app/api/v1/                              kontrak REST modul M05
components/admin/                        tabel dan shell admin
components/access-points/                manager titik akses + dialog QR
lib/mock/                                seed dan store in-memory
services/                                aturan bisnis (limit, tenant, audit)
tests/                                   Vitest
docs/M05-INTEGRATION.md                  panduan merge ke repo tim
```

## Kontrak API

Prefix `/api/v1`. Semua respons sukses `{ data, meta? }`, error
`{ error: { code, message, fieldErrors? } }`.

| Method | Path | Akses |
| --- | --- | --- |
| POST/DELETE | `/demo/session` | Publik (hanya demo) |
| GET/POST | `/businesses/{id}/access-points` | Pemilik bisnis / admin |
| PATCH | `/businesses/{id}/access-points/{pointId}` | Pemilik bisnis / admin |
| GET | `/access-points/{pointId}/qr?format=svg\|png` | Pemilik bisnis / admin |
| GET | `/public/access-points/{token}` | Publik, rate limited |
| GET | `/admin/overview` | Super admin |
| GET | `/admin/businesses` | Super admin |
| PATCH | `/admin/businesses/{id}` | Super admin |
| GET | `/admin/subscriptions` | Super admin |
| GET | `/admin/access-points` | Super admin |
| PATCH | `/admin/access-points/{id}` | Super admin |

`publicUrl` selalu dibentuk di server dari `APP_URL`, bukan dari header
`Host`, untuk mencegah URL QR yang dapat dimanipulasi.

## Batas yang disengaja

- Data hilang saat server restart (in-memory). Jangan pakai untuk produksi.
- Limit titik akses belum atomik lintas proses; versi Supabase wajib memakai
  RPC dengan `SELECT ... FOR UPDATE` pada baris langganan.
- `/f/[token]` hanya pratinjau resolve; form feedback milik M01.
- Harga/paket hanya ditampilkan; sumber kebenaran tetap registry M04.
- QR mengarah ke `localhost` sampai `APP_URL` diisi alamat LAN/HTTPS.

## Uji cepat

1. Masuk sebagai Pemilik Kopi Senja → buat titik → buka QR → scan.
2. Masuk sebagai Super Admin → tangguhkan Kopi Senja → buka QR lama, harus 404.
3. Masuk sebagai Pemilik Bakso → tombol buat titik nonaktif karena limit Free.
4. `npm run test` untuk bukti aturan limit, tenant, dan suspend.
