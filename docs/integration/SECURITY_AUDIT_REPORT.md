# Gate 06 · Defensive security audit

Scope mencakup M01–M05, route handlers, server actions, Supabase Auth, grants/RLS/RPC, dependency dan konfigurasi release. Role dan data uji sintetis dijalankan hanya pada Supabase dan Chrome lokal. Penilaian severity di bawah merujuk ke dampak pada TapReview dan cakupan yang diverifikasi.

| Severity awal | Temuan dan komponen | Mitigasi dan verifikasi |
| --- | --- | --- |
| Medium | REST privat membaca body JSON tanpa batas byte aplikasi. POST feedback sudah mempunyai batas 64 KiB. | Satu pembaca streaming menegakkan 16 KiB untuk API privat dan 64 KiB untuk publik. Keduanya memberi 413 pada batas yang terlampaui dan 422 untuk JSON tidak valid. E2E memeriksa respons terstruktur dan tidak memaparkan detail runtime. |
| Medium | Mutasi API sesi menerima request tanpa Origin dengan pemeriksaan Fetch Metadata yang longgar. | Tolak metadata cross-site dan same-site. Cocokkan Origin dengan origin aplikasi. Klien lokal tanpa Origin memakai JSON dan tetap harus punya sesi serta otorisasi. Uji permintaan lintas origin ditolak 403 sebelum mutasi. Server actions tetap memakai proteksi framework dan pemeriksaan owner/admin. |
| Medium | Header mitigasi clickjacking, MIME sniffing dan CSP dasar belum didefinisikan dari satu tempat. | Tambah frame-ancestors, base-uri, form-action, dan object-src, serta X-Frame-Options, nosniff, no-referrer dan Permissions-Policy. Hilangkan X-Powered-By. Jalur sesi diberi private/no-store dan API data memakai no-store. E2E menguji header produksi lokal. |
| Medium | Mode fixture dan rewrite origin bisa salah dikonfigurasi saat hosting. | Fixture hanya di luar Vercel dengan flag eksplisit dan backend loopback atau kosong. Rewrite upstream gagal pada konfigurasi Vercel. Origin loopback dilarang untuk URL kanonis Vercel. Tes menjalankan marker Vercel production di loopback dengan flag fixture aktif dan membuktikan token fixture serta simulasi tetap 404. |
| Informasional | Server client dengan hak istimewa dipakai pada write publik dan simulasi. | Import server-only dipertahankan, RPC publik discope oleh token, simulasi discope ke owner dan flag environment. Grants bersih membatasi RPC sensitif pada role server. Customer guest, dua owner serta admin diuji secara positif dan negatif. |
| Informasional | JSX JSON-LD ditemukan dalam landing M04. | Input berasal dari metadata deployment dan konstanta situs. Serialisasi melakukan escape karakter pembuka tag. Review kode mengklasifikasikannya sebagai marker yang sah, bukan injeksi input pelanggan. |

## Audit otomatis

- `npm audit --json` berhasil dari registry dengan **0 critical, 0 high, 0 moderate, 0 low** pada lockfile yang diuji.
- Pemindaian Gitleaks untuk Git history dan salinan tracked/untracked non-ignored melaporkan nol temuan. Output dipindai dengan redaksi dan tidak menampilkan isi rahasia.
- Semgrep 1.187.0 menyelesaikan 74 aturan TypeScript pada 112 berkas aplikasi tanpa temuan atau error. Error startup awal diatasi dengan bundel CA sistem dan folder log/settings sementara. Pemindaian memakai aturan publik `p/javascript` dan telemetry dinonaktifkan. ESLint dengan aturan defensif evaluasi kode dan review sumber turut dilakukan lokal.
- Verifikasi SQL menginventarisasi 12 tabel dengan RLS, lima FK komposit tenant pada feedback, indeks unik parsial subscription aktif, larangan update role/skor owner, dan grants RPC untuk pengguna serta service role.

## Residual risk

- Stack uji memakai Supabase Auth lokal. Reload dan cookie yang sudah kedaluwarsa diperiksa di Chrome. Konfirmasi email/SMTP Cloud, key rotation, dan konfigurasi TTL/refresh pada Supabase Cloud memerlukan smoke Gate 07.
- CSP dasar membatasi framing, perubahan base URL, form lintas origin dan object. CSP nonce ketat tidak menjadi bagian dari penerimaan lokal ini.
- Rate limiter menggunakan penghitung PostgreSQL yang atomik dengan batas per token dan global. Beban serverless aktual, kebijakan kapasitas tenant dan pemantauan Vercel masih akan divalidasi di Preview.
- Token titik adalah locator publik dan URL logo eksternal dimuat oleh browser dengan no-referrer. Logs produksi dan bukti perangkat perlu menghindari salinan token atau data pelanggan.

[Kontrak Auth dan RLS](AUTH-RLS-MATRIX.md) · [Runbook](DEPLOYMENT_RUNBOOK.md) · [Referensi header Next.js](https://nextjs.org/docs/app/api-reference/config/next-config-js/headers) · [Checklist keamanan Supabase](https://supabase.com/docs/guides/security/production-checklist)
