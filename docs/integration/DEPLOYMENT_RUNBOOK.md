# TapReview · Runbook deployment Gate 07

Gate 07 membutuhkan persetujuan PM untuk langkah remote. Gunakan tenant sintetis pada Preview dan domain uji terpisah sampai rilis disetujui. Verifikasi perangkat fisik mengikuti Gate 08.

## 1. Kandidat rilis

- Gunakan satu commit yang ditinjau PM dari branch integrasi. Di Vercel pilih framework Next.js dan Root Directory `m01-preview/`.
- Set Node.js 24.x, install `npm ci`, build `npm run build`. Untuk verifikasi lokal gunakan `npm run start`. Untuk produksi Vercel menjalankan hasil build melalui runtime Next.js. Jangan mengatur command produksi ke dev server.
- Ulangi lint, typecheck, build, suite fixture terisolasi dan suite persisten terhadap Supabase uji. Simpan hash, status dan durasi pengujian. [Node.js pada Vercel](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) · [Project Vercel](https://vercel.com/docs/projects)
- Sebelum formulir dibuka untuk pelanggan nyata, konfirmasi kanal kontak, kebijakan privasi dan ketentuan layanan yang disetujui PM. Preview sintetis boleh memakai halaman informasi yang tersedia.

## 2. Supabase Cloud sebelum deploy aplikasi

1. PM dan M03 menyetujui project staging, project tujuan, kapasitas dan mekanisme backup. Cek project reference secara independen. Pisahkan Auth, database, dan key antar lingkungan.
2. Buat atau verifikasi backup terbaru yang dapat dipulihkan. Catat waktu snapshot, retention, cakupan Auth/schema/data, akses operator, dan siapa yang berhak melakukan restore. Pada paket tanpa backup terkelola yang sesuai, gunakan dump logis terverifikasi oleh operator. Simpan backup terenkripsi di luar Git. Uji pemulihan hanya pada lingkungan terisolasi.
3. Dari `m01-preview/`, periksa status dan urutan migration `20261218000100` → `20261218000200` → `20261218000300` → `20261218000400`. Gunakan Supabase CLI yang mendukung `config.jsonc`. Setelah izin, link target yang disetujui, periksa `supabase migration list`, dan tinjau rencana `supabase db push --dry-run` sebelum operator menjalankan push migration. Gunakan opsi dry-run pada CLI yang terpasang. Katalog dasar ditulis oleh migrasi. Data tenant sintetis tidak disalin ke produksi.
4. Verifikasi paket 0/29.000/79.000, limit 1/10/30, satu paket efektif, RLS, grants, policy tenant, indeks, dan RPC sesuai matriks. Jalankan Security Advisor pada project yang disetujui saat Gate 07. Gunakan role administratif yang diprovision terpisah dari registrasi.
5. Di Auth, tetapkan Site URL HTTPS stabil, allowlist callback `/auth/callback` dan `/auth/confirm` sesuai alur yang dipakai, serta variasi parameter paket yang benar-benar dipakai. Gunakan origin staging terpisah untuk Preview. Uji URL yang diterima dan ditolak, konfirmasi email dengan SMTP sesuai keputusan PM, refresh sesi, dan logout. [Deployment Supabase](https://supabase.com/docs/guides/deployment) · [Redirect Auth](https://supabase.com/docs/guides/auth/redirect-urls) · [Backup Supabase](https://supabase.com/docs/guides/platform/backups) · [Checklist Supabase](https://supabase.com/docs/guides/deployment/going-into-prod)

## 3. Konfigurasi Vercel

| Variabel | Nilai yang harus diverifikasi |
| --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | URL HTTPS Supabase untuk environment yang sama |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Publishable key untuk project yang sama |
| SUPABASE_SECRET_KEY | Key backend, scope environment server. Jangan memakai awalan NEXT_PUBLIC |
| TAPREVIEW_SITE_URL | Satu origin HTTPS kanonis, tanpa path, query atau fragment |
| TAPREVIEW_CONTACT_EMAIL | Opsional, alamat resmi tim |
| TAPREVIEW_MOCK | 0 |
| TAPREVIEW_SUBSCRIPTION_PREVIEW | 1 hanya untuk Preview terisolasi yang disetujui. 0 untuk Production |
| TAPREVIEW_PUBLIC_API_ORIGIN | Kosong pada arsitektur satu origin |
| TAPREVIEW_TEST_DATABASE_URL dan TAPREVIEW_CONTRACT_* | Dibiarkan kosong pada hosting |

Atur variable lewat lingkungan hosting. Jangan mencetak key atau database URL pada logs atau screenshot. Lakukan deploy Preview dari kandidat rilis setelah database tersedia. Pastikan Deployment Protection tidak memblokir form guest saat pengujian yang disetujui. Gunakan domain produksi hanya setelah smoke dan review PM. [Production security checklist Supabase](https://supabase.com/docs/guides/security/production-checklist)

## 4. Smoke dan observability

- Gunakan HTTPS `/`, `/api/v1/plans` dan signin sebagai pemeriksaan deployment serta akses database. Uji sesi guest, owner dan admin dari profile browser terpisah. Pastikan fixture token memberikan 404 dan mutasi simulasi ditolak pada Vercel Production.
- Buat titik sintetis dan cocokan URL/tipe pada resolver. Submit, replay, receipt, inbox dan monitoring harus membaca database yang sama. Uji 404 untuk titik nonaktif dan bisnis suspended. Unduh QR dan verifikasi destinasi origin kanonis melalui decoder.
- Catat waktu, environment, hash, status HTTP dan identifier deploy. Jaga komentar, token lengkap, sesi, email, key dan connection string agar tidak masuk bukti/log. Periksa rate limit, 4xx/5xx, Auth callback, dan waktu respons setelah deploy.

## 5. Rollback

- Jika aplikasi gagal sementara database sehat, tahan promosi dan rollback alias/traffic ke deployment stabil yang kompatibel dengan migration yang sudah diterapkan. Ulangi smoke dan cek status bisnis. [Rollback deployment Vercel](https://vercel.com/academy/vercel-foundations/deployments)
- Jika schema atau data salah, hentikan mutasi yang terdampak dan minta M03/PM memilih perbaikan forward atau pemulihan dari backup. Verifikasi recovery pada project terpisah. Sebelum restore ke target, sepakati waktu henti dan kehilangan data yang mungkin terjadi. Restore atau migration rollback remote memerlukan persetujuan terpisah.
- Simpan domain/path publik yang sama agar kartu dan QR tetap kompatibel. Jika kunci perlu dirotasi, validasi project dan environment terlebih dahulu, update server, lakukan smoke lalu cabut kunci lama sesuai kebijakan tim.
