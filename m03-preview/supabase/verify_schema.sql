-- =============================================================================
-- TapReview M03 — Verification Query untuk Supabase SQL Editor
-- Jalankan setelah menerapkan migrasi untuk memastikan 12 tabel public,
-- 1 tabel private, RLS aktif, 3 paket katalog, dan 16 fungsi RPC tersedia.
-- =============================================================================

-- 1. Cek daftar tabel & status Row Level Security (RLS)
select
  n.nspname as schema_name,
  c.relname as table_name,
  c.relrowsecurity as rls_enabled
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where c.relkind = 'r'
  and (
    (n.nspname = 'public' and c.relname in (
      'profiles',
      'businesses',
      'menus',
      'questionnaire_aspects',
      'access_points',
      'feedbacks',
      'feedback_aspect_ratings',
      'feedback_menu_ratings',
      'plans',
      'business_subscriptions',
      'subscription_transactions',
      'audit_logs'
    ))
    or (n.nspname = 'private' and c.relname = 'public_feedback_limits')
  )
order by n.nspname, c.relname;

-- 2. Cek seed katalog paket (harus 3 baris: free=0/1, pro=29000/10, business=79000/30)
select id, name, monthly_price, access_point_limit, active, entitlements
from public.plans
order by monthly_price, id;

-- 3. Cek seluruh fungsi RPC publik yang dipanggil oleh backend/app TapReview
select
  p.proname as function_name,
  pg_get_function_identity_arguments(p.oid) as arguments,
  p.prosecdef as security_definer
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in (
    'onboard_merchant',
    'get_entitlements',
    'switch_to_free',
    'update_business_profile',
    'create_menu',
    'update_menu',
    'create_access_point',
    'set_access_point_active',
    'update_access_point',
    'set_feedback_status',
    'business_analytics',
    'admin_overview',
    'admin_set_business_status',
    'admin_disable_access_point',
    'public_plan_catalog',
    'simulate_subscription',
    'resolve_access_point',
    'submit_feedback',
    'consume_feedback_limit'
  )
order by p.proname;
