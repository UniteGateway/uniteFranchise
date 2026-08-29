-- Hot paths that still would not hold 10,000+ franchises:
-- national inventory dumps, partner dashboard round-trips, and low-stock
-- filtering in JavaScript after downloading every row.

-- ---------------------------------------------------------------------------
-- Inventory: low-stock flag in Postgres so HQ never scans 10k × SKU rows in JS
-- ---------------------------------------------------------------------------

alter table public.inventory
  add column if not exists is_low_stock boolean
  generated always as (
    greatest(quantity - reserved_quantity, 0) <= reorder_level
  ) stored;

comment on column public.inventory.is_low_stock is
  'Generated: available (quantity - reserved) is at or below reorder_level. Used to filter low stock in SQL rather than downloading the franchise''s whole catalogue.';

create index if not exists inventory_franchise_updated_idx
  on public.inventory (franchise_id, updated_at desc);

create index if not exists inventory_low_stock_idx
  on public.inventory (franchise_id)
  where is_low_stock;

-- ---------------------------------------------------------------------------
-- Partner home: one round-trip instead of five COUNTs + a SUM
-- ---------------------------------------------------------------------------

create or replace function public.partner_summary_metrics(
  p_franchise_id uuid,
  p_salesperson_id uuid
)
returns jsonb
language sql
stable
set search_path = public
as $$
  select jsonb_build_object(
    'activeLeadsCount', (
      select count(*)::int
      from public.leads
      where salesperson_id = p_salesperson_id
        and status not in ('CONVERTED', 'NOT_INTERESTED')
    ),
    'wonCustomersCount', (
      select count(*)::int from public.customers where franchise_id = p_franchise_id
    ),
    'activeQuotationsCount', (
      select count(*)::int
      from public.quotations
      where franchise_id = p_franchise_id and status = 'GENERATED'
    ),
    'runningProjectsCount', (
      select count(*)::int
      from public.services
      where franchise_id = p_franchise_id and status = 'COMPLETED'
    ),
    'stockCount', (
      select count(*)::int from public.inventory where franchise_id = p_franchise_id
    ),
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

revoke all on function public.partner_summary_metrics(uuid, uuid) from public, anon, authenticated;
grant execute on function public.partner_summary_metrics(uuid, uuid) to service_role;
