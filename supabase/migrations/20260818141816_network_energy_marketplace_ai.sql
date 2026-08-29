-- Schema for the four remaining console modules.
--
-- These screens previously rendered from src/data/*.ts and discarded every write. This
-- models the core of each rather than every speculative sub-feature the fixtures hinted
-- at: enough to run the thing, not a guess at a product that does not exist yet. Anything
-- genuinely requiring an external feed (inverter telemetry, live FX, carbon registries) is
-- left out rather than faked.

-- ═══════════════════════════════════════════════════════════════════════════
-- National network: multi-state operations
-- ═══════════════════════════════════════════════════════════════════════════

create table public.zones (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  code text unique,
  -- The states this zone covers. A lookup table would be over-modelling until a state
  -- needs attributes of its own.
  states text[] not null default '{}',
  manager_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.warehouses (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  tier text not null default 'REGIONAL'
    check (tier in ('NATIONAL', 'REGIONAL', 'DISTRICT')),
  zone_id uuid references public.zones (id) on delete set null,
  city text,
  state text,
  address text,
  capacity_sq_ft integer check (capacity_sq_ft is null or capacity_sq_ft > 0),
  manager_id uuid references public.profiles (id) on delete set null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index warehouses_zone_id_idx on public.warehouses (zone_id);

create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  shipment_number text not null unique,
  from_warehouse_id uuid references public.warehouses (id) on delete set null,
  to_franchise_id uuid references public.franchises (id) on delete set null,
  to_warehouse_id uuid references public.warehouses (id) on delete set null,
  status text not null default 'PREPARING'
    check (status in ('PREPARING', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED')),
  carrier text,
  tracking_reference text,
  dispatched_at timestamptz,
  delivered_at timestamptz,
  -- Line items are a jsonb payload: shipments are read as a whole, never queried by
  -- individual line, so a child table would add joins without buying anything.
  items jsonb not null default '[]'::jsonb,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- A shipment goes to exactly one destination.
  constraint shipments_single_destination check (
    (to_franchise_id is not null)::int + (to_warehouse_id is not null)::int = 1
  )
);

create index shipments_status_idx on public.shipments (status);
create index shipments_to_franchise_idx on public.shipments (to_franchise_id);
create index shipments_created_at_idx on public.shipments (created_at desc);

create table public.technician_jobs (
  id uuid primary key default gen_random_uuid(),
  job_number text not null unique,
  franchise_id uuid references public.franchises (id) on delete set null,
  customer_id uuid references public.customers (id) on delete set null,
  technician_id uuid references public.profiles (id) on delete set null,
  job_type text not null default 'INSTALLATION'
    check (job_type in ('INSTALLATION', 'SERVICE', 'INSPECTION', 'REPAIR', 'AMC')),
  status text not null default 'SCHEDULED'
    check (status in ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
  priority text not null default 'MEDIUM',
  scheduled_at timestamptz,
  completed_at timestamptz,
  capacity_kw numeric(8, 2),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index technician_jobs_status_idx on public.technician_jobs (status);
create index technician_jobs_franchise_idx on public.technician_jobs (franchise_id);
create index technician_jobs_scheduled_idx on public.technician_jobs (scheduled_at);

-- ═══════════════════════════════════════════════════════════════════════════
-- Unite Energy: renewable project exchange
-- ═══════════════════════════════════════════════════════════════════════════

create table public.energy_projects (
  id uuid primary key default gen_random_uuid(),
  project_code text not null unique,
  name text not null,
  developer text,
  technology text not null default 'SOLAR'
    check (technology in ('SOLAR', 'WIND', 'WIND_SOLAR_HYBRID', 'BESS', 'EV_CHARGING')),
  state text,
  location text,
  total_capacity_mw numeric(10, 2) not null check (total_capacity_mw > 0),
  available_capacity_mw numeric(10, 2) not null default 0
    check (available_capacity_mw >= 0),
  expected_tariff numeric(8, 2) check (expected_tariff is null or expected_tariff >= 0),
  commercial_model text
    check (commercial_model is null or commercial_model in
      ('GROUP_CAPTIVE', 'PPA_THIRD_PARTY', 'RESCO', 'OPEN_ACCESS', 'CAPEX')),
  cod_stage text not null default 'UNDER_CONSTRUCTION'
    check (cod_stage in ('PLANNING', 'UNDER_CONSTRUCTION', 'OPERATIONAL', 'DECOMMISSIONED')),
  -- Verification is a claim about diligence, so it records who made it and when.
  verification_status text not null default 'UNVERIFIED'
    check (verification_status in ('UNVERIFIED', 'ESTIMATED', 'VERIFIED', 'CONTRACTED')),
  verified_by uuid references public.profiles (id) on delete set null,
  verified_at timestamptz,
  grid_connectivity text,
  module_technology text,
  risk_score integer check (risk_score is null or (risk_score between 0 and 100)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint energy_projects_available_within_total
    check (available_capacity_mw <= total_capacity_mw)
);

create index energy_projects_technology_idx on public.energy_projects (technology);
create index energy_projects_state_idx on public.energy_projects (state);
create index energy_projects_cod_idx on public.energy_projects (cod_stage);

create table public.energy_buyers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  buyer_type text not null default 'CI_INDUSTRIAL'
    check (buyer_type in ('CI_INDUSTRIAL', 'CI_COMMERCIAL', 'DISCOM', 'GOVERNMENT', 'RESIDENTIAL_RWA')),
  state text,
  city text,
  contact_name text,
  contact_email text,
  contact_phone text,
  sanctioned_load_mw numeric(10, 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.energy_requirements (
  id uuid primary key default gen_random_uuid(),
  requirement_code text not null unique,
  buyer_id uuid not null references public.energy_buyers (id) on delete cascade,
  required_capacity_mw numeric(10, 2) not null check (required_capacity_mw > 0),
  technology_preference text,
  state text,
  target_tariff numeric(8, 2),
  commercial_model text,
  status text not null default 'OPEN'
    check (status in ('OPEN', 'MATCHING', 'CONTRACTED', 'WITHDRAWN')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index energy_requirements_buyer_idx on public.energy_requirements (buyer_id);
create index energy_requirements_status_idx on public.energy_requirements (status);

-- Expression of interest: a buyer's requirement against a specific project.
create table public.energy_eoi (
  id uuid primary key default gen_random_uuid(),
  eoi_number text not null unique,
  requirement_id uuid not null references public.energy_requirements (id) on delete cascade,
  project_id uuid not null references public.energy_projects (id) on delete cascade,
  capacity_mw numeric(10, 2) not null check (capacity_mw > 0),
  offered_tariff numeric(8, 2),
  status text not null default 'SUBMITTED'
    check (status in ('SUBMITTED', 'UNDER_REVIEW', 'ACCEPTED', 'REJECTED', 'WITHDRAWN')),
  submitted_by uuid references public.profiles (id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- One live EOI per requirement/project pair; re-expressing interest updates it.
  unique (requirement_id, project_id)
);

create index energy_eoi_project_idx on public.energy_eoi (project_id);
create index energy_eoi_status_idx on public.energy_eoi (status);

-- ═══════════════════════════════════════════════════════════════════════════
-- Marketplace
-- ═══════════════════════════════════════════════════════════════════════════

create table public.marketplace_listings (
  id uuid primary key default gen_random_uuid(),
  listing_code text not null unique,
  title text not null,
  category text not null default 'EQUIPMENT'
    check (category in ('EQUIPMENT', 'EPC_SERVICE', 'FINANCING', 'LOGISTICS', 'CONSULTING', 'BESS', 'EV')),
  provider_name text not null,
  description text,
  state text,
  city text,
  price_from numeric(14, 2) check (price_from is null or price_from >= 0),
  price_to numeric(14, 2) check (price_to is null or price_to >= 0),
  unit text,
  contact_email text,
  contact_phone text,
  active boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint marketplace_listings_price_range
    check (price_to is null or price_from is null or price_to >= price_from)
);

create index marketplace_listings_category_idx on public.marketplace_listings (category);
create index marketplace_listings_active_idx on public.marketplace_listings (active) where active;

create table public.marketplace_enquiries (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.marketplace_listings (id) on delete cascade,
  franchise_id uuid references public.franchises (id) on delete set null,
  raised_by uuid references public.profiles (id) on delete set null,
  message text,
  status text not null default 'OPEN'
    check (status in ('OPEN', 'RESPONDED', 'CLOSED')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index marketplace_enquiries_listing_idx on public.marketplace_enquiries (listing_id);

-- ═══════════════════════════════════════════════════════════════════════════
-- AI governance
-- ═══════════════════════════════════════════════════════════════════════════

create table public.ai_governance_logs (
  id uuid primary key default gen_random_uuid(),
  feature text not null,
  model text,
  actor_id uuid references public.profiles (id) on delete set null,
  -- Prompts and outputs can carry customer data, so this table is never client-readable.
  prompt_summary text,
  output_summary text,
  decision text,
  -- A human must be able to see whether a machine suggestion was accepted.
  human_reviewed boolean not null default false,
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  confidence numeric(5, 2) check (confidence is null or (confidence between 0 and 100)),
  latency_ms integer,
  entity_type text,
  entity_id text,
  created_at timestamptz not null default now()
);

create index ai_governance_logs_feature_idx on public.ai_governance_logs (feature);
create index ai_governance_logs_created_idx on public.ai_governance_logs (created_at desc);
create index ai_governance_logs_review_idx on public.ai_governance_logs (human_reviewed);

create table public.knowledge_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text,
  body text,
  tags text[] not null default '{}',
  published boolean not null default true,
  author_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index knowledge_articles_category_idx on public.knowledge_articles (category);

-- ═══════════════════════════════════════════════════════════════════════════
-- Triggers, search, RLS
-- ═══════════════════════════════════════════════════════════════════════════

do $$
declare t text;
begin
  foreach t in array array[
    'zones','warehouses','shipments','technician_jobs','energy_projects','energy_buyers',
    'energy_requirements','energy_eoi','marketplace_listings','marketplace_enquiries',
    'knowledge_articles'
  ]
  loop
    execute format(
      'create trigger set_updated_at before update on public.%I
         for each row execute function public.set_updated_at()', t);
  end loop;
end;
$$;

create index energy_projects_search_trgm_idx on public.energy_projects
  using gin (name extensions.gin_trgm_ops, developer extensions.gin_trgm_ops,
             project_code extensions.gin_trgm_ops);
create index marketplace_listings_search_trgm_idx on public.marketplace_listings
  using gin (title extensions.gin_trgm_ops, provider_name extensions.gin_trgm_ops);
create index knowledge_articles_search_trgm_idx on public.knowledge_articles
  using gin (title extensions.gin_trgm_ops);

do $$
declare t text;
begin
  foreach t in array array[
    'zones','warehouses','shipments','technician_jobs','energy_projects','energy_buyers',
    'energy_requirements','energy_eoi','marketplace_listings','marketplace_enquiries',
    'ai_governance_logs','knowledge_articles'
  ]
  loop
    execute format('alter table public.%I enable row level security', t);
    -- Reachable only through the API's secret key, exactly like the rest of the schema.
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end;
$$;
