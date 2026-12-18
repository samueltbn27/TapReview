begin;

create function public.update_business_profile(
  p_business_id uuid, p_name text, p_category text, p_google_review_url text, p_logo_url text
) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_owner(p_business_id);
  if p_name is null or char_length(btrim(p_name)) not between 2 and 120
    or char_length(p_category) > 80 or char_length(p_logo_url) > 2048
    or char_length(p_google_review_url) > 2048
    or (p_logo_url is not null and p_logo_url !~ '^https://[^[:space:]]+$')
    or (p_google_review_url is not null and p_google_review_url !~
      '^https://(search\.google\.com/local/writereview(\?[^[:space:]]*)?|g\.page/[^/?#[:space:]]+/review/?(\?[^[:space:]]*)?)$')
  then
    raise sqlstate 'PT422' using message = 'Periksa profil bisnis.';
  end if;
  update public.businesses
    set name = btrim(p_name), category = nullif(btrim(p_category), ''),
        google_review_url = p_google_review_url, logo_url = p_logo_url, updated_at = now()
    where id = p_business_id and status = 'active';
  if not found then raise sqlstate 'PT403' using message = 'Bisnis tidak aktif.'; end if;
end;
$$;

create function public.update_menu(
  p_business_id uuid, p_menu_id uuid, p_name text, p_category text, p_active boolean
) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_owner(p_business_id);
  if p_name is null or char_length(btrim(p_name)) not between 1 and 120
    or char_length(p_category) > 80 or p_active is null then
    raise sqlstate 'PT422' using message = 'Periksa nama, kategori dan status menu.';
  end if;
  perform 1 from public.businesses where id = p_business_id and status = 'active' for update;
  if not found then raise sqlstate 'PT403' using message = 'Bisnis tidak aktif.'; end if;
  update public.menus set name = btrim(p_name), category = nullif(btrim(p_category), ''),
    active = p_active, updated_at = now()
    where id = p_menu_id and business_id = p_business_id;
  if not found then raise sqlstate 'PT404' using message = 'Menu tidak ditemukan.'; end if;
end;
$$;

create function public.update_access_point(
  p_business_id uuid, p_access_point_id uuid, p_label text, p_visit_type text, p_active boolean
) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if p_label is null or char_length(btrim(p_label)) not between 1 and 120
    or p_visit_type is null or p_visit_type not in ('dine_in', 'takeaway') then
    raise sqlstate 'PT422' using message = 'Periksa label dan tipe kunjungan.';
  end if;
  perform public.set_access_point_active(p_business_id, p_access_point_id, p_active);
  update public.access_points set label = btrim(p_label), visit_type = p_visit_type::public.visit_type
    where id = p_access_point_id and business_id = p_business_id;
end;
$$;

create function public.admin_disable_access_point(p_access_point_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  target_business uuid;
begin
  perform private.require_admin();
  select business_id into target_business from public.access_points where id = p_access_point_id;
  if not found then raise sqlstate 'PT404' using message = 'Titik akses tidak ditemukan.'; end if;
  perform 1 from public.businesses where id = target_business for update;
  update public.access_points set active = false where id = p_access_point_id and active;
  if found then
    insert into public.audit_logs (actor_id, business_id, action, target_id)
      values (auth.uid(), target_business, 'access_point.admin_disabled', p_access_point_id);
  end if;
end;
$$;

create policy aspect_rating_read on public.feedback_aspect_ratings for select to authenticated
  using (private.is_owner(business_id));
create policy menu_rating_read on public.feedback_menu_ratings for select to authenticated
  using (private.is_owner(business_id));
grant select on public.feedback_aspect_ratings, public.feedback_menu_ratings to authenticated;

create function public.business_analytics(p_business_id uuid, p_from timestamptz default null)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  entitlement jsonb;
  result jsonb;
begin
  entitlement := public.get_entitlements(p_business_id);
  with sample as (
    select id, overall_rating from public.feedbacks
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
  )
  select jsonb_build_object('count', count(*), 'average', round(avg(overall_rating), 2),
    'detailed', (entitlement->>'detailedAnalytics')::boolean,
    'aspects', coalesce((select jsonb_agg(to_jsonb(a) order by a.label, a.id) from aspects a), '[]'::jsonb),
    'menus', coalesce((select jsonb_agg(to_jsonb(m) order by m.label, m.id) from menus m), '[]'::jsonb))
    into result from sample;
  return result;
end;
$$;

revoke all on function public.update_business_profile(uuid, text, text, text, text),
  public.update_menu(uuid, uuid, text, text, boolean),
  public.update_access_point(uuid, uuid, text, text, boolean), public.admin_disable_access_point(uuid),
  public.business_analytics(uuid, timestamptz) from public, anon, authenticated, service_role;
grant execute on function public.update_business_profile(uuid, text, text, text, text),
  public.update_menu(uuid, uuid, text, text, boolean),
  public.update_access_point(uuid, uuid, text, text, boolean), public.admin_disable_access_point(uuid),
  public.business_analytics(uuid, timestamptz) to authenticated;

commit;
