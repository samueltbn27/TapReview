# Baseline arsitektur · Gate 02

**Status** Baseline PM untuk pengembangan berikutnya. Root aplikasi kandidat adalah `m01-preview/` dari `main@97a9276512b9666be169c7cd691684195db4db89`. Branch integrasi lokal `integration/tapreview-mvp` memakai satu `package.json` dan satu `package-lock.json`. Gate ini memulihkan M01 serta membekukan rancangan. M02–M05 tetap pada branch donor atau ERD.

## Satu aplikasi, satu sumber data

```text
m01-preview/
  app/layout.tsx                  bahasa, tema, layout root
  app/(marketing)/               landing, harga, halaman informasi
  app/(auth)/                    login dan register
  app/(customer)/f/[token]/        feedback publik M01
  app/(business)/dashboard/      dashboard merchant M02, titik M05, paket M04
  app/(subscription)/subscription/ alur checkout simulasi M04
  app/(admin)/admin/              portal admin M05
  app/api/v1/                    Route Handlers REST bersama
  components/ui/                 primitif bersama
  components/{customer,business,landing,admin,access-points}/
  lib/                           schema wire, domain/service, adapter Supabase Auth/DB
  supabase/                      config, migration dan seed berversi, sesudah review M03
```

Struktur di atas adalah tujuan, bukan pemindahan file di gate ini. Route groups tidak menambah segmen URL. Pindah satu per satu berdasarkan [route ownership](ROUTE-OWNERSHIP.md) dan [peta migrasi](MODULE-MIGRATION-MAP.md), dengan satu root layout, build config, dan metadata per area. [Dokumentasi route groups](https://nextjs.org/docs/app/api-reference/file-conventions/route-groups)

Klien feedback berbicara ke REST satu origin; server menghubungkan satu Supabase per environment untuk banyak bisnis. Identitas merchant/admin diverifikasi memakai Supabase Auth dan data dibatasi dengan grants, RLS dan guard server. Vercel menargetkan Root Directory `m01-preview` selama struktur ini dipertahankan. [Kontrak database](DATABASE-CONTRACT.md) · [Auth/RLS](AUTH-RLS-MATRIX.md) · [Vercel Root Directory](https://vercel.com/docs/builds/configure-a-build)

Gunakan TypeScript, Tailwind, shadcn/ui, Lucide, dan Recharts sesuai keputusan PM. Recharts, adapter Supabase dan qrcode produksi masuk saat fitur donor yang membutuhkannya dipindah dan dependensinya direview. UI pelanggan tetap Bahasa Indonesia. Pertahankan gaya yang sudah berjalan melalui [skill TapReview](../../.agents/skills/tapreview-design/SKILL.md), aksen `#0D9488`, tombol `#0F766E`, dan QA 320/390/768/1024/1440 px. Pisahkan CSS marketing, dashboard, dan print QR dari gaya form M01.

## Toolchain dan batas pemulihan

| Area | Baseline atau keputusan |
|---|---|
| Aplikasi | Node 24.21.0, npm 11.19.0, Next 16.5.0, React 19.3.0, Webpack, ESLint 9, Playwright + Chrome. Gunakan lockfile M01 apa adanya pada Gate 02. Windows/macOS/Linux perlu validasi pemasangan bersih sebelum distribusi tim. |
| M04 `Invalid Version:` | Lockfile donor berasal dari cache npm Windows x64 menurut README. Ditemukan 73 stub optional native tanpa `version` atau `resolved` untuk platform lain; npm Arborist membaca versi kosong, termasuk contoh native SWC, Oxide, dan Lightning CSS macOS arm64. Ini konsisten dengan kegagalan `npm ci` yang sudah direproduksi di Gate 01. Bawa fitur M04 ke lockfile M01 dan perbarui dependency secara terkontrol sesudah review. [README M04](https://github.com/samueltbn27/TapReview/blob/596d8cde7d70acaa38a3c6143120494e8bea1365/m04-preview/README.md#L16) |
| M05 | Versi donor memakai Next 16.5.1, React 19.3.1, ESLint 10 dan Vitest. Gate 01 menemukan build Turbopack terhambat izin port internal, Webpack berhasil. Port kode yang dibutuhkan dan pilih versi dependency yang kompatibel bila diperlukan. |
| Tooling | GitHub MCP membaca repo dan Context7 berhasil menemukan referensi. Git, gh, Node/npm, Playwright, Chrome dan psql tersedia. `agent-browser` tidak ditemukan, maka E2E memakai Playwright. Supabase/Vercel MCP dan executable global tidak ditemukan. Cek versi CLI resmi dilakukan terisolasi, tanpa login atau link proyek. Hasilnya dicatat pada [laporan gate](GATE-02-REPORT.md). |
| Supabase | Docker CLI terpasang, daemon tidak terjangkau, dan Podman tidak ditemukan. Alternatif aman adalah project Supabase uji yang sudah disediakan tim, terpisah dari production dan memakai data sintetis. Gunakan akses yang disetujui pada iterasi berikutnya. Jika project uji belum ada, aktifkan runtime container lokal dan gunakan Supabase CLI sebelum migrasi lokal. Tidak ada provisioning pada gate ini. [Supabase lokal](https://supabase.com/docs/guides/local-development) |

## Inventaris konfigurasi

Nama dan default aman ada pada [.env.example](../../m01-preview/.env.example). Variabel kosong adalah placeholder. Gate 02 tidak menyiapkan kredensial.

| Nama | Pemakai dan aturan |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Klien SSR/client M03 setelah adapter tersedia. Gunakan pasangan dari project lingkungan yang sama. |
| `SUPABASE_SECRET_KEY` | Opsional ketika layanan M03 membutuhkan akses server khusus. Simpan hanya di runtime server. |
| `TAPREVIEW_SITE_URL` | Origin kanonik untuk QR/NFC dan metadata publik pada aplikasi gabungan. Validasi HTTPS untuk lingkungan HP. `APP_URL` dan `NEXT_PUBLIC_APP_URL` masih milik preview donor M05 dan tidak menjadi sumber kedua di aplikasi gabungan. |
| `TAPREVIEW_CONTACT_EMAIL` | Opsional untuk CTA kontak resmi M04. |
| `TAPREVIEW_MOCK`, `TAPREVIEW_SUBSCRIPTION_PREVIEW` | Default 0. Fixture hanya untuk lingkungan uji terisolasi. Backend nyata dan rilis tidak memakai role demo atau transaksi palsu. |
| `TAPREVIEW_PUBLIC_API_ORIGIN` | Opsi build untuk preview M01 yang berbicara ke backend lain. Kosongkan pada arsitektur satu origin agar rewrite `beforeFiles` tidak menutupi Route Handler terintegrasi. |
| `TAPREVIEW_CONTRACT_BASE_URL` dan empat `TAPREVIEW_*_TOKEN` | Fixture untuk mode kontrak GET pada backend uji loopback. Jangan gunakan token production. Tes bawaan tetap memakai fixture sendiri. |

Preview, staging perangkat, dan production memakai konfigurasi terpisah. Untuk staging perangkat, PM menyiapkan URL HTTPS yang dapat dibuka pelanggan tanpa sesi Vercel. Rute privat tetap harus dilindungi oleh sesi aplikasi. [Vercel environments](https://vercel.com/docs/deployments/environments) · [Kontrak NFC/QR](NFC-QR-CONTRACT.md)

**Traceability** MASTER-PRD §8–10, §17–19, NFR-01/03/04/06/08–10, T-01–04, T-21–24.
