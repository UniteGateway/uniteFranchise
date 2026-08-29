-- Scale the working set to 10,000+ franchises: indexes for the hot filters,
-- SQL aggregates instead of downloading columns to sum in the API, and a
-- denormalised application search column so pipeline search does not join in JS.
--
-- Functions are invoker-security (the API uses the service role) and EXECUTE is
-- revoked from PUBLIC so they are not a PostgREST surface for anonymous callers.

-- ---------------------------------------------------------------------------
-- Hot-path indexes
-- ---------------------------------------------------------------------------

create index if not exists franchises_status_idx
  on public.franchises (status);

create index if not exists franchises_created_at_idx
  on public.franchises (created_at desc);

create index if not exists applications_status_created_idx
  on public.applications (status, created_at desc);

create index if not exists applications_territory_id_idx
  on public.applications (territory_id);

create index if not exists leads_salesperson_status_idx
  on public.leads (salesperson_id, status);

create index if not exists leads_salesperson_score_idx
  on public.leads (salesperson_id, potential_score);

create index if not exists follow_ups_salesperson_status_scheduled_idx
  on public.follow_ups (salesperson_id, status, scheduled_at);

create index if not exists sales_orders_franchise_created_idx
  on public.sales_orders (franchise_id, created_at desc);

create index if not exists services_franchise_created_idx
  on public.services (franchise_id, created_at desc);

create index if not exists customers_franchise_created_idx
  on public.customers (franchise_id, created_at desc);

create index if not exists quotations_franchise_created_idx
  on public.quotations (franchise_id, created_at desc);

create index if not exists territories_status_state_idx
  on public.territories (status, state);

create index if not exists energy_projects_available_mw_idx
  on public.energy_projects (available_capacity_mw desc);

-- One login, one franchise. Skip if a historical duplicate would block the index.
do $$
begin
  if exists (
    select 1
    from public.franchises
    where partner_user_id is not null
    group by partner_user_id
    having count(*) > 1
  ) then
    raise notice 'franchises_partner_user_unique skipped: duplicate partner_user_id rows exist';
  else
    create unique index if not exists franchises_partner_user_unique
      on public.franchises (partner_user_id)
      where partner_user_id is not null;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Pipeline search text (name / mobile / city / business / application number)
-- ---------------------------------------------------------------------------

alter table public.applications
  add column if not exists search_text text not null default '';

create or replace function public.compose_application_search_text(
  p_application_number text,
  p_applicant_id uuid,
  p_business_id uuid
)
returns text
language sql
stable
set search_path = public
as $$
  select lower(concat_ws(
    ' ',
    p_application_number,
    p.full_name,
    p.mobile,
    p.whatsapp,
    p.email,
    p.city,
    p.state,
    p.district,
    b.business_name
  ))
  from (select 1) as _x
  left join public.applicants p on p.id = p_applicant_id
  left join public.businesses b on b.id = p_business_id;
$$;

create or replace function public.applications_search_text_on_application()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.search_text := public.compose_application_search_text(
    new.application_number,
    new.applicant_id,
    new.business_id
  );
  return new;
end;
$$;

drop trigger if exists applications_search_text_tg on public.applications;
create trigger applications_search_text_tg
  before insert or update of application_number, applicant_id, business_id
  on public.applications
  for each row
  execute function public.applications_search_text_on_application();

create or replace function public.applications_search_text_from_applicant()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  update public.applications
  set search_text = public.compose_application_search_text(
    application_number,
    applicant_id,
    business_id
  )
  where applicant_id = new.id;
  return new;
end;
$$;

drop trigger if exists applicants_search_text_tg on public.applicants;
create trigger applicants_search_text_tg
  after insert or update of full_name, mobile, whatsapp, email, city, state, district
  on public.applicants
  for each row
  execute function public.applications_search_text_from_applicant();

create or replace function public.applications_search_text_from_business()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  update public.applications
  set search_text = public.compose_application_search_text(
    application_number,
    applicant_id,
    business_id
  )
  where business_id = new.id;
  return new;
end;
$$;

drop trigger if exists businesses_search_text_tg on public.businesses;
create trigger businesses_search_text_tg
  after insert or update of business_name
  on public.businesses
  for each row
  execute function public.applications_search_text_from_business();

update public.applications a
set search_text = public.compose_application_search_text(
  a.application_number,
  a.applicant_id,
  a.business_id
)
where search_text = '' or search_text is null;

create index if not exists applications_search_text_trgm_idx
  on public.applications
  using gin (search_text extensions.gin_trgm_ops);

create index if not exists franchises_franchise_number_trgm_idx
  on public.franchises
  using gin (franchise_number extensions.gin_trgm_ops);

-- ---------------------------------------------------------------------------
-- Aggregates: one round-trip, no row download
-- ---------------------------------------------------------------------------

create or replace function public.dashboard_admin_metrics()
returns jsonb
language sql
stable
set search_path = public
as $$
  select jsonb_build_object(
    'totalLeads', (select count(*)::int from public.leads),
    'newLeads', (select count(*)::int from public.leads where status = 'NEW'),
    'applications', (select count(*)::int from public.applications),
    'underReview', (
      select count(*)::int from public.applications
      where status in ('UNDER_REVIEW', 'SUBMITTED')
    ),
    'approved', (select count(*)::int from public.applications where status = 'APPROVED'),
    'activeFranchises', (select count(*)::int from public.franchises where status = 'ACTIVE'),
    'totalFranchiseFees', (select coalesce(sum(franchise_fee), 0) from public.franchises),
    'leadStatusBreakdown', (
      select coalesce(jsonb_object_agg(status, cnt), '{}'::jsonb)
      from (
        select status, count(*)::int as cnt from public.leads group by status
      ) s
    ),
    'applicationStatusBreakdown', (
      select coalesce(jsonb_object_agg(status, cnt), '{}'::jsonb)
      from (
        select status, count(*)::int as cnt from public.applications group by status
      ) s
    )
  );
$$;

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
    'activeFranchises', (select count(*)::int from public.franchises where status = 'ACTIVE')
  );
$$;

create or replace function public.executive_metrics()
returns jsonb
language sql
stable
set search_path = public
as $$
  select jsonb_build_object(
    'totalLeads', (select count(*)::int from public.leads),
    'activeApplications', (select count(*)::int from public.applications),
    'approvedFranchises', (select count(*)::int from public.franchises where status = 'ACTIVE'),
    'totalRevenueProjected', (select coalesce(sum(franchise_fee), 0) from public.applications),
    'totalSolarCapacityKw', (
      select coalesce(round(sum(
        case
          when (calculation->>'recommendedCapacityKw') ~ '^[0-9]+(\.[0-9]+)?$'
            then (calculation->>'recommendedCapacityKw')::numeric
          else 0
        end
      ), 1), 0)
      from public.site_surveys
    ),
    'leadsByStatus', (
      select coalesce(jsonb_object_agg(status, cnt), '{}'::jsonb)
      from (select status, count(*)::int as cnt from public.leads group by status) s
    ),
    'leadsByPriority', (
      select coalesce(jsonb_object_agg(priority, cnt), '{}'::jsonb)
      from (select priority, count(*)::int as cnt from public.leads group by priority) s
    ),
    'applicationsByCategory', (
      select coalesce(jsonb_object_agg(score_category, cnt), '{}'::jsonb)
      from (
        select score_category, count(*)::int as cnt
        from public.applications
        where score_category is not null
        group by score_category
      ) s
    )
  );
$$;

create or replace function public.energy_overview_metrics()
returns jsonb
language sql
stable
set search_path = public
as $$
  select jsonb_build_object(
    'projects', (select count(*)::int from public.energy_projects),
    'operationalProjects', (
      select count(*)::int from public.energy_projects where cod_stage = 'OPERATIONAL'
    ),
    'totalSupplyMw', (
      select coalesce(round(sum(total_capacity_mw)::numeric, 2), 0) from public.energy_projects
    ),
    'availableMw', (
      select coalesce(round(sum(available_capacity_mw)::numeric, 2), 0) from public.energy_projects
    ),
    'buyers', (select count(*)::int from public.energy_buyers),
    'openDemandMw', (
      select coalesce(round(sum(required_capacity_mw)::numeric, 2), 0)
      from public.energy_requirements
      where status = 'OPEN'
    ),
    'expressionsOfInterest', (select count(*)::int from public.energy_eoi)
  );
$$;

create or replace function public.network_overview_metrics()
returns jsonb
language sql
stable
set search_path = public
as $$
  select jsonb_build_object(
    'zones', (select count(*)::int from public.zones),
    'warehouses', (select count(*)::int from public.warehouses where active),
    'franchises', (select count(*)::int from public.franchises),
    'activeFranchises', (select count(*)::int from public.franchises where status = 'ACTIVE'),
    'statesLive', (
      select count(distinct state)::int
      from public.territories
      where state is not null and state <> ''
    ),
    'territories', (select count(*)::int from public.territories),
    'shipmentsInTransit', (
      select count(*)::int from public.shipments where status in ('DISPATCHED', 'IN_TRANSIT')
    ),
    'openTechnicianJobs', (
      select count(*)::int from public.technician_jobs where status in ('SCHEDULED', 'IN_PROGRESS')
    )
  );
$$;

create or replace function public.services_dashboard_metrics()
returns jsonb
language sql
stable
set search_path = public
as $$
  select jsonb_build_object(
    'totalServices', count(*)::int,
    'totalProjectValue', coalesce(sum(service_value), 0),
    'totalFranchiseProfitShare', coalesce(sum(franchise_profit_share), 0)
  )
  from public.services;
$$;

create or replace function public.territory_states()
returns jsonb
language sql
stable
set search_path = public
as $$
  select coalesce(jsonb_agg(state order by state), '[]'::jsonb)
  from (
    select distinct state
    from public.territories
    where state is not null and state <> ''
  ) s;
$$;

create or replace function public.territory_directory_counts()
returns jsonb
language sql
stable
set search_path = public
as $$
  select jsonb_build_object(
    'available', (select count(*)::int from public.territories where status = 'AVAILABLE'),
    'allotted', (select count(*)::int from public.territories where status = 'ALLOTTED'),
    'reserved', (select count(*)::int from public.territories where status = 'RESERVED'),
    'total', (select count(*)::int from public.territories)
  );
$$;

create or replace function public.partner_financials(p_franchise_id uuid)
returns jsonb
language sql
stable
set search_path = public
as $$
  select jsonb_build_object(
    'totalRevenueInr', (
      select coalesce(sum(total_amount), 0)
      from public.sales_orders
      where franchise_id = p_franchise_id
    ),
    'earnedProfitShare', (
      select coalesce(sum(franchise_profit_share), 0)
      from public.services
      where franchise_id = p_franchise_id
    )
  );
$$;

-- Not a public API. The Express service role is the only caller.
revoke all on function public.compose_application_search_text(text, uuid, uuid) from public;
revoke all on function public.applications_search_text_on_application() from public;
revoke all on function public.applications_search_text_from_applicant() from public;
revoke all on function public.applications_search_text_from_business() from public;
revoke all on function public.dashboard_admin_metrics() from public;
revoke all on function public.dashboard_pipeline_counts() from public;
revoke all on function public.executive_metrics() from public;
revoke all on function public.energy_overview_metrics() from public;
revoke all on function public.network_overview_metrics() from public;
revoke all on function public.services_dashboard_metrics() from public;
revoke all on function public.territory_states() from public;
revoke all on function public.territory_directory_counts() from public;
revoke all on function public.partner_financials(uuid) from public;

grant execute on function public.dashboard_admin_metrics() to service_role;
grant execute on function public.dashboard_pipeline_counts() to service_role;
grant execute on function public.executive_metrics() to service_role;
grant execute on function public.energy_overview_metrics() to service_role;
grant execute on function public.network_overview_metrics() to service_role;
grant execute on function public.services_dashboard_metrics() to service_role;
grant execute on function public.territory_states() to service_role;
grant execute on function public.territory_directory_counts() to service_role;
grant execute on function public.partner_financials(uuid) to service_role;
grant execute on function public.compose_application_search_text(text, uuid, uuid) to service_role;
