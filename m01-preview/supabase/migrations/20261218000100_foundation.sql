-- Gate 03: BE-01–08, BR-01–15. Public feedback RPCs are in the next migration.
begin;

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create type public.profile_role as enum ('business_owner', 'super_admin');
create type public.business_status as enum ('active', 'suspended');
create type public.visit_type as enum ('dine_in', 'takeaway');
create type public.feedback_status as enum ('new', 'reviewed', 'resolved');
create type public.subscription_status as enum ('inactive', 'active', 'expired', 'cancelled');
create type public.payment_method as enum ('qris_demo', 'va_demo', 'ewallet_demo');
create type public.payment_status as enum ('pending', 'success', 'failed', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 100),
  role public.profile_role not null default 'business_owner',
  created_at timestamptz not null default now()
);

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  slug text not null unique,
  category text check (category is null or char_length(btrim(category)) between 1 and 80),
  status public.business_status not null default 'active',
  google_review_url text,
  logo_url text,
  timezone text not null default 'Asia/Jakarta',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.menus (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  category text check (category is null or char_length(btrim(category)) between 1 and 80),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, id)
);

create table public.questionnaire_aspects (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  visit_type public.visit_type not null,
  code text not null check (code ~ '^[a-z][a-z0-9_]{0,63}$'),
  label text not null check (char_length(btrim(label)) between 1 and 120),
  sort_order integer not null check (sort_order >= 0),
  active boolean not null default true,
  unique (business_id, visit_type, code),
  unique (business_id, visit_type, id)
);

create table public.access_points (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  public_token text not null unique default encode(extensions.gen_random_bytes(24), 'hex'),
  label text not null check (char_length(btrim(label)) between 1 and 120),
  visit_type public.visit_type not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (business_id, id)
);

create table public.feedbacks (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null,
  access_point_id uuid not null,
  visit_type public.visit_type not null,
  overall_rating smallint not null check (overall_rating between 1 and 5),
  comment text check (comment is null or char_length(btrim(comment)) between 1 and 1000),
  status public.feedback_status not null default 'new',
  created_at timestamptz not null default now(),
  submission_key uuid not null,
  submission_fingerprint text not null check (submission_fingerprint ~ '^[0-9a-f]{64}$'),
  unique (business_id, id),
  unique (business_id, visit_type, id),
  unique (access_point_id, submission_key),
  foreign key (business_id, access_point_id) references public.access_points(business_id, id)
);

create table public.feedback_aspect_ratings (
  business_id uuid not null,
  visit_type public.visit_type not null,
  feedback_id uuid not null,
  aspect_id uuid not null,
  aspect_label_snapshot text not null,
  rating smallint not null check (rating between 1 and 5),
  primary key (feedback_id, aspect_id),
  foreign key (business_id, visit_type, feedback_id) references public.feedbacks(business_id, visit_type, id),
  foreign key (business_id, visit_type, aspect_id) references public.questionnaire_aspects(business_id, visit_type, id)
);

create table public.feedback_menu_ratings (
  business_id uuid not null,
  feedback_id uuid not null,
  menu_id uuid not null,
  menu_name_snapshot text not null,
  rating smallint not null check (rating between 1 and 5),
  primary key (feedback_id, menu_id),
  foreign key (business_id, feedback_id) references public.feedbacks(business_id, id),
  foreign key (business_id, menu_id) references public.menus(business_id, id)
);

create table public.plans (
  id text primary key check (id in ('free', 'pro', 'business')),
  name text not null,
  monthly_price integer not null check (monthly_price >= 0),
  access_point_limit integer not null check (access_point_limit > 0),
  entitlements jsonb not null check (
    jsonb_typeof(entitlements) = 'object'
    and entitlements ?& array['feedback','basicDashboard','detailedAnalytics','advancedFeedbackManagement','advancedAnalytics']
    and jsonb_typeof(entitlements->'feedback') = 'boolean'
    and jsonb_typeof(entitlements->'basicDashboard') = 'boolean'
    and jsonb_typeof(entitlements->'detailedAnalytics') = 'boolean'
    and jsonb_typeof(entitlements->'advancedFeedbackManagement') = 'boolean'
    and jsonb_typeof(entitlements->'advancedAnalytics') = 'boolean'
  ),
  active boolean not null default true
);

insert into public.plans (id, name, monthly_price, access_point_limit, entitlements) values
  ('free', 'Free', 0, 1, '{"feedback":true,"basicDashboard":true,"detailedAnalytics":false,"advancedFeedbackManagement":false,"advancedAnalytics":false}'),
  ('pro', 'Pro', 29000, 10, '{"feedback":true,"basicDashboard":true,"detailedAnalytics":true,"advancedFeedbackManagement":true,"advancedAnalytics":false}'),
  ('business', 'Business', 79000, 30, '{"feedback":true,"basicDashboard":true,"detailedAnalytics":true,"advancedFeedbackManagement":true,"advancedAnalytics":true}');

create table public.business_subscriptions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  plan_id text not null references public.plans(id),
  status public.subscription_status not null default 'active',
  activated_at timestamptz not null default now(),
  expires_at timestamptz,
  auto_renew boolean not null default false check (not auto_renew),
  check (expires_at is null or expires_at > activated_at),
  check ((plan_id = 'free') = (expires_at is null))
);

create table public.subscription_transactions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  plan_id text not null references public.plans(id),
  amount integer not null check (amount >= 0),
  method public.payment_method not null,
  status public.payment_status not null,
  is_simulation boolean not null default true check (is_simulation),
  reference uuid not null unique,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.profiles(id),
  business_id uuid references public.businesses(id),
  action text not null,
  target_id uuid not null,
  created_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object')
);

create index menus_active_idx on public.menus (business_id, active, name, id);
create index questionnaire_aspects_active_idx on public.questionnaire_aspects (business_id, visit_type, active, sort_order, id);
create index access_points_active_idx on public.access_points (business_id, active, created_at, id);
create index feedbacks_inbox_idx on public.feedbacks (business_id, created_at desc, id desc);
create index feedbacks_point_idx on public.feedbacks (access_point_id, created_at desc);
create index feedback_aspects_aggregate_idx on public.feedback_aspect_ratings (business_id, aspect_id, feedback_id);
create index feedback_menus_aggregate_idx on public.feedback_menu_ratings (business_id, menu_id, feedback_id);
create unique index one_active_subscription on public.business_subscriptions (business_id) where status = 'active';
create index subscription_history_idx on public.business_subscriptions (business_id, activated_at desc);
create index transaction_history_idx on public.subscription_transactions (business_id, created_at desc);
create index audit_business_idx on public.audit_logs (business_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.menus enable row level security;
alter table public.questionnaire_aspects enable row level security;
alter table public.access_points enable row level security;
alter table public.feedbacks enable row level security;
alter table public.feedback_aspect_ratings enable row level security;
alter table public.feedback_menu_ratings enable row level security;
alter table public.plans enable row level security;
alter table public.business_subscriptions enable row level security;
alter table public.subscription_transactions enable row level security;
alter table public.audit_logs enable row level security;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'super_admin'
  );
$$;

create function private.is_owner(p_business_id uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.businesses b join public.profiles p on p.id = b.owner_id
    where b.id = p_business_id and p.id = (select auth.uid()) and p.role = 'business_owner'
  );
$$;

revoke all on function private.is_admin(), private.is_owner(uuid) from public, anon, authenticated, service_role;
grant execute on function private.is_admin(), private.is_owner(uuid) to authenticated;

create policy profile_read on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));
create policy profile_update_name on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy business_read on public.businesses for select to authenticated
  using (private.is_owner(id) or (select private.is_admin()));
create policy menu_read on public.menus for select to authenticated
  using (private.is_owner(business_id));
create policy aspect_read on public.questionnaire_aspects for select to authenticated
  using (private.is_owner(business_id));
create policy point_read on public.access_points for select to authenticated
  using (private.is_owner(business_id) or (select private.is_admin()));
create policy feedback_read on public.feedbacks for select to authenticated
  using (private.is_owner(business_id));
create policy subscription_read on public.business_subscriptions for select to authenticated
  using (private.is_owner(business_id) or (select private.is_admin()));
create policy transaction_read on public.subscription_transactions for select to authenticated
  using (private.is_owner(business_id) or (select private.is_admin()));
create policy audit_read on public.audit_logs for select to authenticated
  using ((select private.is_admin()));

revoke all on table public.profiles, public.businesses, public.menus, public.questionnaire_aspects,
  public.access_points, public.feedbacks, public.feedback_aspect_ratings, public.feedback_menu_ratings,
  public.plans, public.business_subscriptions, public.subscription_transactions, public.audit_logs
  from public, anon, authenticated, service_role;
grant select on public.profiles, public.businesses, public.menus, public.questionnaire_aspects,
  public.access_points, public.business_subscriptions, public.subscription_transactions, public.audit_logs
  to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant select (id, business_id, access_point_id, visit_type, overall_rating, comment, status, created_at)
  on public.feedbacks to authenticated;

-- Hold the business lock across refresh and dependent mutations. Every public
-- resolve and submit reconciles an expired subscription before rechecking a point.
create function private.refresh_entitlement(p_business_id uuid) returns public.plans
language plpgsql security definer set search_path = ''
as $$
declare
  active_row public.business_subscriptions;
  selected_plan public.plans;
  effective_at timestamptz;
begin
  perform 1 from public.businesses where id = p_business_id for update;
  if not found then return null; end if;

  effective_at := clock_timestamp();
  select * into active_row from public.business_subscriptions
    where business_id = p_business_id and status = 'active';
  if not found then return null; end if;

  if active_row.expires_at is not null and active_row.expires_at <= effective_at then
    select * into selected_plan from public.plans where id = 'free' and active;
    if not found then return null; end if;
    update public.business_subscriptions set status = 'expired' where id = active_row.id;
    insert into public.business_subscriptions (business_id, plan_id, activated_at)
      values (p_business_id, 'free', effective_at);
    update public.access_points p set active = false
      where p.business_id = p_business_id and p.active and p.id in (
        select excess.id from public.access_points excess
        where excess.business_id = p_business_id and excess.active
        order by excess.created_at, excess.id
        offset selected_plan.access_point_limit
      );
    return selected_plan;
  end if;

  select * into selected_plan from public.plans where id = active_row.plan_id and active;
  return selected_plan;
end;
$$;

create function private.require_owner(p_business_id uuid) returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise sqlstate 'PT401' using message = 'Sesi diperlukan.';
  elsif not private.is_owner(p_business_id) then
    raise sqlstate 'PT403' using message = 'Akses bisnis ditolak.';
  end if;
end;
$$;

create function private.require_admin() returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise sqlstate 'PT401' using message = 'Sesi diperlukan.';
  elsif not private.is_admin() then
    raise sqlstate 'PT403' using message = 'Akses admin ditolak.';
  end if;
end;
$$;

revoke all on function private.refresh_entitlement(uuid), private.require_owner(uuid), private.require_admin()
  from public, anon, authenticated, service_role;

create function public.onboard_merchant(
  p_display_name text, p_business_name text, p_category text default null
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  actor_role public.profile_role;
  business_uuid uuid;
begin
  if actor is null then raise sqlstate 'PT401' using message = 'Sesi diperlukan.'; end if;
  if p_display_name is null or char_length(btrim(p_display_name)) not between 1 and 100
    or p_business_name is null or char_length(btrim(p_business_name)) not between 1 and 120
    or char_length(btrim(p_category)) > 80 then
    raise sqlstate 'PT422' using message = 'Periksa nama dan kategori bisnis.';
  end if;

  insert into public.profiles (id, display_name) values (actor, btrim(p_display_name))
    on conflict (id) do nothing;
  select role into actor_role from public.profiles where id = actor for update;
  if actor_role is distinct from 'business_owner' then
    raise sqlstate 'PT403' using message = 'Onboarding tersedia untuk pemilik bisnis.';
  end if;

  select id into business_uuid from public.businesses where owner_id = actor;
  if found then return jsonb_build_object('businessId', business_uuid); end if;

  business_uuid := gen_random_uuid();
  insert into public.businesses (id, owner_id, name, slug, category)
    values (business_uuid, actor, btrim(p_business_name), 'bisnis-' || business_uuid, nullif(btrim(p_category), ''));
  insert into public.business_subscriptions (business_id, plan_id)
    values (business_uuid, 'free');

  insert into public.questionnaire_aspects (business_id, visit_type, code, label, sort_order)
    select business_uuid, templates.visit_type::public.visit_type, templates.code, templates.label, templates.sort_order
    from (values
      ('dine_in', 'food', 'Makanan dan Minuman', 0),
      ('dine_in', 'service', 'Pelayanan', 1),
      ('dine_in', 'cleanliness', 'Kebersihan', 2),
      ('dine_in', 'comfort', 'Kenyamanan', 3),
      ('dine_in', 'price', 'Harga', 4),
      ('takeaway', 'food', 'Makanan dan Minuman', 0),
      ('takeaway', 'service', 'Pelayanan', 1),
      ('takeaway', 'packaging', 'Kemasan', 2),
      ('takeaway', 'price', 'Harga', 3)
    ) as templates(visit_type, code, label, sort_order);
  return jsonb_build_object('businessId', business_uuid);
end;
$$;

create function public.get_entitlements(p_business_id uuid) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  plan public.plans;
  active_points integer;
begin
  perform private.require_owner(p_business_id);
  plan := private.refresh_entitlement(p_business_id);
  select count(*) into active_points from public.access_points where business_id = p_business_id and active;
  return jsonb_build_object(
    'planId', plan.id, 'limit', coalesce(plan.access_point_limit, 0), 'activePoints', active_points,
    'detailedAnalytics', coalesce((plan.entitlements->>'detailedAnalytics')::boolean, false),
    'advancedAnalytics', coalesce((plan.entitlements->>'advancedAnalytics')::boolean, false)
  );
end;
$$;

create function public.create_menu(p_business_id uuid, p_name text, p_category text default null) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  menu public.menus;
  current_status public.business_status;
begin
  perform private.require_owner(p_business_id);
  if p_name is null or char_length(btrim(p_name)) not between 1 and 120
    or char_length(btrim(p_category)) > 80 then
    raise sqlstate 'PT422' using message = 'Periksa nama dan kategori menu.';
  end if;

  select status into current_status from public.businesses where id = p_business_id for update;
  if current_status is distinct from 'active' then
    raise sqlstate 'PT403' using message = 'Bisnis tidak aktif.';
  end if;
  insert into public.menus (business_id, name, category)
    values (p_business_id, btrim(p_name), nullif(btrim(p_category), '')) returning * into menu;
  return jsonb_build_object('id', menu.id, 'name', menu.name, 'category', menu.category);
end;
$$;

create function public.create_access_point(p_business_id uuid, p_label text, p_visit_type text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  plan public.plans;
  point public.access_points;
begin
  perform private.require_owner(p_business_id);
  if p_label is null or char_length(btrim(p_label)) not between 1 and 120
    or p_visit_type is null or p_visit_type not in ('dine_in', 'takeaway') then
    raise sqlstate 'PT422' using message = 'Periksa nama titik dan tipe kunjungan.';
  end if;
  plan := private.refresh_entitlement(p_business_id);
  if not exists (select 1 from public.businesses where id = p_business_id and status = 'active') then
    raise sqlstate 'PT403' using message = 'Bisnis tidak aktif.';
  end if;
  if (select count(*) from public.access_points where business_id = p_business_id and active)
    >= coalesce(plan.access_point_limit, 0) then
    raise sqlstate 'PT409' using message = 'Batas titik akses aktif tercapai.', detail = 'ACCESS_POINT_LIMIT_REACHED';
  end if;
  insert into public.access_points (business_id, label, visit_type)
    values (p_business_id, btrim(p_label), p_visit_type::public.visit_type) returning * into point;
  return jsonb_build_object('id', point.id, 'token', point.public_token, 'label', point.label,
    'visitType', point.visit_type, 'active', point.active);
end;
$$;

create function public.set_access_point_active(p_business_id uuid, p_access_point_id uuid, p_active boolean) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  plan public.plans;
  point public.access_points;
begin
  perform private.require_owner(p_business_id);
  if p_active is null then raise sqlstate 'PT422' using message = 'Status titik tidak valid.'; end if;
  plan := private.refresh_entitlement(p_business_id);
  select * into point from public.access_points where id = p_access_point_id and business_id = p_business_id for update;
  if not found then raise sqlstate 'PT404' using message = 'Titik akses tidak ditemukan.'; end if;
  if p_active then
    if not exists (select 1 from public.businesses where id = p_business_id and status = 'active') then
      raise sqlstate 'PT403' using message = 'Bisnis tidak aktif.';
    end if;
    if not point.active and (select count(*) from public.access_points where business_id = p_business_id and active)
      >= coalesce(plan.access_point_limit, 0) then
      raise sqlstate 'PT409' using message = 'Batas titik akses aktif tercapai.', detail = 'ACCESS_POINT_LIMIT_REACHED';
    end if;
  end if;
  update public.access_points set active = p_active where id = point.id;
  return jsonb_build_object('id', point.id, 'active', p_active);
end;
$$;

create function public.set_feedback_status(p_business_id uuid, p_feedback_id uuid, p_status text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_owner(p_business_id);
  if p_status is null or p_status not in ('new', 'reviewed', 'resolved') then
    raise sqlstate 'PT422' using message = 'Status tindak lanjut tidak valid.';
  end if;
  update public.feedbacks set status = p_status::public.feedback_status
    where business_id = p_business_id and id = p_feedback_id;
  if not found then raise sqlstate 'PT404' using message = 'Feedback tidak ditemukan.'; end if;
  return jsonb_build_object('id', p_feedback_id, 'status', p_status);
end;
$$;

create function public.admin_overview() returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  business record;
  plan public.plans;
  result jsonb := '[]'::jsonb;
begin
  perform private.require_admin();
  for business in select id, name, status from public.businesses order by id loop
    plan := private.refresh_entitlement(business.id);
    result := result || jsonb_build_array(jsonb_build_object(
      'id', business.id, 'name', business.name, 'status', business.status, 'planId', plan.id,
      'activePoints', (select count(*) from public.access_points where business_id = business.id and active),
      'feedbackCount', (select count(*) from public.feedbacks where business_id = business.id)
    ));
  end loop;
  return result;
end;
$$;

create function public.admin_set_business_status(p_business_id uuid, p_status text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  old_status public.business_status;
begin
  perform private.require_admin();
  if p_status is null or p_status not in ('active', 'suspended') then
    raise sqlstate 'PT422' using message = 'Status bisnis tidak valid.';
  end if;
  select status into old_status from public.businesses where id = p_business_id for update;
  if not found then raise sqlstate 'PT404' using message = 'Bisnis tidak ditemukan.'; end if;
  if old_status::text <> p_status then
    update public.businesses set status = p_status::public.business_status, updated_at = clock_timestamp()
      where id = p_business_id;
    insert into public.audit_logs (actor_id, business_id, action, target_id, metadata)
      values (auth.uid(), p_business_id, 'business.status_changed', p_business_id,
        jsonb_build_object('from', old_status, 'to', p_status));
  end if;
  return jsonb_build_object('id', p_business_id, 'status', p_status);
end;
$$;

create function public.public_plan_catalog() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', p.id, 'name', p.name, 'monthlyPrice', p.monthly_price,
    'accessPointLimit', p.access_point_limit, 'entitlements', p.entitlements
  ) order by p.monthly_price, p.id), '[]'::jsonb)
  from public.plans p where p.active;
$$;

-- The HTTP adapter must verify the caller and enable simulation only for test.
-- No anon or authenticated role can invoke this RPC directly.
create function public.simulate_subscription(
  p_business_id uuid, p_plan_id text, p_outcome text, p_reference uuid, p_method text, p_actor_id uuid
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  chosen_plan public.plans;
  payment public.subscription_transactions;
  effective_at timestamptz;
begin
  if not exists (
    select 1 from public.businesses b join public.profiles p on p.id = b.owner_id
    where b.id = p_business_id and p.id = p_actor_id and p.role = 'business_owner'
  ) then raise sqlstate 'PT403' using message = 'Akses bisnis ditolak.'; end if;
  if p_reference is null or p_outcome is null or p_outcome not in ('pending','success','failed','cancelled')
    or p_method is null or p_method not in ('qris_demo','va_demo','ewallet_demo') then
    raise sqlstate 'PT422' using message = 'Permintaan simulasi tidak valid.';
  end if;
  select * into chosen_plan from public.plans where id = p_plan_id and active;
  if not found then raise sqlstate 'PT422' using message = 'Paket tidak valid.'; end if;

  perform private.refresh_entitlement(p_business_id);
  if not exists (select 1 from public.businesses where id = p_business_id and status = 'active') then
    raise sqlstate 'PT403' using message = 'Bisnis tidak aktif.';
  end if;

  -- Replaying the same outcome returns the same transaction. A pending
  -- transaction can reach a terminal outcome once.
  insert into public.subscription_transactions (business_id, plan_id, amount, method, status, reference)
    values (p_business_id, chosen_plan.id, chosen_plan.monthly_price,
      p_method::public.payment_method, 'pending', p_reference)
    on conflict (reference) do nothing;
  select * into payment from public.subscription_transactions where reference = p_reference for update;
  if payment.business_id <> p_business_id or payment.plan_id <> chosen_plan.id or payment.method::text <> p_method
    or (payment.status <> 'pending' and payment.status::text <> p_outcome) then
    raise sqlstate 'PT409' using message = 'Referensi simulasi sudah digunakan.', detail = 'IDEMPOTENCY_MISMATCH';
  end if;
  if payment.status::text = p_outcome then
    return jsonb_build_object('id', payment.id, 'status', payment.status, 'planId', payment.plan_id);
  end if;

  if p_outcome = 'success' then
    if (select count(*) from public.access_points where business_id = p_business_id and active) > chosen_plan.access_point_limit then
      raise sqlstate 'PT409' using message = 'Jumlah titik aktif melebihi batas paket tujuan.', detail = 'ACCESS_POINT_LIMIT_REACHED';
    end if;
    effective_at := clock_timestamp();
    update public.business_subscriptions set status = 'inactive' where business_id = p_business_id and status = 'active';
    insert into public.business_subscriptions (business_id, plan_id, activated_at, expires_at)
      values (p_business_id, chosen_plan.id, effective_at,
        case when chosen_plan.id = 'free' then null else effective_at + interval '1 month' end);
    insert into public.audit_logs (actor_id, business_id, action, target_id, metadata)
      values (p_actor_id, p_business_id, 'subscription.simulated_change', payment.id, jsonb_build_object('planId', chosen_plan.id));
  end if;
  update public.subscription_transactions set status = p_outcome::public.payment_status where id = payment.id;
  return jsonb_build_object('id', payment.id, 'status', p_outcome, 'planId', payment.plan_id);
end;
$$;

revoke all on function
  public.onboard_merchant(text, text, text),
  public.get_entitlements(uuid),
  public.create_menu(uuid, text, text),
  public.create_access_point(uuid, text, text),
  public.set_access_point_active(uuid, uuid, boolean),
  public.set_feedback_status(uuid, uuid, text),
  public.admin_overview(),
  public.admin_set_business_status(uuid, text),
  public.public_plan_catalog(),
  public.simulate_subscription(uuid, text, text, uuid, text, uuid)
  from public, anon, authenticated, service_role;

grant execute on function
  public.onboard_merchant(text, text, text),
  public.get_entitlements(uuid),
  public.create_menu(uuid, text, text),
  public.create_access_point(uuid, text, text),
  public.set_access_point_active(uuid, uuid, boolean),
  public.set_feedback_status(uuid, uuid, text),
  public.admin_overview(),
  public.admin_set_business_status(uuid, text)
  to authenticated;
grant execute on function public.public_plan_catalog(),
  public.simulate_subscription(uuid, text, text, uuid, text, uuid) to service_role;

commit;
