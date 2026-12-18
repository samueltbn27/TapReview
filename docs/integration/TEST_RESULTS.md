# Gate 04 · Actual test results

## Before checkpoint

| Pemeriksaan | Hasil |
|---|---|
| `npm run lint`, `npm run build`, `npm run typecheck` | PASS |
| Supabase persisten Gate 03 | 4/4 PASS dalam 12,3 detik |
| Fixture M01 | 29/29 PASS dalam 16,8 detik |

## After consolidation

| Pemeriksaan | Hasil akhir |
|---|---|
| `npm ci --ignore-scripts --no-audit --no-fund --offline` | PASS. Instalasi npm bersih di folder sementara. Peringatan deprecation ESLint baseline tetap ada. |
| `npm run lint`, `npm run build`, `npm run typecheck` | PASS. Build prod lokal Next.js 16.5.0, satu route table. |
| Supabase migration `20261218000300` | PASS dengan `supabase migration up --local`, CLI 2.98.2 dan PostgreSQL 17.6 dari stack Gate 03. |
| `npm run test:persistent` | 7/7 PASS dalam 22,3 detik. Empat regresi Gate 03 dan tiga skenario lintas modul Gate 04 pada Supabase persisten. |
| `npm run test:e2e` | 29/29 PASS dalam 14,9 detik pada Chrome, fixture dan build production lokal. |
| Responsivitas landing/login/register | PASS. Chrome tidak menemukan overflow horizontal pada 320, 390, 768, 1024 dan 1440 px. |
| Kunci server | 74 berkas bundle browser dipindai dengan nilai aktual kunci server. Nol kecocokan. `.env.local` diabaikan Git. |
| `git diff --check` | PASS. |

Suite persisten memakai merchant/admin sintetis dan browser Chrome. Pengujian QR membuktikan bahwa PNG unduhan cocok dengan hasil encoder untuk URL publik yang ditampilkan, dan bahwa URL yang sama tetap valid saat label/tipe diubah. Pemindaian dari kamera ponsel dan tap kartu fisik menunggu gate perangkat.

Suite fixture sempat menemukan race pemindahan fokus heading setelah langkah dan submit. Setelah fokus dilakukan pada fase layout pasca-render, suite asli lulus tanpa mengubah assertion. Smoke admin awal memperlakukan live region global Next sebagai alert halaman. Assertion akhir memeriksa area utama dan endpoint server.

[Skenario smoke Gate 04](../../m01-preview/persistent-tests/modules.spec.ts) · [Regresi M01](../../m01-preview/tests/customer.spec.ts)
