# Gate 05 · End-to-end test results

## Lingkungan dan baseline

Branch integrasi memakai Gate 04 commit 3b3848ce0810673f47ed635c257a99ef3bdd2aa5 dan roadmap commit 7be40e0cf88a424162ba2ece7458c7e04947b806. Baseline bersih. Supabase lokal di OrbStack menjalankan PostgreSQL 17.6. Sebelum perubahan, tiga migrasi Gate 03–04 tercatat dan katalog berisi kuota 1/10/30. Chrome dijalankan melalui Playwright terhadap build Next.js pada loopback.

| Pemeriksaan | Baseline sebelum perubahan |
| --- | --- |
| Lint, typecheck, dan production build lokal | Lulus |
| Suite Supabase Gate 03–04 | 7/7 lulus dalam 19,3 detik |
| Suite fixture M01 | 29/29 lulus dalam 19,3 detik |

## Skenario persisten Gate 05

1. Registrasi dari landing, onboarding Free, ubah profil/tambah menu, dua tipe titik, dua kunjungan guest, kirim dua menu per feedback, retry sesudah commit, inbox dan tindak lanjut, arsip, analitik, serta logout/login.
2. Pending Business yang diselesaikan dari receipt, replay terminal, kuota Business/Pro/Free, penolakan downgrade over-limit dan sukses setelah titik dinonaktifkan. Dua proses Next.js berurutan membaca paket, feedback, dan transaksi yang sama.
3. Expiry Pro, penolakan lintas tenant, histori admin terfilter, suspend/aktif kembali, deaktivasi titik, audit, dan histori feedback tetap tersedia.
4. Downgrade Free dan pembuatan titik paralel melewati lock bisnis yang sama. Tes menerima urutan transaksi mana pun selama kombinasi hasil dan kuota konsisten.

Tes memakai tenant dan akun sintetis. Untuk expiry, tes mengatur masa berlaku akun sintetis dengan SQL agar proses dapat diuji tanpa menunggu sebulan. Rekonsiliasi paket, deaktivasi titik, dan tampilan admin memakai jalur aplikasi normal. Retry pelanggan memutus respons pertama setelah PostgreSQL menyimpan kiriman, lalu memverifikasi respons kedua membawa receipt asli.

[Suite Gate 05](../../m01-preview/persistent-tests/journeys.spec.ts) · [Suite rollback dan restart Gate 03](../../m01-preview/persistent-tests/durability.spec.ts) · [Suite konsolidasi Gate 04](../../m01-preview/persistent-tests/modules.spec.ts)

## Bukti database

- [Onboarding, feedback dan agregat](../../m01-preview/evidence/gate05/feedback-database.json)
- [Subscription, kuota dan restart](../../m01-preview/evidence/gate05/subscription-database.json)
- [Expiry dan audit admin](../../m01-preview/evidence/gate05/expiry-admin-database.json)
- [Balapan downgrade dan pembuatan titik](../../m01-preview/evidence/gate05/downgrade-quota-race.json)

## Hasil pada build akhir

| Pemeriksaan | Hasil aktual |
| --- | --- |
| Migrasi 20261218000400 pada Supabase lokal | PASS melalui Supabase CLI 2.98.2 dengan migration up --local. |
| Lint, typecheck, build production lokal | PASS ketiganya pada Next.js 16.5.0. |
| Playwright dengan Supabase | **11/11 PASS dalam 49,7 detik**. Empat tes Gate 05 dan tujuh regresi Gate 03–04. |
| Playwright M01 dengan fixture | **29/29 PASS dalam 19,3 detik** pada salinan build yang sama. |
| Pemindaian kunci server | 74 aset bundle browser diperiksa. Nol kecocokan dengan nilai kunci backend lokal. |

Uji awal mengungkap dua masalah alur. Histori admin dibatasi 100 sebelum filter bisnis, sehingga entri Pro yang lebih lama tidak terlihat meski status SQL sudah expired. Filter kini diterapkan server sebelum batas hasil. Dua perubahan status inbox yang dilakukan segera setelah satu sama lain kadang menyimpan pilihan lama. Form sekarang menunggu aksi, memuat ulang data tanpa menghapus filter, dan menampilkan status tersimpan. Pengujian memeriksa label server, API, dan SQL sebelum melanjutkan.

[Bukti Chrome dan JSON database](GATE05_REPORT.md#bukti)
