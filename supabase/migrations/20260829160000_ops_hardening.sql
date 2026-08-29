-- Ops hardening: durable rate-limit buckets, short-lived MFA tickets, and a
-- documents-chase query so HQ can see applications still missing KYC.
--
-- All three objects are service_role only. RLS is on with no policies so a leaked
-- anon key cannot read MFA tokens or poke the limiter.

-- ---------------------------------------------------------------------------
-- Rate limits that survive a process restart and work across app instances
-- ---------------------------------------------------------------------------

create table if not exists public.rate_limit_buckets (
  key text primary key,
  count integer not null default 0,
  reset_at timestamptz not null
);

comment on table public.rate_limit_buckets is
  'Fixed-window counters for Express rateLimit(). Keyed by limiter name + IP or token digest.';

alter table public.rate_limit_buckets enable row level security;
revoke all on table public.rate_limit_buckets from public, anon, authenticated;
grant all on table public.rate_limit_buckets to service_role;

create or replace function public.consume_rate_limit(
  p_key text,
  p_max integer,
  p_window_seconds integer,
  p_mode text default 'consume'
)
returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_count integer;
  v_reset timestamptz;
  v_window interval;
  v_retry integer;
begin
  if p_key is null or length(p_key) = 0 then
    raise exception 'rate limit key is required';
  end if;
  if p_max is null or p_max < 1 then
    raise exception 'rate limit max must be >= 1';
  end if;
  if p_window_seconds is null or p_window_seconds < 1 then
    raise exception 'rate limit window must be >= 1 second';
  end if;

  v_window := make_interval(secs => p_window_seconds);

  if p_mode = 'peek' then
    select b.count, b.reset_at into v_count, v_reset
    from public.rate_limit_buckets b
    where b.key = p_key;

    if not found or v_reset <= v_now then
      return jsonb_build_object(
        'allowed', true,
        'count', 0,
        'remaining', p_max,
        'retryAfterSeconds', p_window_seconds
      );
    end if;

    v_retry := greatest(1, ceil(extract(epoch from (v_reset - v_now)))::integer);
    return jsonb_build_object(
      'allowed', v_count < p_max,
      'count', v_count,
      'remaining', greatest(p_max - v_count, 0),
      'retryAfterSeconds', v_retry
    );
  end if;

  insert into public.rate_limit_buckets as b (key, count, reset_at)
  values (p_key, 1, v_now + v_window)
  on conflict (key) do update
    set count = case
          when b.reset_at <= excluded.reset_at - v_window then 1
          else b.count + 1
        end,
        reset_at = case
          when b.reset_at <= excluded.reset_at - v_window then excluded.reset_at
          else b.reset_at
        end
  returning b.count, b.reset_at into v_count, v_reset;

  v_retry := greatest(1, ceil(extract(epoch from (v_reset - v_now)))::integer);

  if p_mode = 'hit' then
    return jsonb_build_object(
      'allowed', true,
      'count', v_count,
      'remaining', greatest(p_max - v_count, 0),
      'retryAfterSeconds', v_retry
    );
  end if;

  -- consume: the just-incremented count is what this request occupies.
  return jsonb_build_object(
    'allowed', v_count <= p_max,
    'count', v_count,
    'remaining', greatest(p_max - v_count, 0),
    'retryAfterSeconds', v_retry
  );
end;
$$;

comment on function public.consume_rate_limit(text, integer, integer, text) is
  'Atomic fixed-window limiter. Modes: consume (count this request), peek (read only), hit (count a failure after the fact).';

revoke all on function public.consume_rate_limit(text, integer, integer, text) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, integer, integer, text) to service_role;

-- ---------------------------------------------------------------------------
-- Short-lived MFA tickets. AAL1 tokens never leave the server.
-- ---------------------------------------------------------------------------

create table if not exists public.mfa_pending (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  access_token text not null,
  refresh_token text not null,
  factor_id text not null,
  challenge_id text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

comment on table public.mfa_pending is
  'AAL1 session held for five minutes between password success and TOTP verify. Service role only.';

create index if not exists mfa_pending_expires_idx on public.mfa_pending (expires_at);

alter table public.mfa_pending enable row level security;
revoke all on table public.mfa_pending from public, anon, authenticated;
grant all on table public.mfa_pending to service_role;

-- ---------------------------------------------------------------------------
-- Documents chase: pipeline applications still missing verified KYC
-- ---------------------------------------------------------------------------

create or replace function public.documents_chase(
  p_limit integer default 20,
  p_offset integer default 0
)
returns jsonb
language sql
stable
set search_path = public
as $$
  with pipeline as (
    select
      a.id,
      a.application_number,
      a.status,
      a.created_at,
      a.potential_score,
      ap.full_name,
      ap.mobile,
      ap.city,
      ap.email,
      b.business_name,
      coalesce(
        (
          select jsonb_agg(
            jsonb_build_object(
              'id', d.id,
              'type', d.type,
              'verificationStatus', d.verification_status,
              'fileName', d.file_name
            )
            order by d.created_at
          )
          from public.documents d
          where d.application_id = a.id
        ),
        '[]'::jsonb
      ) as documents
    from public.applications a
    join public.applicants ap on ap.id = a.applicant_id
    left join lateral (
      select bs.business_name
      from public.businesses bs
      where bs.applicant_id = ap.id
      order by bs.created_at
      limit 1
    ) b on true
    where a.status not in ('REJECTED', 'ACTIVATED', 'STORE_LAUNCHED')
  ),
  scored as (
    select
      p.*,
      (
        select count(*)::integer
        from jsonb_array_elements(p.documents) doc
        where doc->>'verificationStatus' = 'VERIFIED'
      ) as verified_count
    from pipeline p
  ),
  chasing as (
    select * from scored where verified_count < 6
  )
  select jsonb_build_object(
    'total', (select count(*)::integer from chasing),
    'data', coalesce(
      (
        select jsonb_agg(to_jsonb(t) order by t."createdAt")
        from (
          select
            c.id,
            c.application_number as "applicationNumber",
            c.status,
            c.created_at as "createdAt",
            c.potential_score as "potentialScore",
            c.full_name as "fullName",
            c.mobile,
            c.city,
            c.email,
            c.business_name as "businessName",
            c.documents,
            c.verified_count as "verifiedCount"
          from chasing c
          order by c.created_at
          offset greatest(coalesce(p_offset, 0), 0)
          limit least(greatest(coalesce(p_limit, 20), 1), 100)
        ) t
      ),
      '[]'::jsonb
    )
  );
$$;

comment on function public.documents_chase(integer, integer) is
  'Oldest-first pipeline applications that do not yet have six verified KYC documents.';

revoke all on function public.documents_chase(integer, integer) from public, anon, authenticated;
grant execute on function public.documents_chase(integer, integer) to service_role;
