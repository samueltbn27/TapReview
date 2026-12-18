# Pemulihan workspace · Gate 02

**Tanggal** 18 Desember 2026 WIB. PM menyetujui clone dan pembuatan branch lokal pada folder terpisah. Referensi [baseline audit](../../../AUDIT-ITERASI-01.md) dan MASTER-PRD §21/24, NFR-04/10, T-21 dan T-23.

## Backup dan verifikasi

| Item | Hasil |
|---|---|
| Workspace asal | `/Users/hoesnicodes/Downloads/TapReview`, tanpa metadata Git. |
| Backup lokal | `/Users/hoesnicodes/Downloads/TapReview/_recovery/gate02-r8wdp4ip/workspace/`. Folder induk dibatasi untuk pengguna lokal. MASTER-PRD eksternal disalin sebagai referensi di `reference/MASTER-PRD.md`. |
| Cakupan | 26.606 file reguler, 2.293 direktori, 26 symbolic links, 701.280.775 byte file reguler. Source, dokumen, evidence, bundel, dan artefak lokal yang sudah ada ikut tersalin. Folder backup dan target clone dikecualikan agar salinan tidak rekursif. |
| Verifikasi | Inventaris memuat path relatif, ukuran, mode, target symbolic link, dan SHA-256 setiap file. Inventaris asal sebelum dan sesudah copy sama dengan inventaris salinan. `INVENTORY.json` ber-SHA-256 `e63aa6093bda64363bfbd4cd1d23ed80ecdd57669af3065f191fdbd8dff24e30`. Nilai pembanding ada di `INVENTORY.sha256`. |
| Restore | Pilih file dari `workspace/`, bandingkan SHA-256 dengan inventaris dan pulihkan ke salinan kerja, dengan review terlebih dahulu jika path berubah di branch donor. Simpan pohon asli sebagai sumber pembanding. |

## Baseline Git pulih

- Clone `https://github.com/samueltbn27/TapReview.git` pada `/Users/hoesnicodes/Downloads/TapReview/integration-workspace`.
- `origin/main` dan HEAD lokal sama dengan `97a9276512b9666be169c7cd691684195db4db89`, sesuai inventaris Gate 01. Sebelum pemulihan file, status Git bersih pada branch lokal `integration/tapreview-mvp`.
- Clone menyimpan referensi remote M01 `cf997cc`, M02 `a7ec802`, M04 `596d8cd`, M05 `d25c6fb`, dan `main`. Branch `integration/tapreview-mvp` dibuat lokal. Tidak ada commit atau push Gate 02.

## Port yang terpilih

Program membandingkan daftar 42 file yang dilacak M01/design skill pada HEAD dengan backup. Tepat 18 file berbeda dan semuanya termasuk daftar hasil audit yang disetujui.

| Yang dibawa | Pemeriksaan |
|---|---|
| `app/globals.css`, `components/customer/{customer-feedback,rating}.tsx` | Byte identik dengan backup sebelum patch kontrak. Mempertahankan identitas bisnis, bintang/angka, menu chip, pemilihan dan rating, serta layout mobile. |
| `tests/customer.spec.ts` dan `.agents/skills/tapreview-design/SKILL.md` | Byte identik dengan backup. Tes label panjang, keyboard, sentuhan dan viewport tetap tersedia. |
| `evidence/QA.md` dan 12 screenshot yang diperbarui | Byte identik dengan backup. Bukti historis dipertahankan. |
| Lima screenshot tambahan dan `m01-preview/AGENTS.md` | Screenshot disalin dari backup. Isi `AGENTS.md` juga identik dengan file di branch M02. |
| Artefak generate `next-env.d.ts`, `.next/`, `test-results/` | Disimpan di backup. Clone memakai artefak yang dihasilkan oleh build dan tes baru. |

Satu persilangan dengan perubahan M02 terdeteksi, yaitu `m01-preview/app/globals.css`. CSS M01 ada di copy recovery dan patch M02 tetap tersedia di ref donor, sehingga keduanya dapat ditinjau saat port. `components/ui/button.tsx` serta lockfile donor M02 tetap di branch donor. Manifest dan lockfile M01 tidak berubah; SHA-256 lockfile `b1a12f648f675407b59633d56a2f338bdf6aa4e65dbc63c384d35e62506c42d3`.

Perubahan tambahan setelah pemulihan hanya mencakup schema wire publik, cek kontrak/fixture yang terkait, inventaris env dengan placeholder aman, dan dokumen integrasi. Tes Playwright dijalankan pada salinan identik hasil build clone agar screenshot yang dipulihkan tetap dapat dibandingkan. [Hasil pengujian](GATE-02-REPORT.md)
