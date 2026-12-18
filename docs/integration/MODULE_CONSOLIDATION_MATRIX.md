# Gate 04 · Module consolidation matrix

Semua tujuan berada dalam aplikasi `m01-preview/` pada branch `integration/tapreview-mvp`. Snapshot donor dibaca dengan `git archive` dari ref lokal. Folder dan ref donor tetap tersedia.

| Modul | Baseline donor | Tujuan integrasi | Sumber data dan keputusan adaptasi |
|---|---|---|---|
| M01 Customer Feedback | `feature/customer@cf997cc` dan recovery pada checkpoint `00c6fc8` | `/f/[token]`, dua endpoint publik | Resolver, payload dan receipt Gate 03 dipertahankan. Perbaikan fokus sukses mengikuti commit DOM React. Fixture tetap untuk suite M01. |
| M02 Business Dashboard | `feature/business-dashboard@a7ec802` | `/dashboard`, `/dashboard/feedback`, menu, settings dan analytics | Navigasi dan pola kartu/rating donor masuk ke shell yang memakai sesi Gate 03. Inbox membaca snapshot dan mempunyai paginasi serta filter. Menu dan profil bermutasi melalui RPC owner. Agregat berasal dari PostgreSQL dan mengikuti entitlement. |
| M03 Backend/Auth | ERD dan kontrak Gate 02, fondasi runnable Gate 03 | Auth, proxy dan REST bersama | Supabase Auth/RLS yang ada diteruskan. Migration Gate 04 menambah mutasi domain dan agregat. Kontrak publik M01 serta transaksi feedback tetap satu implementasi. Source donor M03 runnable tidak ditemukan. |
| M04 Landing/Subscription | `feature/landing-subscription@596d8cd` | `/`, `/harga`, `/akses/*`, checkout, payment, receipt dan `/dashboard/subscription` | Komponen, copy, gaya dan aset hardware donor diport. Katalog/pricing estimator menerima data paket Supabase. Simulasi memakai RPC dan transaksi yang sama dengan API. Auth bersama mempertahankan pilihan paket berbayar melalui login. |
| M05 Super Admin/NFC/QR | `feature/admin-nfc-qr@d25c6fb` | `/dashboard/access-points`, `/admin/*`, REST admin dan QR | Pola QR berisi gambar, URL dan unduhan donor dipakai di dialog native. Titik, role, paket, audit dan monitoring berasal dari Supabase. QR encode URL stabil yang sama dengan target NFC. |
