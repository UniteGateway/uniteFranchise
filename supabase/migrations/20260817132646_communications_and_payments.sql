-- Tables backing the communication and payment services.
--
-- Both services existed in src/services but wrote to Firestore collections that no
-- route ever called, so nothing they produced was reachable. These are the Postgres
-- tables they write to now.

-- ---------------------------------------------------------------------------
-- Outbound message log (WhatsApp / SMS / email)
-- ---------------------------------------------------------------------------

create table public.communication_logs (
  id uuid primary key default gen_random_uuid(),
  channel text not null check (channel in ('WHATSAPP', 'SMS', 'EMAIL')),
  template_id text,
  recipient text not null,
  parameters jsonb not null default '{}'::jsonb,
  body_preview text,
  status text not null default 'QUEUED'
    check (status in ('QUEUED', 'SENT', 'DELIVERED', 'READ', 'FAILED', 'SKIPPED')),
  provider text,
  provider_message_id text,
  error text,
  -- The lead, application or franchise this message relates to.
  reference_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index communication_logs_recipient_idx on public.communication_logs (recipient);
create index communication_logs_reference_id_idx on public.communication_logs (reference_id);
create index communication_logs_created_at_idx on public.communication_logs (created_at desc);

comment on table public.communication_logs is
  'Audit trail of every outbound message attempt. A row is written even when no
   provider is configured (status SKIPPED) so the funnel is still traceable in dev.';

-- ---------------------------------------------------------------------------
-- Payments
-- ---------------------------------------------------------------------------

create table public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  transaction_number text not null unique,
  application_id uuid references public.applications (id) on delete set null,
  franchise_id uuid references public.franchises (id) on delete set null,
  order_id uuid references public.sales_orders (id) on delete set null,
  amount numeric(14, 2) not null check (amount > 0),
  currency text not null default 'INR',
  purpose text not null check (
    purpose in (
      'FRANCHISE_FEE', 'INITIAL_STOCK', 'SECURITY_DEPOSIT',
      'SALES_ORDER', 'RENEWAL_FEE', 'SERVICE_FEE'
    )
  ),
  gateway text not null check (
    gateway in ('RAZORPAY', 'CASHFREE', 'PAYU', 'NEFT_RTGS', 'CHEQUE', 'UPI')
  ),
  gateway_order_id text,
  gateway_payment_id text,
  status text not null default 'INITIATED' check (
    status in ('INITIATED', 'PENDING', 'SUCCESS', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED')
  ),
  payer_name text not null,
  payer_email text,
  payer_phone text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  updated_at timestamptz not null default now()
);

create index payment_transactions_application_id_idx
  on public.payment_transactions (application_id);
create index payment_transactions_franchise_id_idx
  on public.payment_transactions (franchise_id);
create index payment_transactions_status_idx on public.payment_transactions (status);

-- Backs the `search` parameter on GET /api/payments.
create index payment_transactions_search_trgm_idx on public.payment_transactions
  using gin (transaction_number extensions.gin_trgm_ops,
             payer_name extensions.gin_trgm_ops,
             gateway_payment_id extensions.gin_trgm_ops);

-- A gateway payment id may only ever settle one transaction. Without this, a replayed
-- webhook or a re-submitted callback could mark a second transaction as paid.
create unique index payment_transactions_gateway_payment_id_key
  on public.payment_transactions (gateway_payment_id)
  where gateway_payment_id is not null;

-- Applications track whether the franchise fee has actually been realised.
alter table public.applications
  add column payment_status text not null default 'UNPAID'
    check (payment_status in ('UNPAID', 'PARTIAL', 'PAID')),
  add column franchise_fee_paid_at timestamptz;

-- ---------------------------------------------------------------------------
-- Rooftop site surveys
-- ---------------------------------------------------------------------------

create table public.site_surveys (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads (id) on delete set null,
  customer_id uuid references public.customers (id) on delete set null,
  franchise_id uuid references public.franchises (id) on delete set null,
  conducted_by uuid references public.profiles (id) on delete set null,
  roof_area_sq_ft numeric(10, 2) not null check (roof_area_sq_ft > 0),
  roof_type text not null default 'RCC_FLAT'
    check (roof_type in ('RCC_FLAT', 'TIN_SHED', 'TILED', 'GROUND')),
  monthly_bill numeric(12, 2) not null check (monthly_bill >= 0),
  sanctioned_load_kw numeric(8, 2),
  gps_latitude double precision,
  gps_longitude double precision,
  shading_obstacles text,
  survey_notes text,
  -- The sizing/ROI output is stored alongside the inputs so a historical survey still
  -- shows the numbers the customer was quoted, even after the tariff assumptions change.
  calculation jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index site_surveys_lead_id_idx on public.site_surveys (lead_id);
create index site_surveys_franchise_id_idx on public.site_surveys (franchise_id);
create index site_surveys_created_at_idx on public.site_surveys (created_at desc);

-- ---------------------------------------------------------------------------
-- Triggers and RLS
-- ---------------------------------------------------------------------------

create trigger set_updated_at before update on public.site_surveys
  for each row execute function public.set_updated_at();

create trigger set_updated_at before update on public.communication_logs
  for each row execute function public.set_updated_at();

create trigger set_updated_at before update on public.payment_transactions
  for each row execute function public.set_updated_at();

alter table public.communication_logs enable row level security;
alter table public.payment_transactions enable row level security;
alter table public.site_surveys enable row level security;

-- All three are reachable only through the API's secret key. No policies are created
-- and no grants are made, so anon and authenticated cannot read any of them: message
-- logs, payment records and survey data are not client-readable.
revoke all on public.communication_logs from anon, authenticated;
revoke all on public.payment_transactions from anon, authenticated;
revoke all on public.site_surveys from anon, authenticated;
