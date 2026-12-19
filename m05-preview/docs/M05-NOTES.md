# Catatan implementasi M05

Ringkasan keputusan, bukti uji, dan sisa pekerjaan. Dokumen ini melengkapi
`docs/M05-INTEGRATION.md` yang berisi panduan merge ke repo tim.

## 1. Ruang lingkup yang dikerjakan

| Kode PRD | Status | Bukti |
| --- | --- | --- |
| ADM-01 | Selesai | `/admin` dilindungi cookie peran di server; tamu dialihkan 307 |
| ADM-02 | Selesai | Tabel bisnis dengan pencarian, filter status, pemakaian titik |
| ADM-03 | Selesai | Suspend/aktifkan + audit; resolve publik langsung 404 |
| ADM-04 | Selesai | Halaman langganan + transaksi berlabel SIMULASI |
| ADM-05 | Selesai | CRUD titik akses; batas paket ditegakkan di service (409) |
| ADM-06 | Selesai | QR SVG/PNG dari server, URL sama dengan NFC |
| ADM-07 | Selesai | Panduan tulis NFC + halaman `/f/[token]` |
| ADM-08 | Selesai | Nonaktifkan titik menutup token lama, histori tetap |
| ADM-09 | Selesai (P1) | Metrik ringkasan: bisnis, titik, feedback, pendapatan simulasi |
| ADM-10 | Selesai (P1) | Audit log untuk suspend dan perubahan titik |

BR-09 (NFC dan QR satu token = satu titik) ditegakkan oleh model data: token
melekat pada titik akses, bukan pada media. Tidak ada endpoint terpisah untuk
QR dan NFC.

## 2. Keputusan teknis

1. **Adapter service, bukan Supabase langsung.** Semua aturan bisnis berada di
   `services/*`, sehingga penggantian ke M03 tidak menyentuh komponen UI.
   Kontrak fungsi ada di `docs/M05-INTEGRATION.md` bagian 4.
2. **`publicUrl` dibentuk di server dari `APP_URL`.** Header `Host` tidak
   dipakai agar URL QR tidak dapat dimanipulasi klien. Bila `APP_URL` kosong,
   nilai fallback `http://localhost:3000` dipakai dan UI menampilkan peringatan.
3. **Token tidak pernah berubah.** Menonaktifkan lalu mengaktifkan titik
   mempertahankan token yang sama; QR/NFC yang sudah dicetak tetap valid.
4. **Batas paket dihitung dari titik aktif.** Menonaktifkan titik membebaskan
   kuota; aktivasi ulang terkena validasi yang sama.
5. **Demo auth berbasis cookie.** `httpOnly`, `sameSite=lax`, tanpa `secure`
   agar tetap bekerja pada HTTP LAN saat demo. Ini bukan mekanisme produksi.
6. **Store in-memory via `globalThis`.** Cepat untuk demo tanpa backend, tetapi
   tidak konsisten antar instance serverless (lihat bagian 5).

## 3. Bukti uji

Dijalankan pada 15 Desember 2026, Node + Next.js 16.5.1, Windows.

| Perintah | Hasil |
| --- | --- |
| `npm run typecheck` | lulus, tanpa error |
| `npm run lint` | lulus, tanpa warning |
| `npm run test` | 9/9 test lulus |
| `npm run build` | build produksi lulus, 21 route |
| `scripts/smoke.ps1` | 20/20 skenario lulus |

Cakupan unit test (`tests/m05-access-point.test.ts`):

- paket Free penuh menolak titik kedua (409);
- paket Pro menerima sampai 10 titik lalu menolak titik ke-11;
- aktivasi ulang setelah nonaktif mempertahankan token;
- isolasi tenant: pemilik lain mendapat 404;
- validasi label kosong dan `visitType` tidak dikenal;
- aspek dine-in memuat `kebersihan`, takeaway tidak;
- token nonaktif dan bisnis ditangguhkan menghasilkan `null`;
- suspend menambah audit dan mengubah metrik;
- nonaktif titik tidak mengubah histori feedback.

Cakupan smoke test: guard tamu, empat halaman admin, halaman merchant,
halaman publik, QR SVG + PNG, resolve token, penolakan owner ke endpoint admin,
limit Free, suspend/aktifkan bisnis, dan penutupan tautan setelah titik
dinonaktifkan.

## 4. Pemetaan komponen untuk merge

| Kebutuhan tim | Berkas |
| --- | --- |
| Halaman admin | `app/(admin)/admin/**` + `components/admin/**` |
| Pengelolaan titik merchant | `components/access-points/access-point-manager.tsx` |
| Dialog QR | `components/access-points/qr-dialog.tsx` |
| Resolve token publik | `app/api/v1/public/access-points/[token]/route.ts` |
| Guard sesi | `lib/api-auth.ts` + `lib/session.ts` |
| Aturan bisnis | `services/access-point.service.ts`, `services/admin.service.ts` |

`AccessPointManager` sengaja tidak memuat shell/layout, sehingga bisa
ditempelkan ke layout dashboard M02 apa adanya.

## 5. Risiko dan batasan

1. **Serverless tidak konsisten.** `globalThis` tidak dijamin dibagi antar
   instance Vercel. Untuk demo, jalankan lokal atau satu instance LAN. Untuk
   deploy, ganti store ke Supabase (M03) lebih dahulu.
2. **Limit belum atomik.** Dua permintaan bersamaan dapat melewati batas
   sebesar satu. Solusi: RPC `SELECT ... FOR UPDATE` pada baris langganan.
3. **Belum ada RBAC nyata.** Peran demo hanya cookie; tidak ada verifikasi
   identitas, rotasi sesi, atau proteksi CSRF eksplisit (POST/PATCH memakai
   JSON dan cookie `sameSite=lax`).
4. **Rate limit in-memory.** Diterapkan pada resolve publik, tetapi tidak
   bertahan lintas proses. Produksi sebaiknya memakai edge/WAF atau Redis.
5. **`/f/[token]` hanya pratinjau.** Form rating, menu, dan pengiriman feedback
   milik M01. Kontrak resolve sudah tersedia.
6. **Harga dan entitlement milik M04.** M05 hanya menampilkan dan menegakkan
   `access_point_limit`.
7. **Belum ada uji perangkat.** NFC belum dibeli; belum ada uji iPhone/Android
   maupun cetak QR fisik.

## 6. Sisa pekerjaan

- [ ] Beli tag NTAG213 (10 sticker + 2 on-metal) dan akrilik; hindari Mifare
      Classic 1K.
- [ ] Isi `APP_URL` dengan HTTPS Vercel preview atau alamat LAN, lalu cetak QR
      dan tulis NFC.
- [ ] Minta akses repo `tapreview` dan konfirmasi base branch (`develop`).
- [ ] Ganti `lib/mock/*` dan `lib/session.ts` setelah M03 siap.
- [ ] Ganti shell sementara di `app/(business)/dashboard/layout.tsx` dengan
      layout M02.
- [ ] Arahkan QR ke halaman form M01 bila sudah tersedia.
- [ ] Isi tabel bukti T-05/T-06/T-07/T-11/T-19/T-21/T-24 dengan tangkapan layar
      dan commit hash.

## 7. Cara demo 5 menit

1. `npm run dev`, buka `/demo-login`, masuk sebagai Pemilik Kopi Senja.
2. Buat titik "Meja Uji", buka QR, tunjukkan URL yang sama untuk NFC.
3. Buka `/f/[token]`, tunjukkan aspek dine-in.
4. Masuk sebagai Super Admin, tangguhkan Kopi Senja.
5. Buka ulang tautan publik: 404. Aktifkan kembali, tautan hidup lagi.
6. Masuk sebagai Pemilik Bakso Pak Adha, coba buat titik kedua: tombol
   nonaktif dan API menolak 409.
