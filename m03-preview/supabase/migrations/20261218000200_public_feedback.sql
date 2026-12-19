-- Service-role RPCs for M01. The Route Handlers own HTTP, body size and URL policy.

create function private.feedback_error(p_status integer, p_code text, p_message text, p_fields jsonb default null)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_object(
    'status', p_status,
    'error', jsonb_build_object('code', p_code, 'message', p_message) ||
      case when p_fields is null then '{}'::jsonb else jsonb_build_object('fieldErrors', p_fields) end
  );
$$;

create function private.unavailable_feedback_point()
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select private.feedback_error(404, 'NOT_FOUND', 'Tautan umpan balik tidak tersedia.');
$$;

create function private.lock_feedback_point(p_token text)
returns public.access_points
language plpgsql
set search_path = ''
as $$
declare
  v_business_id uuid;
  v_point public.access_points;
begin
  if p_token is null or char_length(p_token) not between 1 and 256 then
    return null;
  end if;

  select point.business_id into v_business_id
  from public.access_points as point
  join public.businesses as business on business.id = point.business_id
  where point.public_token = p_token and point.active and business.status = 'active';

  if not found then
    return null;
  end if;

  -- Reconcile expired entitlement under the same business lock as point mutations.
  perform private.refresh_entitlement(v_business_id);

  select point.* into v_point
  from public.access_points as point
  join public.businesses as business on business.id = point.business_id
  where point.public_token = p_token and point.business_id = v_business_id
    and point.active and business.status = 'active'
  for update of point;

  return v_point;
end;
$$;

create function public.resolve_access_point(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_point public.access_points;
  v_business public.businesses;
  v_aspects jsonb;
  v_menus jsonb;
begin
  v_point := private.lock_feedback_point(p_token);
  if v_point.id is null then
    return private.unavailable_feedback_point();
  end if;

  select * into strict v_business from public.businesses where id = v_point.business_id;

  select coalesce(jsonb_agg(jsonb_build_object('id', aspect.id, 'label', aspect.label)
                           order by aspect.sort_order, aspect.id), '[]'::jsonb)
  into v_aspects
  from public.questionnaire_aspects as aspect
  where aspect.business_id = v_point.business_id
    and aspect.visit_type = v_point.visit_type and aspect.active;

  select coalesce(jsonb_agg(jsonb_build_object('id', menu.id, 'name', menu.name, 'category', menu.category)
                           order by menu.name, menu.id), '[]'::jsonb)
  into v_menus
  from public.menus as menu
  where menu.business_id = v_point.business_id and menu.active;

  return jsonb_build_object('status', 200, 'data', jsonb_build_object(
    'business', jsonb_build_object(
      'name', v_business.name, 'googleReviewUrl', v_business.google_review_url, 'logoUrl', v_business.logo_url
    ),
    'accessPoint', jsonb_build_object('label', v_point.label, 'visitType', v_point.visit_type),
    'aspects', v_aspects,
    'menus', v_menus
  ));
end;
$$;

create function private.is_feedback_uuid(p_value text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(p_value ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$', false);
$$;

create function private.canonical_feedback_ratings(p_ratings jsonb, p_id_key text)
returns jsonb
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_ratings jsonb;
begin
  if jsonb_typeof(p_ratings) is distinct from 'array' then
    return null;
  end if;

  if exists (
    select 1 from jsonb_array_elements(p_ratings) as item(value)
    where case
      when jsonb_typeof(item.value) <> 'object' then true
      else item.value - array[p_id_key, 'rating'] <> '{}'::jsonb
        or not private.is_feedback_uuid(item.value ->> p_id_key)
        or not coalesce(item.value -> 'rating' in ('1', '2', '3', '4', '5'), false)
    end
  ) then
    return null;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object('id', detail.id, 'rating', detail.rating)
                           order by detail.id, detail.rating), '[]'::jsonb)
  into v_ratings
  from (
    select (value ->> p_id_key)::uuid as id, (value ->> 'rating')::numeric::smallint as rating
    from jsonb_array_elements(p_ratings)
  ) as detail;

  return v_ratings;
end;
$$;

create function public.submit_feedback(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token text;
  v_submission_key uuid;
  v_overall_rating smallint;
  v_comment text;
  v_comment_length integer;
  v_aspects jsonb;
  v_menus jsonb;
  v_fingerprint text;
  v_point public.access_points;
  v_feedback public.feedbacks;
  v_status integer := 201;
begin
  if jsonb_typeof(p_payload) is distinct from 'object' then
    return private.feedback_error(422, 'VALIDATION_ERROR', 'Periksa isian umpan balik.');
  end if;

  v_token := p_payload ->> 'accessToken';
  if p_payload - array['accessToken', 'submissionKey', 'overallRating', 'aspectRatings', 'menuRatings', 'comment'] <> '{}'::jsonb
    or jsonb_typeof(p_payload -> 'accessToken') is distinct from 'string'
    or char_length(v_token) not between 1 and 256
    or not private.is_feedback_uuid(p_payload ->> 'submissionKey')
    or not coalesce(p_payload -> 'overallRating' in ('1', '2', '3', '4', '5'), false)
    or (p_payload ? 'comment' and jsonb_typeof(p_payload -> 'comment') <> 'string')
  then
    return private.feedback_error(422, 'VALIDATION_ERROR', 'Periksa isian umpan balik.');
  end if;

  v_aspects := private.canonical_feedback_ratings(p_payload -> 'aspectRatings', 'aspectId');
  v_menus := private.canonical_feedback_ratings(p_payload -> 'menuRatings', 'menuId');
  if v_aspects is null or v_menus is null then
    return private.feedback_error(422, 'VALIDATION_ERROR', 'Periksa isian umpan balik.');
  end if;

  v_submission_key := (p_payload ->> 'submissionKey')::uuid;
  v_overall_rating := (p_payload ->> 'overallRating')::numeric::smallint;
  -- Match JavaScript trim and UTF-16 length in the public contract.
  v_comment := nullif(btrim(p_payload ->> 'comment',
    U&'\0009\000A\000B\000C\000D\0020\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\2028\2029\202F\205F\3000\FEFF'), '');
  if v_comment is not null then
    select char_length(v_comment) + count(*) filter (where ascii(letter) > 65535)
    into v_comment_length
    from regexp_split_to_table(v_comment, '') as codepoint(letter);
    if v_comment_length > 1000 then
      return private.feedback_error(422, 'VALIDATION_ERROR', 'Periksa batas komentar.', '{"comment":"INVALID_VALUE"}');
    end if;
  end if;

  v_point := private.lock_feedback_point(v_token);
  if v_point.id is null then
    return private.unavailable_feedback_point();
  end if;

  v_fingerprint := encode(sha256(convert_to(jsonb_build_object(
    'version', 1, 'overallRating', v_overall_rating, 'comment', v_comment,
    'aspects', v_aspects, 'menus', v_menus
  )::text, 'UTF8')), 'hex');

  select * into v_feedback from public.feedbacks
  where access_point_id = v_point.id and submission_key = v_submission_key;

  if found then
    if v_feedback.submission_fingerprint <> v_fingerprint then
      return private.feedback_error(409, 'IDEMPOTENCY_MISMATCH', 'Kunci pengiriman sudah digunakan.');
    end if;
    v_status := 200;
  else
    -- Validate the current catalogue only for new requests. Archived detail labels
    -- in an existing receipt survive catalogue and visit type edits.
    if jsonb_array_length(v_aspects) <> (
      select count(*) from public.questionnaire_aspects
      where business_id = v_point.business_id and visit_type = v_point.visit_type and active
    ) or jsonb_array_length(v_aspects) <> (
      select count(distinct aspect.id)
      from jsonb_to_recordset(v_aspects) as requested(id uuid)
      join public.questionnaire_aspects as aspect on aspect.id = requested.id
      where aspect.business_id = v_point.business_id and aspect.visit_type = v_point.visit_type and aspect.active
    ) then
      return private.feedback_error(422, 'VALIDATION_ERROR', 'Periksa isian umpan balik.', '{"aspectRatings":"INVALID_ASPECTS"}');
    end if;

    if jsonb_array_length(v_menus) <> (
      select count(distinct menu.id)
      from jsonb_to_recordset(v_menus) as requested(id uuid)
      join public.menus as menu on menu.id = requested.id
      where menu.business_id = v_point.business_id and menu.active
    ) then
      return private.feedback_error(422, 'VALIDATION_ERROR', 'Periksa isian umpan balik.', '{"menuRatings":"INVALID_MENUS"}');
    end if;

    insert into public.feedbacks (
      business_id, access_point_id, visit_type, overall_rating, comment, submission_key, submission_fingerprint
    ) values (
      v_point.business_id, v_point.id, v_point.visit_type, v_overall_rating, v_comment, v_submission_key, v_fingerprint
    ) returning * into v_feedback;

    insert into public.feedback_aspect_ratings (
      feedback_id, business_id, visit_type, aspect_id, aspect_label_snapshot, rating
    )
    select v_feedback.id, v_feedback.business_id, v_feedback.visit_type, aspect.id, aspect.label, requested.rating
    from jsonb_to_recordset(v_aspects) as requested(id uuid, rating smallint)
    join public.questionnaire_aspects as aspect on aspect.id = requested.id;

    insert into public.feedback_menu_ratings (feedback_id, business_id, menu_id, menu_name_snapshot, rating)
    select v_feedback.id, v_feedback.business_id, menu.id, menu.name, requested.rating
    from jsonb_to_recordset(v_menus) as requested(id uuid, rating smallint)
    join public.menus as menu on menu.id = requested.id;
  end if;

  return jsonb_build_object('status', v_status, 'data', jsonb_build_object(
    'feedbackId', v_feedback.id, 'submittedAt', v_feedback.created_at
  ));
end;
$$;

create table private.public_feedback_limits (
  bucket text primary key check (bucket ~ '^[0-9a-f]{64}$'),
  expires_at timestamptz not null,
  hits integer not null check (hits > 0)
);

create index public_feedback_limits_expiry_idx on private.public_feedback_limits (expires_at);
alter table private.public_feedback_limits enable row level security;
revoke all on private.public_feedback_limits from public, anon, authenticated, service_role;

create function public.consume_feedback_limit(p_bucket text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := statement_timestamp();
  v_allowed boolean;
begin
  if p_bucket is null or p_bucket !~ '^[0-9a-f]{64}$'
    or p_limit is null or p_limit not between 1 and 100000
    or p_window_seconds is null or p_window_seconds not between 1 and 86400
  then
    raise exception using errcode = '22023', message = 'Konfigurasi batas permintaan tidak valid.';
  end if;

  insert into private.public_feedback_limits as bucket (bucket, expires_at, hits)
  values (p_bucket, v_now + make_interval(secs => p_window_seconds), 1)
  on conflict (bucket) do update
  set expires_at = case when bucket.expires_at <= v_now then excluded.expires_at else bucket.expires_at end,
      hits = case when bucket.expires_at <= v_now then 1 else bucket.hits + 1 end
  where bucket.expires_at <= v_now or bucket.hits < p_limit;
  v_allowed := found;

  -- Opportunistic bounded cleanup keeps expired, one-off buckets from accumulating.
  if random() < 0.01 then
    delete from private.public_feedback_limits
    where bucket in (
      select expired.bucket from private.public_feedback_limits as expired
      where expired.expires_at <= v_now and expired.bucket <> p_bucket
      order by expired.expires_at
      limit 250
      for update skip locked
    );
  end if;

  return v_allowed;
end;
$$;

revoke execute on function private.feedback_error(integer, text, text, jsonb),
  private.unavailable_feedback_point(), private.lock_feedback_point(text),
  private.is_feedback_uuid(text), private.canonical_feedback_ratings(jsonb, text)
  from public, anon, authenticated, service_role;
revoke execute on function public.resolve_access_point(text), public.submit_feedback(jsonb),
  public.consume_feedback_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.resolve_access_point(text), public.submit_feedback(jsonb),
  public.consume_feedback_limit(text, integer, integer) to service_role;
