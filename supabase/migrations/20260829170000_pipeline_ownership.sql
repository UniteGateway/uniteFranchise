-- Pipeline ownership and franchise contact email.
--
-- Public applications had no salesperson, so they sat in nobody's queue.
-- Franchises had no contact email of their own after activation.
-- Pipeline "committed fees" counted application stages, which is why HQ saw ₹0
-- against seven live franchises.

alter table public.franchises
  add column if not exists contact_email text;

comment on column public.franchises.contact_email is
  'Partner login / notification address, copied from the applicant at activation.';

update public.franchises f
set contact_email = lower(ap.email)
from public.applications a
join public.applicants ap on ap.id = a.applicant_id
where f.application_id = a.id
  and f.contact_email is null
  and ap.email is not null
  and length(trim(ap.email)) > 0;

update public.franchises f
set contact_email = lower(p.email)
from public.profiles p
where f.partner_user_id = p.id
  and f.contact_email is null
  and p.email is not null
  and length(trim(p.email)) > 0;

-- Open-pipeline load for least-loaded assignment. Matches OPEN_PIPELINE_STATUSES.
create index if not exists applications_open_owner_idx
  on public.applications (salesperson_id)
  where salesperson_id is not null
    and status in (
      'NEW', 'CONTACTED', 'SITE_VISIT', 'DRAFT',
      'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'AGREEMENT', 'ACTIVATION_PENDING'
    );

create or replace function public.pick_application_owner()
returns uuid
language sql
volatile
set search_path = public
as $$
  with sales as (
    select p.id, p.created_at, count(a.id) as open_count
    from public.profiles p
    left join public.applications a
      on a.salesperson_id = p.id
     and a.status in (
          'NEW', 'CONTACTED', 'SITE_VISIT', 'DRAFT',
          'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'AGREEMENT', 'ACTIVATION_PENDING'
        )
    where p.status = 'ACTIVE'
      and p.role in ('SALES_EXECUTIVE', 'SALES_MANAGER')
    group by p.id, p.created_at
  )
  select coalesce(
    (select id from sales order by open_count, created_at limit 1),
    (
      select id
      from public.profiles
      where status = 'ACTIVE'
        and role in ('SUPER_ADMIN', 'ADMIN')
      order by created_at
      limit 1
    )
  );
$$;

comment on function public.pick_application_owner() is
  'Least-loaded active sales executive or manager; falls back to HQ so a public application is never ownerless.';

revoke all on function public.pick_application_owner() from public, anon, authenticated;
grant execute on function public.pick_application_owner() to service_role;

-- Round-robin existing ownerless open applications. A single pick_application_owner()
-- call is stable for the statement and would dump every row onto one person.
do $$
declare
  rec record;
  owners uuid[];
  n int;
  i int := 0;
begin
  select array_agg(id order by created_at) into owners
  from public.profiles
  where status = 'ACTIVE'
    and role in ('SALES_EXECUTIVE', 'SALES_MANAGER');

  if owners is null then
    select array_agg(id order by created_at) into owners
    from public.profiles
    where status = 'ACTIVE'
      and role in ('SUPER_ADMIN', 'ADMIN');
  end if;

  n := coalesce(array_length(owners, 1), 0);
  if n = 0 then
    return;
  end if;

  for rec in
    select id
    from public.applications
    where salesperson_id is null
      and status in (
        'NEW', 'CONTACTED', 'SITE_VISIT', 'DRAFT',
        'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'AGREEMENT', 'ACTIVATION_PENDING'
      )
    order by created_at
  loop
    i := i + 1;
    update public.applications
      set salesperson_id = owners[1 + ((i - 1) % n)]
      where id = rec.id;
  end loop;
end $$;

create or replace function public.dashboard_pipeline_counts()
returns jsonb
language sql
stable
set search_path = public
as $$
  select jsonb_build_object(
    'byStatus', (
      select coalesce(jsonb_object_agg(status, cnt), '{}'::jsonb)
      from (
        select status, count(*)::int as cnt from public.applications group by status
      ) s
    ),
    'pendingFollowUps', (
      select count(*)::int from public.follow_ups where status = 'PENDING'
    ),
    'totalApplications', (select count(*)::int from public.applications),
    'activeFranchises', (select count(*)::int from public.franchises where status = 'ACTIVE'),
    'committedFees', (
      select coalesce(sum(franchise_fee), 0)
      from public.franchises
      where status = 'ACTIVE'
    ),
    'approvedApplications', (
      select count(*)::int
      from public.applications
      where status in ('APPROVED', 'AGREEMENT', 'ACTIVATION_PENDING', 'ACTIVATED', 'STORE_LAUNCHED')
    )
  );
$$;

revoke all on function public.dashboard_pipeline_counts() from public, anon, authenticated;
grant execute on function public.dashboard_pipeline_counts() to service_role;
