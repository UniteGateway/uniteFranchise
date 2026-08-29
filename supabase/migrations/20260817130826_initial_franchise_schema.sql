-- Unite Solar Franchise — initial schema
--
-- Replaces the in-memory DataStore (src/services/store.ts) with real Postgres tables.
-- Access model: the Express API is the only client, and it connects with the secret
-- (service_role) key, which bypasses RLS. RLS is still enabled on every table so that
-- nothing is reachable through the Data API if the anon/publishable key ever leaks.
-- Policies are added only for the handful of rows a signed-in user may read directly.

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------

-- Trigram matching. The list endpoints search with `ilike '%term%'`, which no btree
-- index can serve; a GIN trigram index can. Installed into the extensions schema,
-- which is Supabase's convention for keeping public clean.
create extension if not exists pg_trgm with schema extensions;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create type user_role as enum (
  'SUPER_ADMIN',
  'ADMIN',
  'SALES_MANAGER',
  'SALES_EXECUTIVE',
  'FRANCHISE_REVIEWER',
  'FINANCE',
  'TECHNICAL_TEAM',
  'CUSTOMER_CARE',
  'STOCK_MANAGER',
  'FRANCHISE_PARTNER'
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles — application data for a Supabase Auth user
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  email text not null unique,
  phone text,
  role user_role not null default 'SALES_EXECUTIVE',
  status text not null default 'ACTIVE',
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is
  'Application profile for each auth.users row. The authoritative copy of role for
   authorization lives in auth.users.raw_app_meta_data->>''role''; this column mirrors
   it for querying and is kept in sync by the API.';

create index profiles_role_idx on public.profiles (role);

-- ---------------------------------------------------------------------------
-- Reference / configuration data
-- ---------------------------------------------------------------------------

create table public.system_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.territories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  state text not null,
  district text not null,
  city text,
  pincode text,
  status text not null default 'AVAILABLE'
    check (status in ('AVAILABLE', 'RESERVED', 'ALLOTTED')),
  exclusive boolean not null default false,
  assigned_franchise_id uuid,

  -- Directory content shown on the public territory listing. This used to live in
  -- src/data/defaultData.ts, which meant the sales team could not change it without a
  -- code deploy.
  rights_type text,
  allotted_partner_name text,
  store_name text,
  store_address text,
  launch_date text,
  solar_potential text,
  district_population text,
  active_company_leads integer not null default 0,
  monthly_revenue_potential text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index territories_state_idx on public.territories (state);
create index territories_status_idx on public.territories (status);

create table public.product_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.partner_brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo text,
  category text,
  description text,
  active boolean not null default true,
  territories text default 'Pan-India',
  commercial_terms text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  name text not null,
  category_id uuid references public.product_categories (id) on delete set null,
  brand_id uuid references public.partner_brands (id) on delete set null,
  mrp numeric(14, 2) not null default 0,
  selling_price numeric(14, 2) not null default 0,
  purchase_price numeric(14, 2) not null default 0,
  margin_min numeric(5, 2) not null default 6,
  margin_max numeric(5, 2) not null default 10,
  specifications text,
  warranty_years integer not null default 5,
  image_url text,
  active boolean not null default true,
  in_stock boolean not null default true,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_category_id_idx on public.products (category_id);
create index products_brand_id_idx on public.products (brand_id);
create index products_active_idx on public.products (active) where active;

-- ---------------------------------------------------------------------------
-- Lead capture
-- ---------------------------------------------------------------------------

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  lead_number text not null unique,
  source text not null default 'FIELD_VISIT',
  name text not null,
  phone text not null,
  whatsapp text,
  email text,
  city text not null,
  state text not null,
  district text,
  pincode text,
  business_name text,
  business_type text default 'ELECTRICAL_STORE',
  salesperson_id uuid references public.profiles (id) on delete set null,
  territory_id uuid references public.territories (id) on delete set null,
  status text not null default 'NEW',
  priority text not null default 'MEDIUM',
  notes text,
  potential_score integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index leads_status_idx on public.leads (status);
create index leads_salesperson_id_idx on public.leads (salesperson_id);
create index leads_territory_id_idx on public.leads (territory_id);
create index leads_created_at_idx on public.leads (created_at desc);

-- GET /api/leads searches these with ilike '%term%' and filters city/state with a
-- wildcard-free ilike. Trigram GIN covers both; a plain or lower() btree covers neither.
create index leads_search_trgm_idx on public.leads
  using gin (lead_number extensions.gin_trgm_ops, name extensions.gin_trgm_ops,
             phone extensions.gin_trgm_ops, business_name extensions.gin_trgm_ops,
             city extensions.gin_trgm_ops);
create index leads_state_trgm_idx on public.leads
  using gin (state extensions.gin_trgm_ops);

create table public.lead_status_history (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  from_status text,
  to_status text not null,
  changed_by uuid references public.profiles (id) on delete set null,
  changed_by_name text,
  notes text,
  created_at timestamptz not null default now()
);

create index lead_status_history_lead_id_idx on public.lead_status_history (lead_id);

create table public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  salesperson_id uuid references public.profiles (id) on delete set null,
  type text not null default 'CALL',
  scheduled_at timestamptz not null,
  notes text,
  status text not null default 'PENDING',
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index follow_ups_lead_id_idx on public.follow_ups (lead_id);
create index follow_ups_salesperson_id_idx on public.follow_ups (salesperson_id);
create index follow_ups_scheduled_at_idx on public.follow_ups (scheduled_at);

-- ---------------------------------------------------------------------------
-- Franchise application funnel
-- ---------------------------------------------------------------------------

create table public.applicants (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads (id) on delete set null,
  full_name text not null,
  mobile text not null,
  whatsapp text,
  email text,
  date_of_birth date,
  address text,
  city text,
  district text,
  state text,
  pincode text,
  photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index applicants_lead_id_idx on public.applicants (lead_id);
create index applicants_mobile_idx on public.applicants (mobile);

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references public.applicants (id) on delete cascade,
  business_name text not null,
  business_type text not null default 'ELECTRICAL_STORE',
  years_in_business text,
  annual_turnover_range text,
  monthly_customer_range text,
  solar_experience text,
  employee_count text,
  existing_dealerships text,
  existing_product_categories text,
  gst_available boolean not null default false,
  gst_number text,
  pan_available boolean not null default false,
  pan_number text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index businesses_applicant_id_idx on public.businesses (applicant_id);

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references public.applicants (id) on delete cascade,
  business_id uuid references public.businesses (id) on delete set null,
  address text not null,
  city text not null,
  district text,
  state text not null,
  pincode text,
  latitude double precision,
  longitude double precision,
  area_sq_ft integer not null,
  frontage text,
  storage_area text,
  parking_available boolean not null default false,
  floor_count integer not null default 1,
  ownership_type text not null default 'OWNED',
  google_maps_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index stores_applicant_id_idx on public.stores (applicant_id);
create index stores_business_id_idx on public.stores (business_id);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  application_number text not null unique,
  lead_id uuid references public.leads (id) on delete set null,
  applicant_id uuid not null references public.applicants (id) on delete cascade,
  business_id uuid references public.businesses (id) on delete set null,
  store_id uuid references public.stores (id) on delete set null,
  territory_id uuid references public.territories (id) on delete set null,
  salesperson_id uuid references public.profiles (id) on delete set null,
  franchise_fee numeric(14, 2) not null default 500000,
  investment_capacity text,
  financing_required boolean not null default false,
  loan_assistance_required boolean not null default false,
  service_profit_share numeric(5, 2) not null default 20,
  product_margin_min numeric(5, 2) not null default 6,
  product_margin_max numeric(5, 2) not null default 10,
  status text not null default 'SUBMITTED',
  potential_score integer not null default 0,
  score_breakdown jsonb not null default '{}'::jsonb,
  score_category text,
  review_notes text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index applications_status_idx on public.applications (status);
create index applications_applicant_id_idx on public.applications (applicant_id);
create index applications_salesperson_id_idx on public.applications (salesperson_id);
create index applications_lead_id_idx on public.applications (lead_id);
create index applications_created_at_idx on public.applications (created_at desc);

create table public.store_photos (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  type text not null,
  file_url text not null,
  thumbnail_url text,
  file_name text,
  mime_type text default 'image/jpeg',
  latitude double precision,
  longitude double precision,
  captured_at timestamptz,
  uploaded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index store_photos_application_id_idx on public.store_photos (application_id);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  type text not null,
  file_url text not null,
  file_name text,
  mime_type text default 'application/pdf',
  verification_status text not null default 'PENDING'
    check (verification_status in ('PENDING', 'VERIFIED', 'REJECTED')),
  verified_by uuid references public.profiles (id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index documents_application_id_idx on public.documents (application_id);

-- ---------------------------------------------------------------------------
-- Active franchises
-- ---------------------------------------------------------------------------

create table public.franchises (
  id uuid primary key default gen_random_uuid(),
  franchise_number text not null unique,
  application_id uuid not null references public.applications (id) on delete restrict,
  partner_user_id uuid references public.profiles (id) on delete set null,
  territory_id uuid references public.territories (id) on delete set null,
  activation_date timestamptz not null default now(),
  status text not null default 'ACTIVE',
  franchise_fee numeric(14, 2) not null default 500000,
  store_launch_date timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index franchises_application_id_idx on public.franchises (application_id);
create index franchises_partner_user_id_idx on public.franchises (partner_user_id);
create index franchises_territory_id_idx on public.franchises (territory_id);

-- territories.assigned_franchise_id is declared above, before franchises exists.
alter table public.territories
  add constraint territories_assigned_franchise_id_fkey
  foreign key (assigned_franchise_id) references public.franchises (id) on delete set null;

create index territories_assigned_franchise_id_idx
  on public.territories (assigned_franchise_id);

create table public.onboarding_tasks (
  id uuid primary key default gen_random_uuid(),
  franchise_id uuid not null references public.franchises (id) on delete cascade,
  task_type text not null,
  status text not null default 'PENDING',
  assigned_to text,
  notes text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index onboarding_tasks_franchise_id_idx on public.onboarding_tasks (franchise_id);

-- ---------------------------------------------------------------------------
-- Inventory
-- ---------------------------------------------------------------------------

create table public.inventory (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  franchise_id uuid references public.franchises (id) on delete cascade,
  warehouse_id text not null default 'MAIN_WH',
  quantity integer not null default 0 check (quantity >= 0),
  reserved_quantity integer not null default 0 check (reserved_quantity >= 0),
  reorder_level integer not null default 10,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.inventory.quantity is
  'available_quantity is intentionally not stored — it is quantity - reserved_quantity
   and is computed by the API to avoid a column that can drift out of sync.';

-- One stock row per product per franchise. franchise_id is nullable (central
-- warehouse stock), and NULLs are not deduplicated by a plain unique index, so
-- the central row needs its own partial unique index.
create unique index inventory_product_franchise_key
  on public.inventory (product_id, franchise_id)
  where franchise_id is not null;

create unique index inventory_product_central_key
  on public.inventory (product_id)
  where franchise_id is null;

create index inventory_franchise_id_idx on public.inventory (franchise_id);

create table public.stock_transactions (
  id uuid primary key default gen_random_uuid(),
  inventory_id uuid not null references public.inventory (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  type text not null check (
    type in ('PURCHASE', 'SALE', 'TRANSFER_IN', 'TRANSFER_OUT', 'RETURN', 'ADJUSTMENT')
  ),
  quantity integer not null,
  reference_number text,
  notes text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index stock_transactions_inventory_id_idx on public.stock_transactions (inventory_id);
create index stock_transactions_product_id_idx on public.stock_transactions (product_id);
create index stock_transactions_created_at_idx on public.stock_transactions (created_at desc);

-- ---------------------------------------------------------------------------
-- Downstream customer CRM
-- ---------------------------------------------------------------------------

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  franchise_id uuid references public.franchises (id) on delete set null,
  name text not null,
  phone text not null,
  email text,
  address text not null,
  city text not null,
  state text,
  customer_type text not null default 'RESIDENTIAL',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index customers_franchise_id_idx on public.customers (franchise_id);
create index customers_search_trgm_idx on public.customers
  using gin (name extensions.gin_trgm_ops, phone extensions.gin_trgm_ops,
             city extensions.gin_trgm_ops);

create table public.quotations (
  id uuid primary key default gen_random_uuid(),
  quotation_number text not null unique,
  customer_id uuid not null references public.customers (id) on delete cascade,
  franchise_id uuid references public.franchises (id) on delete set null,
  total_amount numeric(14, 2) not null,
  items jsonb not null default '[]'::jsonb,
  status text not null default 'GENERATED',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index quotations_customer_id_idx on public.quotations (customer_id);
create index quotations_franchise_id_idx on public.quotations (franchise_id);

create table public.sales_orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid not null references public.customers (id) on delete cascade,
  franchise_id uuid references public.franchises (id) on delete set null,
  total_amount numeric(14, 2) not null,
  items jsonb not null default '[]'::jsonb,
  status text not null default 'CONFIRMED',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index sales_orders_customer_id_idx on public.sales_orders (customer_id);
create index sales_orders_franchise_id_idx on public.sales_orders (franchise_id);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  service_number text not null unique,
  customer_id uuid not null references public.customers (id) on delete cascade,
  franchise_id uuid references public.franchises (id) on delete set null,
  service_type text not null default 'SOLAR_INSTALLATION',
  service_value numeric(14, 2) not null,
  cost numeric(14, 2) not null default 0,
  net_profit numeric(14, 2) not null default 0,
  franchise_profit_share numeric(14, 2) not null default 0,
  profit_share_percent numeric(5, 2) not null default 20,
  status text not null default 'COMPLETED',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index services_customer_id_idx on public.services (customer_id);
create index services_franchise_id_idx on public.services (franchise_id);

create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number text not null unique,
  customer_id uuid references public.customers (id) on delete set null,
  franchise_id uuid references public.franchises (id) on delete set null,
  category text not null default 'TECHNICAL',
  priority text not null default 'MEDIUM',
  subject text not null,
  description text,
  assigned_to text,
  status text not null default 'OPEN',
  resolution_notes text,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index support_tickets_status_idx on public.support_tickets (status);
create index support_tickets_franchise_id_idx on public.support_tickets (franchise_id);
create index support_tickets_created_at_idx on public.support_tickets (created_at desc);

-- ---------------------------------------------------------------------------
-- Training and financing
-- ---------------------------------------------------------------------------

create table public.training_programs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text,
  description text,
  duration_hours integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.training_enrollments (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.training_programs (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete cascade,
  franchise_id uuid references public.franchises (id) on delete set null,
  status text not null default 'ENROLLED',
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz
);

create index training_enrollments_program_id_idx on public.training_enrollments (program_id);
create index training_enrollments_user_id_idx on public.training_enrollments (user_id);

create table public.financing_programs (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  program_name text not null,
  description text,
  eligibility text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.financing_applications (
  id uuid primary key default gen_random_uuid(),
  franchise_application_id uuid references public.applications (id) on delete cascade,
  program_id uuid references public.financing_programs (id) on delete set null,
  requested_amount numeric(14, 2) not null,
  status text not null default 'SUBMITTED',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index financing_applications_application_id_idx
  on public.financing_applications (franchise_application_id);

-- ---------------------------------------------------------------------------
-- Platform plumbing
-- ---------------------------------------------------------------------------

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  body text,
  type text not null default 'INFO',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_user_id_idx on public.notifications (user_id, created_at desc);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  actor_name text,
  action text not null,
  entity_type text,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  ip_address inet,
  created_at timestamptz not null default now()
);

create index audit_logs_created_at_idx on public.audit_logs (created_at desc);
create index audit_logs_actor_id_idx on public.audit_logs (actor_id);
create index audit_logs_entity_idx on public.audit_logs (entity_type, entity_id);

-- One-time passwords. The code it replaces hardcoded "4321" and returned it in the
-- response body; this stores only a hash and never exposes the code.
create table public.otp_challenges (
  id uuid primary key default gen_random_uuid(),
  phone text not null,
  code_hash text not null,
  attempts integer not null default 0,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create index otp_challenges_phone_idx on public.otp_challenges (phone, created_at desc);

-- ---------------------------------------------------------------------------
-- Search indexes
--
-- One trigram GIN index per table whose list endpoint exposes a `search` parameter,
-- covering exactly the columns that endpoint searches.
-- ---------------------------------------------------------------------------

create index profiles_search_trgm_idx on public.profiles
  using gin (name extensions.gin_trgm_ops, email extensions.gin_trgm_ops,
             phone extensions.gin_trgm_ops);

create index territories_search_trgm_idx on public.territories
  using gin (name extensions.gin_trgm_ops, district extensions.gin_trgm_ops,
             city extensions.gin_trgm_ops);
create index territories_state_trgm_idx on public.territories
  using gin (state extensions.gin_trgm_ops);

create index products_search_trgm_idx on public.products
  using gin (name extensions.gin_trgm_ops, sku extensions.gin_trgm_ops,
             specifications extensions.gin_trgm_ops);

create index applicants_search_trgm_idx on public.applicants
  using gin (full_name extensions.gin_trgm_ops, mobile extensions.gin_trgm_ops,
             email extensions.gin_trgm_ops, city extensions.gin_trgm_ops);

create index applications_search_trgm_idx on public.applications
  using gin (application_number extensions.gin_trgm_ops);

create index support_tickets_search_trgm_idx on public.support_tickets
  using gin (ticket_number extensions.gin_trgm_ops, subject extensions.gin_trgm_ops,
             description extensions.gin_trgm_ops);

create index audit_logs_search_trgm_idx on public.audit_logs
  using gin (action extensions.gin_trgm_ops, actor_name extensions.gin_trgm_ops,
             entity_type extensions.gin_trgm_ops);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------

do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'system_settings', 'territories', 'product_categories',
    'partner_brands', 'products', 'leads', 'follow_ups', 'applicants',
    'businesses', 'stores', 'applications', 'documents', 'franchises',
    'onboarding_tasks', 'inventory', 'customers', 'quotations', 'sales_orders',
    'services', 'support_tickets', 'training_programs', 'financing_programs',
    'financing_applications'
  ]
  loop
    execute format(
      'create trigger set_updated_at before update on public.%I
         for each row execute function public.set_updated_at()', t
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security
--
-- Every table gets RLS on. The API uses the secret key and bypasses these, so the
-- policies below describe only what a signed-in end user may read directly through
-- the Data API. Anything not listed here is reachable exclusively through the API.
-- ---------------------------------------------------------------------------

do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'system_settings', 'territories', 'product_categories',
    'partner_brands', 'products', 'leads', 'lead_status_history', 'follow_ups',
    'applicants', 'businesses', 'stores', 'applications', 'store_photos',
    'documents', 'franchises', 'onboarding_tasks', 'inventory',
    'stock_transactions', 'customers', 'quotations', 'sales_orders', 'services',
    'support_tickets', 'training_programs', 'training_enrollments',
    'financing_programs', 'financing_applications', 'notifications',
    'audit_logs', 'otp_challenges'
  ]
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end;
$$;

-- Nothing is reachable by anon/authenticated unless it is granted below. Postgres
-- default privileges vary with the project's Data API settings, so the grants are
-- made explicit rather than assumed.
revoke all on all tables in schema public from anon, authenticated;

-- A user may read and update their own profile. Note the role/status columns are
-- deliberately excluded from the UPDATE grant further down: enforcing that in the
-- policy instead would require a subquery on public.profiles from inside a policy
-- on public.profiles, which Postgres rejects as infinite recursion.
grant select on public.profiles to authenticated;
grant update (name, phone) on public.profiles to authenticated;

create policy "own profile is selectable"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "own profile is updatable"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- A user may read and dismiss their own notifications.
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

create policy "own notifications are selectable"
  on public.notifications for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "own notifications are updatable"
  on public.notifications for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Public catalogue data backs the unauthenticated landing page. It is served
-- through the API today; these policies make direct reads safe if that changes.
grant select on public.products to anon, authenticated;
grant select on public.product_categories to anon, authenticated;
grant select on public.partner_brands to anon, authenticated;
grant select on public.territories to anon, authenticated;

create policy "catalogue is publicly readable"
  on public.products for select
  to anon, authenticated
  using (active);

create policy "categories are publicly readable"
  on public.product_categories for select
  to anon, authenticated
  using (true);

create policy "brands are publicly readable"
  on public.partner_brands for select
  to anon, authenticated
  using (active);

create policy "territories are publicly readable"
  on public.territories for select
  to anon, authenticated
  using (true);
