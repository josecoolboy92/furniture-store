-- =====================================================================
--  PART 3 — item pictures, sale time, automatic "Customer N" names, PINs
--  Runs after setup.sql and setup_part2.sql. Safe to run again.
-- =====================================================================

alter table fs_items add column if not exists image_url text;
alter table fs_sales add column if not exists sold_at timestamptz;
alter table fs_staff add column if not exists pin_hash text;
alter table fs_staff add column if not exists pin_fails integer not null default 0;
alter table fs_staff add column if not exists pin_locked_until timestamptz;
create sequence if not exists fs_customer_seq;

-- PIN hashes are never readable from the apps
revoke select on fs_staff from authenticated;
grant select (id, username, full_name, role, active, created_at) on fs_staff to authenticated;

-- Sales app catalog now includes the picture
drop view if exists fs_catalog;
drop function if exists fs_catalog_rows();
create function fs_catalog_rows()
returns table(id bigint, name text, category text, size text, material text, variant text, carpenter_id bigint,
              carpenter_name text, sell_price numeric, min_price numeric, stock integer, image_url text)
language sql stable security definer set search_path = public as $$
  select i.id, i.name, i.category, i.size, i.material, i.variant, i.carpenter_id, c.name,
         i.sell_price, coalesce(i.min_price, i.sell_price), i.stock, i.image_url
  from fs_items i left join fs_carpenters c on c.id = i.carpenter_id
  where i.active and i.sell_price > 0 and fs_is_staff() $$;
create view fs_catalog with (security_invoker = true) as select * from fs_catalog_rows();
revoke all on fs_catalog from anon;
grant select on fs_catalog to authenticated;
revoke execute on function fs_catalog_rows() from public, anon;
grant execute on function fs_catalog_rows() to authenticated;

-- Next automatic customer number (shown in the form; the real one is given when the sale is saved)
create or replace function fs_next_customer_no() returns bigint
language sql stable security definer set search_path = public as $$
  select case when is_called then last_value + 1 else last_value end from fs_customer_seq $$;

-- ---------- PINs ----------
create or replace function fs_has_pin() returns boolean
language sql stable security definer set search_path = public as $$
  select pin_hash is not null from fs_staff where id = auth.uid() $$;

create or replace function fs_check_pin(p_pin text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare s fs_staff%rowtype;
begin
  select * into s from fs_staff where id = auth.uid() and active for update;
  if not found then raise exception 'Not allowed'; end if;
  if s.pin_hash is null then raise exception 'NO_PIN'; end if;
  if s.pin_locked_until is not null and s.pin_locked_until > now() then
    raise exception 'Too many wrong PINs. Try again after %', to_char(s.pin_locked_until at time zone 'Africa/Addis_Ababa', 'HH24:MI');
  end if;
  if extensions.crypt(coalesce(p_pin,''), s.pin_hash) = s.pin_hash then
    update fs_staff set pin_fails = 0, pin_locked_until = null where id = s.id;
    return true;
  end if;
  update fs_staff set pin_fails = pin_fails + 1,
    pin_locked_until = case when pin_fails + 1 >= 5 then now() + interval '10 minutes' else null end where id = s.id;
  return false;
end $$;

create or replace function fs_set_my_pin(p_old text, p_new text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare s fs_staff%rowtype;
begin
  select * into s from fs_staff where id = auth.uid() and active for update;
  if not found then raise exception 'Not allowed'; end if;
  if coalesce(p_new,'') !~ '^[0-9]{4,6}$' then raise exception 'PIN must be 4 to 6 numbers'; end if;
  if s.pin_hash is not null and extensions.crypt(coalesce(p_old,''), s.pin_hash) <> s.pin_hash then raise exception 'Old PIN is wrong'; end if;
  update fs_staff set pin_hash = extensions.crypt(p_new, extensions.gen_salt('bf')), pin_fails = 0, pin_locked_until = null where id = s.id;
end $$;

create or replace function fs_admin_set_pin(p_user uuid, p_pin text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not fs_is_admin() then raise exception 'Only management'; end if;
  if coalesce(p_pin,'') = '' then
    update fs_staff set pin_hash = null, pin_fails = 0, pin_locked_until = null where id = p_user;   -- clear: they set a new one
    return;
  end if;
  if p_pin !~ '^[0-9]{4,6}$' then raise exception 'PIN must be 4 to 6 numbers'; end if;
  update fs_staff set pin_hash = extensions.crypt(p_pin, extensions.gen_salt('bf')), pin_fails = 0, pin_locked_until = null where id = p_user;
end $$;

create or replace function fs_staff_pin_status() returns table(id uuid, has_pin boolean)
language sql stable security definer set search_path = public as $$
  select s.id, s.pin_hash is not null from fs_staff s where fs_is_admin() $$;

-- ---------- Sales: time of sale + automatic customer names ----------
create or replace function fs_record_sale(p jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_role text := fs_role();
  v_id uuid := coalesce(nullif(p->>'id','')::uuid, gen_random_uuid());
  v_date date := coalesce(nullif(p->>'sale_date','')::date, fs_today());
  v_time time := coalesce(nullif(p->>'sale_time','')::time, (now() at time zone 'Africa/Addis_Ababa')::time);
  v_cust text := nullif(trim(p->>'customer_name'),'');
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
  if v_cust is null or v_cust ~* '^customer\s*[0-9]+$' or v_cust ~ '^ደንበኛ\s*[0-9]+$' then
    v_cust := 'Customer ' || nextval('fs_customer_seq');
  end if;

  insert into fs_sales(id, sale_date, sold_at, customer_name, customer_phone, note, delivery_status, entered_late, created_by)
  values (v_id, v_date, (v_date + v_time) at time zone 'Africa/Addis_Ababa', v_cust, nullif(trim(p->>'customer_phone'),''),
          nullif(trim(p->>'note'),''), coalesce(nullif(p->>'delivery_status',''),'delivered'), v_date < fs_today(), auth.uid());

  for r in select value from jsonb_array_elements(p->'items') loop
    v_qty := (r->>'qty')::int; v_price := (r->>'unit_price')::numeric;
    if v_qty is null or v_qty <= 0 then raise exception 'Quantity must be at least 1'; end if;
    if v_price is null or v_price <= 0 then raise exception 'Enter the price it was sold at'; end if;
    select * into it from fs_items where id = (r->>'item_id')::bigint for update;
    if not found or not it.active then raise exception 'Item not found'; end if;
    if it.stock < v_qty then raise exception 'Not enough stock for %: only % left', it.name, it.stock; end if;
    if v_role = 'sales' and v_price < coalesce(it.min_price, it.sell_price) then
      raise exception 'Price for % is below the lowest allowed', it.name;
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
    perform fs_tg('🛒 Sale — ' || to_char(v_date,'DD Mon YYYY') || ' ' || to_char(v_time,'HH24:MI')
      || case when v_date < fs_today() then ' (entered late)' else '' end
      || E'\nBy: ' || coalesce(v_who,'?') || E'\nCustomer: ' || v_cust || v_lines
      || E'\nTotal: ' || fs_money(v_total) || E'\nPaid: ' || fs_money(v_paid) || v_pays
      || case when v_total > v_paid then E'\n⚠️ Balance owed: ' || fs_money(v_total - v_paid) else '' end);
  end if;
  if v_low <> '' and fs_setting('tg_low_stock','1') = '1' then perform fs_tg(substr(v_low, 2)); end if;
  return v_id;
end $$;

revoke execute on function fs_next_customer_no(), fs_has_pin(), fs_check_pin(text), fs_set_my_pin(text, text),
  fs_admin_set_pin(uuid, text), fs_staff_pin_status() from public, anon;
grant execute on function fs_next_customer_no(), fs_has_pin(), fs_check_pin(text), fs_set_my_pin(text, text),
  fs_admin_set_pin(uuid, text), fs_staff_pin_status() to authenticated;

-- ---------- Picture storage (Supabase Storage) ----------
do $$ begin
  insert into storage.buckets (id, name, public) values ('fs-items', 'fs-items', true)
    on conflict (id) do update set public = true;
  execute 'drop policy if exists fs_items_img_read on storage.objects';
  execute 'drop policy if exists fs_items_img_ins on storage.objects';
  execute 'drop policy if exists fs_items_img_upd on storage.objects';
  execute 'drop policy if exists fs_items_img_del on storage.objects';
  execute $p$create policy fs_items_img_read on storage.objects for select to authenticated using (bucket_id = 'fs-items' and public.fs_is_admin())$p$;
  execute $p$create policy fs_items_img_ins on storage.objects for insert to authenticated with check (bucket_id = 'fs-items' and public.fs_is_admin())$p$;
  execute $p$create policy fs_items_img_upd on storage.objects for update to authenticated using (bucket_id = 'fs-items' and public.fs_is_admin())$p$;
  execute $p$create policy fs_items_img_del on storage.objects for delete to authenticated using (bucket_id = 'fs-items' and public.fs_is_admin())$p$;
exception when others then raise notice 'Storage not set up here: %', sqlerrm;
end $$;
