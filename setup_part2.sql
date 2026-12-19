-- =====================================================================
--  PART 2 — Deliveries (items brought together), transport added to cost,
--  how many are left from each delivery, opening inventory.
--  Runs after setup.sql. Safe to run again.
-- =====================================================================

create table if not exists fs_batches (
  id bigint generated always as identity primary key,
  batch_date date not null,
  kind text not null default 'purchase' check (kind in ('purchase','opening','adjust')),
  note text,
  paid_account_id bigint references fs_accounts(id),      -- null on a purchase = not paid yet (owed to carpenter)
  alloc_method text not null default 'value' check (alloc_method in ('value','qty')),
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);

create table if not exists fs_batch_items (
  id bigint generated always as identity primary key,
  batch_id bigint not null references fs_batches(id) on delete cascade,
  item_id bigint not null references fs_items(id),
  carpenter_id bigint references fs_carpenters(id),
  qty integer not null check (qty > 0),
  unit_price numeric(12,2) not null default 0,     -- what was paid for one
  extra_unit numeric(12,2) not null default 0,     -- transport etc. shared onto one
  qty_left integer not null
);
create index if not exists fs_batch_items_item_idx on fs_batch_items(item_id);

alter table fs_expenses add column if not exists batch_id bigint references fs_batches(id) on delete set null;
alter table fs_stock_moves add column if not exists batch_id bigint references fs_batches(id) on delete set null;

create table if not exists fs_sale_allocs (
  id bigint generated always as identity primary key,
  sale_item_id bigint not null references fs_sale_items(id) on delete cascade,
  batch_item_id bigint not null references fs_batch_items(id),
  qty integer not null check (qty > 0)
);

-- Share a delivery's transport (and other linked costs) over its items, and refresh costs that depend on it
create or replace function fs_batch_recost(p_batch bigint) returns void
language plpgsql security definer set search_path = public as $$
declare v_extra numeric; v_val numeric; v_qty numeric; v_method text;
begin
  if p_batch is null then return; end if;
  select alloc_method into v_method from fs_batches where id = p_batch;
  if not found then return; end if;
  select coalesce(sum(amount),0) into v_extra from fs_expenses where batch_id = p_batch;
  select coalesce(sum(qty * unit_price),0), coalesce(sum(qty),0) into v_val, v_qty from fs_batch_items where batch_id = p_batch;
  if v_method = 'value' and v_val > 0 then
    update fs_batch_items set extra_unit = round(v_extra * unit_price / v_val, 2) where batch_id = p_batch;
  elsif v_qty > 0 then
    update fs_batch_items set extra_unit = round(v_extra / v_qty, 2) where batch_id = p_batch;
  end if;
  -- "bought for" on each item = full cost of its newest delivery
  update fs_items i set cost_price = x.landed from (
    select distinct on (bi.item_id) bi.item_id, bi.unit_price + bi.extra_unit landed
    from fs_batch_items bi join fs_batches b on b.id = bi.batch_id
    where bi.item_id in (select item_id from fs_batch_items where batch_id = p_batch)
    order by bi.item_id, b.batch_date desc, bi.id desc) x
  where i.id = x.item_id;
  -- sales already taken from this delivery get their cost refreshed
  update fs_sale_items si set unit_cost = x.c from (
    select a.sale_item_id, sum(a.qty * (bi.unit_price + bi.extra_unit)) / sum(a.qty) c
    from fs_sale_allocs a join fs_batch_items bi on bi.id = a.batch_item_id
    where a.sale_item_id in (select a2.sale_item_id from fs_sale_allocs a2 join fs_batch_items b2 on b2.id = a2.batch_item_id where b2.batch_id = p_batch)
    group by a.sale_item_id) x
  where si.id = x.sale_item_id;
end $$;

create or replace function fs_expense_recost() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op in ('UPDATE','DELETE') then perform fs_batch_recost(old.batch_id); end if;
  if tg_op = 'INSERT' or (tg_op = 'UPDATE' and new.batch_id is distinct from old.batch_id) then perform fs_batch_recost(new.batch_id); end if;
  return null;
end $$;
drop trigger if exists fs_expenses_recost on fs_expenses;
create trigger fs_expenses_recost after insert or update or delete on fs_expenses for each row execute function fs_expense_recost();

-- Take stock out oldest-delivery-first. Returns the cost of one (average of what was taken).
create or replace function fs_consume(p_item bigint, p_qty int, p_sale_item bigint) returns numeric
language plpgsql security definer set search_path = public as $$
declare r record; v_left int := p_qty; v_take int; v_cost numeric := 0;
begin
  for r in select bi.id, bi.qty_left, bi.unit_price + bi.extra_unit landed
           from fs_batch_items bi join fs_batches b on b.id = bi.batch_id
           where bi.item_id = p_item and bi.qty_left > 0 order by b.batch_date, bi.id for update of bi loop
    exit when v_left = 0;
    v_take := least(v_left, r.qty_left);
    update fs_batch_items set qty_left = qty_left - v_take where id = r.id;
    if p_sale_item is not null then insert into fs_sale_allocs(sale_item_id, batch_item_id, qty) values (p_sale_item, r.id, v_take); end if;
    v_cost := v_cost + v_take * r.landed; v_left := v_left - v_take;
  end loop;
  if v_left > 0 then v_cost := v_cost + v_left * coalesce((select cost_price from fs_items where id = p_item), 0); end if;
  return round(v_cost / p_qty, 2);
end $$;

-- Record a delivery (or opening stock): several items brought together, optional transport, optional new prices
create or replace function fs_receive(p jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  v_batch bigint; v_kind text := coalesce(nullif(p->>'kind',''), 'purchase');
  v_date date := coalesce(nullif(p->>'batch_date','')::date, fs_today());
  v_acc bigint := nullif(p->>'paid_account_id','')::bigint;
  r jsonb; it fs_items%rowtype; v_qty int; v_price numeric; v_lines text := ''; v_total numeric := 0; v_tr numeric := 0;
begin
  if not fs_is_admin() then raise exception 'Only management can add stock'; end if;
  if v_kind not in ('purchase','opening') then raise exception 'Unknown kind'; end if;
  if jsonb_typeof(p->'items') is distinct from 'array' or jsonb_array_length(p->'items') = 0 then raise exception 'Add at least one item'; end if;
  if v_kind = 'opening' then v_acc := null; end if;
  insert into fs_batches(batch_date, kind, note, paid_account_id, alloc_method)
  values (v_date, v_kind, nullif(trim(p->>'note'),''), v_acc, coalesce(nullif(p->>'alloc_method',''),'value'))
  returning id into v_batch;

  for r in select value from jsonb_array_elements(p->'items') loop
    v_qty := coalesce((r->>'qty')::int, 0); v_price := coalesce((r->>'unit_price')::numeric, 0);
    select * into it from fs_items where id = (r->>'item_id')::bigint for update;
    if not found then raise exception 'Item not found'; end if;
    if nullif(r->>'sell_price','') is not null then
      update fs_items set sell_price = (r->>'sell_price')::numeric,
        min_price = case when nullif(r->>'min_price','') is null then null else (r->>'min_price')::numeric end
      where id = it.id;
    end if;
    if v_qty > 0 then
      if v_price < 0 then raise exception 'Price cannot be negative'; end if;
      insert into fs_batch_items(batch_id, item_id, carpenter_id, qty, unit_price, qty_left)
      values (v_batch, it.id, it.carpenter_id, v_qty, v_price, v_qty);
      update fs_items set stock = stock + v_qty where id = it.id;
      insert into fs_stock_moves(item_id, qty, kind, unit_cost, total_cost, carpenter_id, account_id, move_date, batch_id, note)
      values (it.id, v_qty, case when v_kind = 'opening' then 'adjust' else 'restock' end, v_price, v_qty * v_price,
              it.carpenter_id, case when v_kind = 'opening' then null else v_acc end, v_date, v_batch,
              coalesce(nullif(trim(p->>'note'),''), case when v_kind = 'opening' then 'Opening stock' else 'Delivery #' || v_batch end));
      v_total := v_total + v_qty * v_price;
      v_lines := v_lines || E'\n• ' || v_qty || ' × ' || it.name || coalesce(' (' || (select name from fs_carpenters where id = it.carpenter_id) || ')', '') || ' @ ' || fs_money(v_price);
    end if;
  end loop;
  if not exists (select 1 from fs_batch_items where batch_id = v_batch) then
    delete from fs_batches where id = v_batch;   -- only prices were changed
    return null;
  end if;

  for r in select value from jsonb_array_elements(coalesce(p->'transport','[]'::jsonb)) loop
    if coalesce((r->>'amount')::numeric, 0) > 0 then
      insert into fs_expenses(exp_date, category, amount, account_id, note, batch_id)
      values (v_date, coalesce(nullif(r->>'category',''),'Transport'), (r->>'amount')::numeric, (r->>'account_id')::bigint,
              coalesce(nullif(trim(r->>'note'),''), 'Delivery #' || v_batch), v_batch);
      v_tr := v_tr + (r->>'amount')::numeric;
    end if;
  end loop;
  perform fs_batch_recost(v_batch);

  if v_kind = 'purchase' and fs_setting('tg_low_stock','1') = '1' then
    perform fs_tg('📦 Delivery #' || v_batch || ' — ' || to_char(v_date,'DD Mon YYYY') || v_lines
      || E'\nItems: ' || fs_money(v_total) || case when v_tr > 0 then E'\nTransport: ' || fs_money(v_tr) else '' end
      || E'\n' || case when v_acc is null then 'Not paid yet (owed)' else 'Paid from: ' || (select name from fs_accounts where id = v_acc) end);
  end if;
  return v_batch;
end $$;

-- Old single-item restock now goes through deliveries
create or replace function fs_restock(p_item bigint, p_qty int, p_unit_cost numeric, p_account bigint, p_note text, p_date date default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform fs_receive(jsonb_build_object('batch_date', coalesce(p_date, fs_today()), 'note', p_note, 'paid_account_id', p_account,
    'items', jsonb_build_array(jsonb_build_object('item_id', p_item, 'qty', p_qty, 'unit_price', p_unit_cost))));
end $$;

create or replace function fs_adjust_stock(p_item bigint, p_new_stock int, p_note text) returns void
language plpgsql security definer set search_path = public as $$
declare it fs_items%rowtype; v_diff int; v_batch bigint;
begin
  if not fs_is_admin() then raise exception 'Only management can change stock'; end if;
  if p_new_stock is null or p_new_stock < 0 then raise exception 'Stock cannot be below 0'; end if;
  select * into it from fs_items where id = p_item for update;
  if not found then raise exception 'Item not found'; end if;
  v_diff := p_new_stock - it.stock;
  if v_diff = 0 then return; end if;
  if v_diff < 0 then
    perform fs_consume(p_item, -v_diff, null);
  else
    insert into fs_batches(batch_date, kind, note) values (fs_today(), 'adjust', coalesce(nullif(trim(p_note),''),'Stock count')) returning id into v_batch;
    insert into fs_batch_items(batch_id, item_id, carpenter_id, qty, unit_price, qty_left) values (v_batch, p_item, it.carpenter_id, v_diff, it.cost_price, v_diff);
  end if;
  update fs_items set stock = p_new_stock where id = p_item;
  insert into fs_stock_moves(item_id, qty, kind, move_date, note, carpenter_id)
  values (p_item, v_diff, 'adjust', fs_today(), coalesce(nullif(trim(p_note),''),'Stock count'), it.carpenter_id);
end $$;

-- Sales now take stock oldest-delivery-first and remember the true cost (incl. transport)
create or replace function fs_record_sale(p jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_role text := fs_role();
  v_id uuid := coalesce(nullif(p->>'id','')::uuid, gen_random_uuid());
  v_date date := coalesce(nullif(p->>'sale_date','')::date, fs_today());
  v_total numeric := 0; v_paid numeric := 0;
  r jsonb; it fs_items%rowtype; v_qty int; v_price numeric; v_amt numeric; v_si bigint; v_cost numeric;
  v_lines text := ''; v_pays text := ''; v_low text := ''; v_who text; v_acc text; v_carp text;
begin
  if v_role is null then raise exception 'Not allowed — please log in again'; end if;
  if exists (select 1 from fs_sales where id = v_id) then return v_id; end if;
  if v_date > fs_today() then raise exception 'The sale date cannot be in the future'; end if;
  if v_role = 'sales' and v_date < fs_today() - fs_back_days() then
    raise exception 'Sales can only fill in sales up to % days back. Ask management.', fs_back_days();
  end if;
  if jsonb_typeof(p->'items') is distinct from 'array' or jsonb_array_length(p->'items') = 0 then raise exception 'Add at least one item'; end if;

  insert into fs_sales(id, sale_date, customer_name, customer_phone, note, delivery_status, entered_late, created_by)
  values (v_id, v_date, nullif(trim(p->>'customer_name'),''), nullif(trim(p->>'customer_phone'),''),
          nullif(trim(p->>'note'),''), coalesce(nullif(p->>'delivery_status',''),'delivered'), v_date < fs_today(), auth.uid());

  for r in select value from jsonb_array_elements(p->'items') loop
    v_qty := (r->>'qty')::int; v_price := (r->>'unit_price')::numeric;
    if v_qty is null or v_qty <= 0 then raise exception 'Quantity must be at least 1'; end if;
    if v_price is null or v_price < 0 then raise exception 'A price is missing'; end if;
    select * into it from fs_items where id = (r->>'item_id')::bigint for update;
    if not found or not it.active then raise exception 'Item not found'; end if;
    if it.stock < v_qty then raise exception 'Not enough stock for %: only % left', it.name, it.stock; end if;
    if v_role = 'sales' and v_price < coalesce(it.min_price, it.sell_price) then
      raise exception 'Price for % is below the lowest allowed (%)', it.name, fs_money(coalesce(it.min_price, it.sell_price));
    end if;
    insert into fs_sale_items(sale_id, item_id, qty, unit_price, list_price, unit_cost)
    values (v_id, it.id, v_qty, v_price, it.sell_price, 0) returning id into v_si;
    v_cost := fs_consume(it.id, v_qty, v_si);
    update fs_sale_items set unit_cost = v_cost where id = v_si;
    update fs_items set stock = stock - v_qty where id = it.id;
    insert into fs_stock_moves(item_id, qty, kind, sale_id, move_date, carpenter_id) values (it.id, -v_qty, 'sale', v_id, v_date, it.carpenter_id);
    v_total := v_total + v_qty * v_price;
    select name into v_carp from fs_carpenters where id = it.carpenter_id;
    v_lines := v_lines || E'\n• ' || v_qty || ' × ' || it.name || coalesce(' (' || v_carp || ')', '') || ' @ ' || fs_money(v_price);
    if it.stock - v_qty <= it.reorder_level then
      v_low := v_low || E'\n🔻 Low stock: ' || it.name || coalesce(' (' || v_carp || ')', '') || ' — ' || (it.stock - v_qty) || ' left';
    end if;
  end loop;
  update fs_sales set total = v_total where id = v_id;

  for r in select value from jsonb_array_elements(coalesce(p->'payments','[]'::jsonb)) loop
    v_amt := coalesce((r->>'amount')::numeric, 0);
    if v_amt > 0 then
      insert into fs_payments(sale_id, paid_on, account_id, amount) values (v_id, v_date, (r->>'account_id')::bigint, v_amt);
      v_paid := v_paid + v_amt;
      select name into v_acc from fs_accounts where id = (r->>'account_id')::bigint;
      v_pays := v_pays || E'\n   ' || coalesce(v_acc,'?') || ': ' || fs_money(v_amt);
    end if;
  end loop;
  if v_paid > v_total then raise exception 'Payments (%) are more than the total (%)', fs_money(v_paid), fs_money(v_total); end if;

  if fs_setting('tg_each_sale','1') = '1' then
    select coalesce(full_name, username) into v_who from fs_staff where id = auth.uid();
    perform fs_tg('🛒 Sale — ' || to_char(v_date,'DD Mon YYYY')
      || case when v_date < fs_today() then ' (entered late)' else '' end
      || E'\nBy: ' || coalesce(v_who,'?') || v_lines
      || E'\nTotal: ' || fs_money(v_total) || E'\nPaid: ' || fs_money(v_paid) || v_pays
      || case when v_total > v_paid then E'\n⚠️ Balance owed: ' || fs_money(v_total - v_paid)
              || coalesce(' — ' || nullif(trim(p->>'customer_name'),''), '') else '' end);
  end if;
  if v_low <> '' and fs_setting('tg_low_stock','1') = '1' then perform fs_tg(substr(v_low, 2)); end if;
  return v_id;
end $$;

create or replace function fs_void_sale(p_sale uuid, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
declare s fs_sales%rowtype; r record;
begin
  if not fs_is_admin() then raise exception 'Only management can cancel a sale'; end if;
  if coalesce(trim(p_reason),'') = '' then raise exception 'Give a reason'; end if;
  select * into s from fs_sales where id = p_sale for update;
  if not found or s.status <> 'ok' then raise exception 'Sale not found or already cancelled'; end if;
  for r in select * from fs_sale_items where sale_id = p_sale loop
    update fs_items set stock = stock + r.qty where id = r.item_id;
    insert into fs_stock_moves(item_id, qty, kind, sale_id, move_date, note) values (r.item_id, r.qty, 'void', p_sale, fs_today(), p_reason);
  end loop;
  update fs_batch_items bi set qty_left = bi.qty_left + a.q
    from (select a.batch_item_id, sum(a.qty) q from fs_sale_allocs a join fs_sale_items si on si.id = a.sale_item_id
          where si.sale_id = p_sale group by a.batch_item_id) a where bi.id = a.batch_item_id;
  delete from fs_sale_allocs where sale_item_id in (select id from fs_sale_items where sale_id = p_sale);
  update fs_payments set status = 'void' where sale_id = p_sale;
  update fs_sales set status = 'void', void_reason = p_reason, voided_by = auth.uid(), voided_at = now() where id = p_sale;
  perform fs_tg('❌ Sale cancelled (' || to_char(s.sale_date,'DD Mon') || ', ' || fs_money(s.total) || '): ' || p_reason);
end $$;

-- Delete a delivery entered by mistake (only while nothing from it has been sold)
create or replace function fs_delete_batch(p_batch bigint) returns void
language plpgsql security definer set search_path = public as $$
declare r record;
begin
  if not fs_is_admin() then raise exception 'Only management'; end if;
  if exists (select 1 from fs_sale_allocs a join fs_batch_items bi on bi.id = a.batch_item_id where bi.batch_id = p_batch)
     or exists (select 1 from fs_batch_items where batch_id = p_batch and qty_left <> qty) then
    raise exception 'Some of this delivery was already sold or counted out — correct it with "Count stock" instead';
  end if;
  for r in select * from fs_batch_items where batch_id = p_batch loop
    update fs_items set stock = greatest(0, stock - r.qty) where id = r.item_id;
    insert into fs_stock_moves(item_id, qty, kind, move_date, note) values (r.item_id, -r.qty, 'adjust', fs_today(), 'Delivery #' || p_batch || ' deleted');
  end loop;
  delete from fs_stock_moves where batch_id = p_batch;
  delete from fs_expenses where batch_id = p_batch;
  delete from fs_batches where id = p_batch;
end $$;

-- Security for the new tables
alter table fs_batches enable row level security;
alter table fs_batch_items enable row level security;
alter table fs_sale_allocs enable row level security;
do $$ declare t text; begin
  foreach t in array array['fs_batches','fs_batch_items','fs_sale_allocs'] loop
    execute format('drop policy if exists %I on %I', t || '_admin', t);
    execute format('create policy %I on %I for all to authenticated using (fs_is_admin()) with check (fs_is_admin())', t || '_admin', t);
    execute format('revoke all on %I from anon', t);
  end loop;
end $$;

revoke execute on function fs_batch_recost(bigint), fs_expense_recost(), fs_consume(bigint, int, bigint) from public, anon, authenticated;
revoke execute on function fs_receive(jsonb), fs_delete_batch(bigint) from public, anon;
grant execute on function fs_receive(jsonb), fs_delete_batch(bigint) to authenticated;
