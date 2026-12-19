# Panduan integrasi M05 ke repo tim

Dokumen ini menjelaskan cara memindahkan implementasi M05 dari folder demo ini
ke repository bersama `tapreview`, tanpa mengambil alih modul lain.

## 1. Strategi branch

1. Pastikan base branch berisi scaffold Next.js dan landing page M04/M01.
   Jika belum ada `develop`, minta tim membuatnya dari branch yang paling
   lengkap.
2. Buat branch `feature/admin-nfc-qr` dari base tersebut.
3. Salin hanya folder/berkas M05 di bawah. Jangan menimpa `app/layout.tsx`,
   `app/(marketing)/*`, `components/ui/*`, atau config global tanpa review.
4. Jalankan `npm run build` dan `npm run test` di branch hasil merge.

## 2. Berkas yang disalin

```text
app/(admin)/admin/**
app/(business)/dashboard/access-points/**
app/f/[token]/**
app/api/v1/{demo,businesses,access-points,admin,public}/**
components/admin/**
components/access-points/**
components/{brand,nav-link,logout-button,demo-login-form}.tsx
components/ui/{button,badge,modal,stat-card,page-header,empty-state}.tsx
lib/{api,api-auth,aspects,cn,config,errors,format,rate-limit,session}.ts
lib/mock/**
services/**
types/domain.ts
tests/**
docs/M05-INTEGRATION.md
```

`components/ui/*` di atas adalah versi minimal. Jika repo sudah punya design
system M02/M04, ganti import ke komponen tersebut dan hapus duplikat. Jangan
mempertahankan dua tombol/modal dengan gaya berbeda.

## 3. Hal yang harus disesuaikan saat merge

| Bagian | Tindakan |
| --- | --- |
| `app/layout.tsx` | Jangan disalin; gunakan layout tim. Metadata M05 cukup di halaman. |
| `app/(business)/dashboard/layout.tsx` | Ganti dengan layout M02; sisipkan `AccessPointManager` ke slot yang disepakati. |
| `app/(business)/dashboard/page.tsx` | Hapus; milik M02. |
| `app/f/[token]/page.tsx` | Jika M01 sudah punya halaman form, hapus pratinjau ini dan arahkan QR ke route M01. |
| `lib/session.ts` | Ganti dengan sesi Supabase M03. `getDemoSession` hanya untuk demo. |
| `lib/mock/*` | Hapus setelah adapter Supabase tersedia. |
| `components/ui/*` | Samakan dengan komponen bersama; jangan menduplikasi. |
| `next.config.ts` | Jangan salin; repo tim mungkin memakai `cacheComponents`. Bungkus halaman dinamis dengan `<Suspense>` bila perlu. |
| `package.json` | Tambahkan `qrcode` dan `@types/qrcode`; jangan mengganti versi Next/React. |

## 4. Penggantian ke Supabase (M03)

Kontrak service yang perlu dipertahankan:

```ts
listAccessPoints(businessId): { points, usage }
createAccessPoint(businessId, { label, visitType }, actor)
updateAccessPoint(businessId, pointId, { label?, visitType?, active? }, actor)
getPublicAccessPoint(token)
toggleAccessPointAsAdmin(pointId, active, actor)
getPlanUsage(businessId)
listBusinessRows()
getAdminOverview()
updateBusinessStatus(businessId, status, actor)
```

Pemetaan tabel mengikuti PRD bagian 9.1:

- `access_points`: `id`, `business_id`, `public_token`, `label`, `visit_type`,
  `active`, `created_at`
- `businesses.status` untuk suspend
- `business_subscriptions` + `plans.access_point_limit` untuk usage
- `audit_logs` untuk setiap perubahan admin

### Limit atomik

Jangan meniru pengecekan di service demo. Minta M03 menyediakan RPC:

```sql
-- usulan, bukan migration final
create function create_access_point(p_business_id uuid, p_label text, p_visit_type visit_type)
returns access_points
language plpgsql
as $$
declare
  v_limit int;
  v_active int;
begin
  select p.access_point_limit into v_limit
  from business_subscriptions s
  join plans p on p.id = s.plan_id
  where s.business_id = p_business_id and s.status = 'active'
  for update;

  select count(*) into v_active
  from access_points
  where business_id = p_business_id and active = true;

  if v_active >= coalesce(v_limit, 1) then
    raise exception 'ACCESS_POINT_LIMIT_REACHED';
  end if;

  return query
    insert into access_points (business_id, public_token, label, visit_type)
    values (p_business_id, encode(gen_random_bytes(16), 'hex'), p_label, p_visit_type)
    returning *;
end;
$$;
```

Aktivasi ulang titik juga harus memakai lock yang sama. Tangani error RPC
sebagai HTTP 409 di route handler.

### RLS

- Pemilik: `business_id = auth.uid()` melalui tabel kepemilikan.
- Admin: fungsi `is_super_admin()` dari `profiles.role`.
- Anon: tidak boleh membaca `access_points` secara langsung; hanya endpoint
  resolve dengan token yang mengembalikan DTO terbatas.
- Service-role key hanya di server.

## 5. Integrasi dengan modul lain

| Modul | Yang dibutuhkan dari M05 | Yang M05 butuhkan |
| --- | --- | --- |
| M01 | `GET /public/access-points/{token}` dan URL `/f/{token}` | Halaman form memakai token yang sama |
| M02 | `AccessPointManager` tanpa shell | Slot pada layout dashboard |
| M03 | — | Schema, auth, RLS, RPC limit |
| M04 | Tampilan limit paket | `GET /plans` dan definisi entitlement |

Usulan pembagian: M05 memiliki endpoint resolve karena token lahir di modul
titik akses; M01 hanya merender form dan mengirim feedback.

## 6. Uji dan bukti

Jalankan:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

Bukti yang perlu disimpan untuk laporan:

| ID | Skenario | Status |
| --- | --- | --- |
| T-05 | Free membuat titik kedua ditolak 409 |  |
| T-06 | Scan QR dine-in membuka bisnis dan aspek tepat |  |
| T-07 | Scan QR takeaway tanpa aspek tempat |  |
| T-11 | Token nonaktif / bisnis suspended ditolak |  |
| T-19 | Admin suspend → feedback publik berhenti |  |
| T-21 | Responsif 320/390/768/1024/1440 px |  |
| T-24 | Tap NFC + fallback QR |  |

Simpan commit hash, tanggal, lingkungan, expected/actual, dan tangkapan layar.

## 7. Prosedur NFC

1. Set `APP_URL` ke HTTPS atau alamat LAN yang dapat diakses HP.
2. Buat titik akses, buka QR, salin URL.
3. Tulis URL sebagai record NDEF dengan aplikasi NFC writer (Android lebih
   mudah). NTAG213 cukup untuk URL ±70 karakter.
4. Verifikasi dengan membaca ulang tag.
5. Tempel pada akrilik/non-logam; gunakan tag on-metal untuk meja logam.
6. Jangan lock tag sebelum URL final.
7. Uji iPhone (iOS 13+) dan Android; sediakan QR sebagai fallback.

## 8. Keterbatasan yang harus disebut di laporan

- Data demo in-memory, bukan hasil pengukuran nyata.
- Belum ada uji lapangan, transaksi, atau pengguna asli.
- Limit belum atomik sampai RPC M03 tersedia.
- Mode simulasi langganan tidak melakukan pembayaran.
- QR tidak dapat diuji dari HP sebelum `APP_URL` diisi URL publik.
