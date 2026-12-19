# Gate 05 · Handoff

PM meninjau Gate 04 sebelum pekerjaan Gate 05 dimulai. Gunakan scope Gate 05 pada Integration Roadmap resmi ketika artefaknya diberikan.

| Dependency atau keputusan | Handoff teknis |
|---|---|
| Database dan Auth bersama | Tinjau migration `20261218000300_module_consolidation.sql`, cek tenant dan entitlement, pilih environment Supabase staging, dan tentukan provisioning super admin serta konfirmasi email. |
| URL pelanggan dan hardware | Set origin HTTPS melalui `TAPREVIEW_SITE_URL`. Uji scan dan tap fisik pada URL `/f/[token]` yang identik. Usai suspend atau deaktivasi, uji kembali tautan cetak dan pastikan histori masih terlihat. |
| M02 | Prioritaskan filter lanjutan, aspek, ekspor, dan analitik lintas periode sesuai roadmap. Pertahankan agregat server dan gunakan jumlah sampel dari tabel rating terkait. |
| M04 | Review state pending dan downgrade eksplisit, aktivasi Business lintas UI, dan konten legal/kontak. Pertahankan simulasi terisolasi. |
| M05 | Review paginasi admin dan audit UI. Jangan bergantung pada API TapsHere bila penggantian target URL mencukupi. |
| QA dan roadmap | Ulangi baseline Playwright, smoke lintas modul, dan secret scan dari build bersih. PM perlu menyediakan dokumen roadmap resmi untuk pembaruan progres. |
