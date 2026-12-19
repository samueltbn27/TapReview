# Gate 06 · Handoff QA dan security

Gate 06 dimulai setelah review PM. Gunakan [Integration Roadmap](../INTEGRATION_ROADMAP.md) sebagai sumber status.

| Area | Baseline dan tindak lanjut review |
| --- | --- |
| Regresi MVP | Jalankan suite persisten dan fixture dari build yang sama. Pisahkan bukti fixture, local Supabase dan browser. Uji ulang browser yang tersedia, keyboard, fokus, kontras, reduced motion, dan loading/error/retry. |
| Isolasi dan authorization | Mulai dari bukti dua tenant, admin, guest, dan database sintetis Gate 05. Review grants migration 20261218000400, RPC downgrade Free, cakupan tenant receipt, dan operasi yang memakai client server. |
| Kuota dan idempotensi | Pertahankan tes balapan perubahan paket dengan slot titik, kuota Free/Pro/Business, expiry, terminal outcome simulasi dan retry feedback. Pertimbangkan beban lingkungan staging sesuai kontrak yang disepakati. |
| Konfigurasi dan privasi | Periksa kunci server, strategi rotasi, rate limiter, log tanpa token/PII, Auth redirect dan konfirmasi email, serta kesiapan backup/rollback. |
| Rilis serta perangkat | Gunakan aturan PM untuk Gate 07 dan 08. Bukti Gate 05 berasal dari integrasi aplikasi dan simulasi lokal. |

[Matriks integrasi bisnis](BUSINESS_INTEGRATION_MATRIX.md) · [Known issues](KNOWN_ISSUES.md)
