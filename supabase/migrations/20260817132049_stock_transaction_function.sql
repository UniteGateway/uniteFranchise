-- Applies a stock movement and records it, atomically.
--
-- The API previously read the inventory row, adjusted the quantity in JavaScript and
-- wrote it back. Two concurrent movements on the same product could each read the same
-- starting quantity and one write would silently overwrite the other. Doing the whole
-- thing in one statement-level transaction with SELECT ... FOR UPDATE removes that race.
--
-- SECURITY INVOKER: the API calls this with the secret key, which already bypasses RLS.
-- Making it SECURITY DEFINER would hand the same power to any role that can execute it.

create or replace function public.record_stock_transaction(
  p_product_id uuid,
  p_franchise_id uuid,
  p_type text,
  p_quantity integer,
  p_reference_number text default null,
  p_notes text default null,
  p_created_by uuid default null
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_inventory_id uuid;
  v_quantity integer;
  v_reserved integer;
  v_reorder integer;
  v_warehouse text;
  v_transaction_id uuid;
begin
  if p_quantity is null or p_quantity < 0 then
    raise exception 'Quantity must be zero or greater'
      using errcode = '23514';
  end if;

  if p_type not in
     ('PURCHASE', 'SALE', 'TRANSFER_IN', 'TRANSFER_OUT', 'RETURN', 'ADJUSTMENT') then
    raise exception 'Unknown stock transaction type: %', p_type
      using errcode = '23514';
  end if;

  -- Lock the existing stock row for this product/franchise pair. franchise_id IS NULL
  -- means central warehouse stock, so the comparison has to be null-safe.
  select id, quantity, reserved_quantity, reorder_level, warehouse_id
    into v_inventory_id, v_quantity, v_reserved, v_reorder, v_warehouse
  from public.inventory
  where product_id = p_product_id
    and franchise_id is not distinct from p_franchise_id
  for update;

  if v_inventory_id is null then
    insert into public.inventory (product_id, franchise_id, quantity, reserved_quantity)
    values (p_product_id, p_franchise_id, 0, 0)
    returning id, quantity, reserved_quantity, reorder_level, warehouse_id
      into v_inventory_id, v_quantity, v_reserved, v_reorder, v_warehouse;
  end if;

  if p_type in ('PURCHASE', 'TRANSFER_IN', 'RETURN') then
    v_quantity := v_quantity + p_quantity;
  elsif p_type in ('SALE', 'TRANSFER_OUT') then
    if p_quantity > v_quantity then
      raise exception
        'Insufficient stock: % on hand, % requested', v_quantity, p_quantity
        using errcode = '23514';
    end if;
    v_quantity := v_quantity - p_quantity;
  else -- ADJUSTMENT sets an absolute count
    v_quantity := p_quantity;
  end if;

  update public.inventory
     set quantity = v_quantity
   where id = v_inventory_id;

  insert into public.stock_transactions
    (inventory_id, product_id, type, quantity, reference_number, notes, created_by)
  values
    (v_inventory_id, p_product_id, p_type, p_quantity, p_reference_number, p_notes,
     p_created_by)
  returning id into v_transaction_id;

  -- Keep the catalogue's in_stock flag consistent with the central warehouse count.
  if p_franchise_id is null then
    update public.products
       set in_stock = (v_quantity > 0)
     where id = p_product_id;
  end if;

  return jsonb_build_object(
    'inventory', jsonb_build_object(
      'id', v_inventory_id,
      'productId', p_product_id,
      'franchiseId', p_franchise_id,
      'warehouseId', v_warehouse,
      'quantity', v_quantity,
      'reservedQuantity', v_reserved,
      'availableQuantity', greatest(0, v_quantity - v_reserved),
      'reorderLevel', v_reorder
    ),
    'transaction', jsonb_build_object(
      'id', v_transaction_id,
      'inventoryId', v_inventory_id,
      'productId', p_product_id,
      'type', p_type,
      'quantity', p_quantity,
      'referenceNumber', p_reference_number,
      'notes', p_notes
    )
  );
end;
$$;

-- Postgres grants EXECUTE to PUBLIC on new functions, which would make this callable
-- by anon and authenticated through the Data API. Only the API's secret key should be
-- able to move stock.
revoke all on function public.record_stock_transaction(
  uuid, uuid, text, integer, text, text, uuid
) from public, anon, authenticated;
