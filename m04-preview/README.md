# TapReview

**Tap, Share, Improve.**

TapReview adalah prototipe platform feedback pelanggan berbasis NFC dan QR Code untuk kafe, restoran, dan UMKM. Landing page ini dibuat untuk proyek Kewirausahaan ITENAS Bandung 2026 oleh Samuel Tambunan (Web Developer & Business Management).

## Pengembangan lokal

Gunakan Node.js 20.9 atau lebih baru dan npm.

```powershell
npm ci
npm run dev
```

Lockfile awal disusun dari cache npm Windows x64. Untuk pertama kali menyiapkan proyek di platform lain, jalankan `npm install` dengan akses registry agar npm dapat menambahkan paket native platform tersebut.

Buka [localhost:3000](http://localhost:3000). Jika PowerShell membatasi `npm.ps1`, gunakan `npm.cmd` pada perintah di atas dan di bawah.

```powershell
npm run lint
npm run typecheck
npm run build
npm run start
```

Jalankan lint dan pemeriksaan tipe sebelum build. Hentikan server dev terlebih dahulu sebelum menguji production build di port yang sama. Proyek ini belum memiliki skrip `npm test`.

## Mengubah halaman

| Lokasi | Isi |
| --- | --- |
| `app/(marketing)/page.tsx` | Urutan section, metadata halaman, dan structured data. |
| `app/layout.tsx` | Bahasa halaman, metadata dasar, dan stylesheet global. |
| `components/landing/` | Satu komponen per section. Komponen bersama menangani heading, tombol tautan, logo, ikon, dan visual demo. |
| `components/ui/button.tsx`, `components.json`, `lib/utils.ts` | Varian Button dengan pola shadcn/ui, konfigurasi komponen, dan penggabungan kelas. |
| `app/globals.css` | Token desain, Tailwind CSS, tipografi, navigasi, tombol, dan gaya dasar. |
| `app/landing-sections.css`, `app/product-visuals.css` | Layout section responsif dan ilustrasi produk. |
| `data/marketing.ts` | Fitur, alur, pasar, perangkat, layanan, keunggulan, serta FAQ. |
| `config/plans.ts` | Katalog bersama untuk harga, limit titik akses aktif, dan fitur tiap paket SaaS. |
| `config/site.ts` | Identitas proyek, kontak, tujuan integrasi, dan pesan fallback. |
| `app/akses/[tujuan]/page.tsx` | Halaman fallback untuk tautan yang menunggu modul atau informasi resmi. |
| `app/subscription/` | Preview lokal registrasi Free, checkout, dan simulasi pembayaran dari katalog server. |
| `app/robots.ts`, `app/sitemap.ts` | Metadata perayapan dan daftar halaman publik. |
| `app/icon.png`, `public/tapreview-social.png` | Ikon tab dan gambar berbagi. |

Teknologi utama ialah Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui, dan Lucide. Skrip dev dan build menggunakan webpack agar pemrosesan PostCSS berjalan di lingkungan lokal Windows. Section menggunakan Server Components, dengan komponen klien untuk navigasi aktif dan menu mobile. FAQ menggunakan disclosure bawaan browser.

### Komponen landing page

| File di `components/landing/` | Fungsi |
| --- | --- |
| `navbar.tsx` | Navigasi sticky, indikator section aktif, dan menu mobile. |
| `hero.tsx` | Headline, CTA, dan ilustrasi produk. |
| `problems.tsx`, `about.tsx` | Masalah bisnis, solusi TapReview, dan pengantar platform. |
| `features.tsx`, `how-it-works.tsx` | Rancangan fitur dan alur dine-in serta takeaway. |
| `product-showcase.tsx`, `product-visuals.tsx` | Pratinjau feedback dan dashboard, ilustrasi perangkat, dan grafik demo. |
| `target-market.tsx`, `hardware.tsx` | Segmen bisnis dan rancangan harga perangkat NFC. |
| `services.tsx`, `pricing.tsx` | Layanan Software House, model pendapatan, paket, dan tabel perbandingan. |
| `advantages.tsx`, `faq.tsx` | Keunggulan produk dan daftar pertanyaan yang dapat dibuka. |
| `final-cta.tsx`, `footer.tsx` | CTA akhir, navigasi tambahan, dan informasi proyek serta legal. |
| `action.tsx`, `brand.tsx`, `icons.tsx`, `section-heading.tsx` | Tautan bergaya tombol, identitas merek, pemetaan ikon, dan judul section. |

`package.json` dan `package-lock.json` mencatat skrip dan dependensi. `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, dan `postcss.config.mjs` mengatur Next.js, TypeScript, ESLint, dan Tailwind. `.gitignore` mengecualikan dependensi, output build, dan file environment lokal. `.env.example` mencantumkan nama konfigurasi opsional.

## Titik integrasi

Isi peta `integrations` di `config/site.ts` setelah jalur berikut disepakati dan tersedia.

| Modul | Kunci konfigurasi | Perilaku awal |
| --- | --- | --- |
| Customer feedback | `feedback` | Demo formulir statis di `/#demo`. Tombol modul tampil setelah route diisi. |
| Dashboard pemilik bisnis | `dashboard` | Demo dashboard statis di `/#demo`. Tombol modul tampil setelah route diisi. |
| Autentikasi | `masuk`, `daftar` | Halaman informasi tentang akses akun dan paket Free. |
| Subscription | `pro`, `business` | Halaman lama menyediakan tautan ke checkout paket terkait. |
| Kontak dan legal | `kontak`, `privasi`, `ketentuan` | Halaman informasi hingga rute atau kanal resmi tersedia. |

Salin `.env.example` ke `.env.local` ketika domain atau email resmi sudah siap. `TAPREVIEW_SITE_URL` mengaktifkan canonical URL, entri sitemap, dan gambar berbagi. `TAPREVIEW_CONTACT_EMAIL` mengarahkan CTA kontak ke alamat email resmi. Landing page berjalan tanpa kredensial Supabase.

Sebelum integrasi, sepakati URL dan kontrak navigasi antarmodul, ID bisnis dan titik akses yang dibutuhkan formulir, tujuan setelah autentikasi, serta cara meneruskan pilihan paket. Tautan Google Review, bila diaktifkan di modul feedback, tersedia secara sukarela untuk semua pelanggan, terlepas dari rating dan tanpa imbalan.

### Katalog paket bersama

Landing page dan `GET /api/v1/plans` menggunakan katalog aktif dari `config/plans.ts`. Endpoint publik mengembalikan `{ data: Plan[] }` dengan ID tetap `free`, `pro`, dan `business`. `monthlyPrice` adalah harga bulanan dalam Rupiah utuh. `accessPointLimit` menghitung titik akses aktif. `entitlements` menyimpan fitur yang termasuk dan `multiBranch: "planned"` menandai rencana fitur.

Dashboard bisnis dan admin dapat mencocokkan `planId` dari status langganan server dengan `id` di katalog. Di aplikasi yang sama, impor `planCatalog` atau `plans` dari `@/config/plans`. Untuk integrasi HTTP, ambil data dari endpoint katalog. Gunakan harga dari katalog server saat menyiapkan simulasi dan validasi limit ketika data bisnis terhubung. Matriks fitur mengikuti draf PRD dan perlu disepakati tim sebelum integrasi produksi.

### Kontrak status langganan (WEB-07)

`createSubscriptionStatusService` di `lib/subscription-service.ts` menyiapkan satu jalur baca server untuk Merchant Dashboard dan Super Admin. Preview M04 memakai layanan yang sama dengan sumber data sesi demo. Untuk mengaktifkan integrasi lintas modul, buat implementasi `SubscriptionSource` dengan layanan M03 setelah tersedia di repo tim.

| Pemakai | Panggilan dan sumber data |
| --- | --- |
| M03 setelah registrasi | Setelah sesi pemilik terverifikasi dan bisnis tersedia, panggil `onboardMerchant()`. `ensureFreeSubscription` harus atomik dan idempoten, serta mempertahankan paket efektif yang sudah ada. |
| M02 Merchant Dashboard | Panggil `readForMerchant()`. ID bisnis berasal dari sesi server yang sudah diverifikasi M03. |
| M05 Super Admin | Panggil `readForAdmin(businessId)` untuk bisnis yang ditampilkan. Layanan memerlukan sesi `super_admin`. |
| Sumber bersama M03 | Implementasikan `readBusinessSubscription(businessId)` dengan record efektif dari `business_subscriptions` dan data paket terkait dari `plans`. Hitung titik aktif dari `access_points` untuk bisnis yang sama. Verifikasi hak akses di server dan database. |

Kedua dashboard menerima `status`, `planId`, `planName`, `accessPointLimit`, `activeAccessPoints`, `remainingAccessPoints`, dan `expiresAt`. Jika paket sudah berakhir atau tidak aktif, paket aktif kosong dan batas efektif nol. Jumlah titik berketerangan `null` jika belum tersedia di preview. Status pembayaran simulasi tersimpan terpisah dari status paket aktif.

### Pemilihan dan konfirmasi paket

Pilih paket dari `/#harga`. Free mengarah ke registrasi, konfirmasi langganan, lalu ringkasan Merchant Dashboard preview. Pro dan Business langsung membuka checkout dengan kolom email dan nama bisnis yang kosong. Isi data bisnis fiktif dan pilih metode pembayaran. Konfirmasi dapat disimulasikan berhasil, gagal, atau batal. Hanya status simulasi yang berubah pada paket berbayar.

Jalankan alur ini dengan `npm run dev` pada server lokal. Untuk menguji hasil build melalui `npm run start` di localhost, set `TAPREVIEW_SUBSCRIPTION_PREVIEW=1`. Profil dan transaksi fiktif tersimpan dalam memori proses selama sesi preview. Modul autentikasi dan Merchant Dashboard tim memiliki titik integrasi terpisah.

## Pemeriksaan di browser

Uji lebar 320, 375, 640, 768, 1024, dan 1440 piksel. Periksa navigasi sticky, menu mobile, fokus keyboard, tautan demo, accordion FAQ, dan keterbacaan tabel paket. Buka tujuan Masuk, Mulai Gratis, Pilih Pro, Pilih Business, Hubungi Kami, Privacy Policy, dan Terms of Service. Periksa konsol browser dan pastikan halaman dapat bergulir tanpa overflow horizontal.
