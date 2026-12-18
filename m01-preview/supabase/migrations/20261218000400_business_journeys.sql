begin;

-- The caller holds the business row lock through refresh_entitlement. Free and
-- simulated paid changes share the same quota check and effective-plan update.
create function private.activate_plan_locked(p_business_id uuid, p_plan public.plans) returns uuid
language plpgsql set search_path = ''
as $$
declare
  effective_at timestamptz := clock_timestamp();
  subscription_id uuid;
begin
  if (select count(*) from public.access_points where business_id = p_business_id and active) > p_plan.access_point_limit then
    raise sqlstate 'PT409' using message = 'Jumlah titik aktif melebihi batas paket tujuan.', detail = 'ACCESS_POINT_LIMIT_REACHED';
  end if;

  update public.business_subscriptions set status = 'inactive'
    where business_id = p_business_id and status = 'active';
  insert into public.business_subscriptions (business_id, plan_id, activated_at, expires_at)
    values (p_business_id, p_plan.id, effective_at,
      case when p_plan.id = 'free' then null else effective_at + interval '1 month' end)
    returning id into subscription_id;
  return subscription_id;
end;
$$;

revoke all on function private.activate_plan_locked(uuid, public.plans) from public, anon, authenticated, service_role;

create or replace function public.get_entitlements(p_business_id uuid) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  plan public.plans;
  active_points integer;
  expiry timestamptz;
begin
  perform private.require_owner(p_business_id);
  plan := private.refresh_entitlement(p_business_id);
  select count(*) into active_points from public.access_points where business_id = p_business_id and active;
  select expires_at into expiry from public.business_subscriptions
    where business_id = p_business_id and status = 'active';
  return jsonb_build_object(
    'expiresAt', expiry,
    'planId', plan.id, 'limit', coalesce(plan.access_point_limit, 0), 'activePoints', active_points,
    'detailedAnalytics', coalesce((plan.entitlements->>'detailedAnalytics')::boolean, false),
    'advancedAnalytics', coalesce((plan.entitlements->>'advancedAnalytics')::boolean, false)
  );
end;
$$;

create function public.switch_to_free(p_business_id uuid) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  current_plan public.plans;
  free_plan public.plans;
  subscription_id uuid;
begin
  perform private.require_owner(p_business_id);
  current_plan := private.refresh_entitlement(p_business_id);
  if not exists (select 1 from public.businesses where id = p_business_id and status = 'active') then
    raise sqlstate 'PT403' using message = 'Bisnis tidak aktif.';
  end if;
  if current_plan.id is distinct from 'free' then
    select * into free_plan from public.plans where id = 'free' and active;
    if not found then raise sqlstate 'PT422' using message = 'Paket Free tidak tersedia.'; end if;
    subscription_id := private.activate_plan_locked(p_business_id, free_plan);
    insert into public.audit_logs (actor_id, business_id, action, target_id, metadata)
      values (auth.uid(), p_business_id, 'subscription.switch_to_free', subscription_id,
        jsonb_build_object('from', current_plan.id, 'to', 'free'));
  end if;
  return public.get_entitlements(p_business_id);
end;
$$;

revoke all on function public.switch_to_free(uuid) from public, anon, authenticated, service_role;
grant execute on function public.switch_to_free(uuid) to authenticated;

create or replace function public.simulate_subscription(
  p_business_id uuid, p_plan_id text, p_outcome text, p_reference uuid, p_method text, p_actor_id uuid
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  chosen_plan public.plans;
  payment public.subscription_transactions;
begin
  if not exists (
    select 1 from public.businesses b join public.profiles p on p.id = b.owner_id
    where b.id = p_business_id and p.id = p_actor_id and p.role = 'business_owner'
  ) then raise sqlstate 'PT403' using message = 'Akses bisnis ditolak.'; end if;
  if p_reference is null or p_outcome is null or p_outcome not in ('pending','success','failed','cancelled')
    or p_method is null or p_method not in ('qris_demo','va_demo','ewallet_demo') then
    raise sqlstate 'PT422' using message = 'Permintaan simulasi tidak valid.';
  end if;
  select * into chosen_plan from public.plans where id = p_plan_id and active and id <> 'free';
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
    perform private.activate_plan_locked(p_business_id, chosen_plan);
    insert into public.audit_logs (actor_id, business_id, action, target_id, metadata)
      values (p_actor_id, p_business_id, 'subscription.simulated_change', payment.id, jsonb_build_object('planId', chosen_plan.id));
  end if;
  update public.subscription_transactions set status = p_outcome::public.payment_status where id = payment.id;
  return jsonb_build_object('id', payment.id, 'status', p_outcome, 'planId', payment.plan_id);
end;
$$;

create or replace function public.business_analytics(p_business_id uuid, p_from timestamptz default null)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  entitlement jsonb;
  result jsonb;
begin
  entitlement := public.get_entitlements(p_business_id);
  with sample as (
    select id, overall_rating, visit_type, access_point_id from public.feedbacks
    where business_id = p_business_id and (p_from is null or created_at >= p_from)
  ), aspects as (
    select r.aspect_id as id, a.label, count(*) as count, round(avg(r.rating), 2) as average
    from public.feedback_aspect_ratings r join sample s on s.id = r.feedback_id
    join public.questionnaire_aspects a on a.id = r.aspect_id
    where (entitlement->>'detailedAnalytics')::boolean group by r.aspect_id, a.label
  ), menus as (
    select m.id, m.name as label, count(r.menu_id) as count, round(avg(r.rating), 2) as average
    from public.menus m left join (
      select r.menu_id, r.rating from public.feedback_menu_ratings r join sample s on s.id = r.feedback_id
    ) r on r.menu_id = m.id
    where m.business_id = p_business_id and (entitlement->>'detailedAnalytics')::boolean
    group by m.id
  ), by_visit as (
    select s.visit_type::text as id,
      case s.visit_type when 'dine_in' then 'Makan di tempat' else 'Bawa pulang' end as label,
      count(*) as count, round(avg(s.overall_rating), 2) as average
    from sample s
    where (entitlement->>'advancedAnalytics')::boolean
    group by s.visit_type
  ), by_point as (
    select p.id, p.label, count(*) as count, round(avg(s.overall_rating), 2) as average
    from sample s join public.access_points p
      on p.id = s.access_point_id and p.business_id = p_business_id
    where (entitlement->>'advancedAnalytics')::boolean
    group by p.id
  )
  select jsonb_build_object('count', count(*), 'average', round(avg(overall_rating), 2),
    'detailed', (entitlement->>'detailedAnalytics')::boolean,
    'advanced', (entitlement->>'advancedAnalytics')::boolean,
    'byVisit', coalesce((select jsonb_agg(to_jsonb(v) order by v.id) from by_visit v), '[]'::jsonb),
    'byAccessPoint', coalesce((select jsonb_agg(to_jsonb(p) order by p.label, p.id) from by_point p), '[]'::jsonb),
    'aspects', coalesce((select jsonb_agg(to_jsonb(a) order by a.label, a.id) from aspects a), '[]'::jsonb),
    'menus', coalesce((select jsonb_agg(to_jsonb(m) order by m.label, m.id) from menus m), '[]'::jsonb))
    into result from sample;
  return result;
end;
$$;

commit;
