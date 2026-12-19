-- =============================================================================
-- TapReview M03 — Contoh Promosi Super Admin (Jalankan Manual di SQL Editor)
-- PENTING: Jangan jalankan data sintetis pada database Production!
-- =============================================================================

-- Langkah 1: Daftarkan akun terlebih dahulu lewat Supabase Auth (Dashboard -> Authentication -> Users)
-- atau lewat halaman /register aplikasi.
--
-- Langkah 2: Ganti email di bawah dengan email akun admin Anda, lalu jalankan:
/*
insert into public.profiles (id, display_name, role)
select id, 'Super Admin TapReview', 'super_admin'
from auth.users
where email = 'admin@contoh.id'
on conflict (id) do update
  set role = 'super_admin',
      display_name = excluded.display_name;
*/
