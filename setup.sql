-- =====================================================================
--  FURNITURE STORE — database setup (Supabase)
--  Paste this whole file into Supabase → SQL Editor → Run.
--  Safe to run again later (it updates functions and keeps your data).
-- =====================================================================

-- ---------- Extensions (pg_net = Telegram, pg_cron = nightly report) ----------
create extension if not exists pgcrypto with schema extensions;
do $$ begin
  begin execute 'create extension if not exists pg_net'; exception when others then raise notice 'pg_net not available: %', sqlerrm; end;
  begin execute 'create extension if not exists pg_cron with schema pg_catalog'; exception when others then raise notice 'pg_cron not available: %', sqlerrm; end;
end $$;

-- ---------- Tables ----------
create table if not exists fs_staff (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  full_name text,
  role text not null check (role in ('admin','sales')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists fs_carpenters (
  id bigint generated always as identity primary key,
  name text not null,
  phone text,
  note text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists fs_items (
  id bigint generated always as identity primary key,
  name text not null,
  category text not null default 'Other',
  size text,
  material text,
  variant text,
  carpenter_id bigint references fs_carpenters(id),
  cost_price numeric(12,2) not null default 0,
  sell_price numeric(12,2) not null default 0,
  min_price numeric(12,2),
  stock integer not null default 0,
  reorder_level integer not null default 1,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);

create table if not exists fs_accounts (
  id bigint generated always as identity primary key,
  name text not null,
  kind text not null default 'bank' check (kind in ('bank','mobile','cash')),
  opening_balance numeric(14,2) not null default 0,
  sort integer not null default 0,
  active boolean not null default true
);

create table if not exists fs_sales (
  id uuid primary key default gen_random_uuid(),
  sale_date date not null,
  customer_name text,
  customer_phone text,
  note text,
  total numeric(14,2) not null default 0,
  delivery_status text not null default 'delivered' check (delivery_status in ('delivered','pending')),
  entered_late boolean not null default false,
  status text not null default 'ok' check (status in ('ok','void')),
  void_reason text,
  voided_by uuid,
  voided_at timestamptz,
  created_by uuid references fs_staff(id),
  created_at timestamptz not null default now()
);
create index if not exists fs_sales_date_idx on fs_sales(sale_date);

create table if not exists fs_sale_items (
  id bigint generated always as identity primary key,
  sale_id uuid not null references fs_sales(id) on delete cascade,
  item_id bigint not null references fs_items(id),
  qty integer not null check (qty > 0),
  unit_price numeric(12,2) not null,
  list_price numeric(12,2),
  unit_cost numeric(12,2) not null default 0
);
create index if not exists fs_sale_items_sale_idx on fs_sale_items(sale_id);

create table if not exists fs_payments (
  id bigint generated always as identity primary key,
  sale_id uuid not null references fs_sales(id) on delete cascade,
  paid_on date not null,
  account_id bigint not null references fs_accounts(id),
  amount numeric(14,2) not null check (amount > 0),
  status text not null default 'ok' check (status in ('ok','void')),
  received_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists fs_payments_date_idx on fs_payments(paid_on);

create table if not exists fs_stock_moves (
  id bigint generated always as identity primary key,
  item_id bigint not null references fs_items(id),
  qty integer not null,
  kind text not null check (kind in ('restock','sale','void','adjust')),
  unit_cost numeric(12,2),
  total_cost numeric(14,2),
  carpenter_id bigint references fs_carpenters(id),
  account_id bigint references fs_accounts(id),   -- null on a restock = not paid yet (owed to carpenter)
  sale_id uuid references fs_sales(id) on delete set null,
  move_date date not null,
  note text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists fs_moves_date_idx on fs_stock_moves(move_date);

create table if not exists fs_expenses (
  id bigint generated always as identity primary key,
  exp_date date not null,
  category text not null,
  amount numeric(14,2) not null check (amount > 0),
  account_id bigint not null references fs_accounts(id),
  carpenter_id bigint references fs_carpenters(id),
  note text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists fs_expenses_date_idx on fs_expenses(exp_date);

create table if not exists fs_transfers (
  id bigint generated always as identity primary key,
  tr_date date not null,
  from_account bigint not null references fs_accounts(id),
  to_account bigint not null references fs_accounts(id),
  amount numeric(14,2) not null check (amount > 0),
  note text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  check (from_account <> to_account)
);

create table if not exists fs_settings (
  key text primary key,
  value text
);

create table if not exists fs_price_history (
  id bigint generated always as identity primary key,
  item_id bigint not null references fs_items(id) on delete cascade,
  old_price numeric(12,2), new_price numeric(12,2),
  old_min numeric(12,2), new_min numeric(12,2),
  changed_by uuid default auth.uid(),
  changed_at timestamptz not null default now()
);

-- ---------- Starting data ----------
insert into fs_accounts(name, kind, sort)
select * from (values
  ('Bekele CBE – Account 1','bank',1),
  ('Bekele CBE – Account 2','bank',2),
  ('Bekele CBE – Account 3','bank',3),
  ('Other bank','bank',4),
  ('Telebirr','mobile',5),
  ('Cash','cash',6)) v(name,kind,sort)
where not exists (select 1 from fs_accounts);

insert into fs_settings(key,value) values
  ('store_name','Furniture Store'),
  ('sales_back_days','2'),
  ('telegram_bot_token',''),
  ('telegram_chat_id',''),
  ('tg_each_sale','1'),
  ('tg_low_stock','1'),
  ('tg_nightly','1'),
  ('tg_weekly','1'),
  ('tg_monthly','1')
on conflict (key) do nothing;

-- Your item list (prices 0 = hidden from the Sales app until management sets a price)
insert into fs_items(name, category, size, material, variant)
select * from (values
  ('Cupboard 1.20m Chipwood','Cupboard','1.20m','Chipwood',null),
  ('Cupboard 1.20m MDF','Cupboard','1.20m','MDF',null),
  ('Cupboard 0.8m MDF','Cupboard','0.8m','MDF',null),
  ('Cupboard 0.8m Chipwood','Cupboard','0.8m','Chipwood',null),
  ('Buffet 1.20m Small','Buffet','1.20m',null,'Small'),
  ('Buffet 1.20m Big','Buffet','1.20m',null,'Big'),
  ('Buffet 1.60m','Buffet','1.60m',null,null),
  ('Corner Buffet','Buffet',null,null,'Corner'),
  ('Bed 1.50m MDF','Bed','1.50m','MDF',null),
  ('Bed 1.20m MDF','Bed','1.20m','MDF',null),
  ('Bed 1.20m Banded edge','Bed','1.20m','Banded edge',null),
  ('Bed 1.50m Banded edge','Bed','1.50m','Banded edge',null),
  ('Kitchen cabinet 1.20m','Kitchen cabinet','1.20m',null,null),
  ('TV stand 1.20m MDF','TV stand','1.20m','MDF',null),
  ('TV stand 1.20m Painted','TV stand','1.20m','Painted',null),
  ('Table 1m MDF','Table','1m','MDF',null),
  ('Table 1.20m MDF','Table','1.20m','MDF',null),
  ('Shoe rack 1m Small','Shoe rack','1m',null,'Small'),
  ('Shoe rack 1m Big','Shoe rack','1m',null,'Big'),
  ('Mattress 1.50m 24cm','Mattress','1.50m',null,'24cm'),
  ('Mattress 1.50m 18cm','Mattress','1.50m',null,'18cm'),
  ('Mattress 1.20m 24cm','Mattress','1.20m',null,'24cm'),
  ('Mattress 1.20m 18cm','Mattress','1.20m',null,'18cm')) v(name,category,size,material,variant)
where not exists (select 1 from fs_items);

-- ---------- Helper functions ----------
create or replace function fs_today() returns date
language sql stable set search_path = '' as $$ select (now() at time zone 'Africa/Addis_Ababa')::date $$;

create or replace function fs_role() returns text
language sql stable security definer set search_path = public as $$
  select role from fs_staff where id = auth.uid() and active $$;

create or replace function fs_is_admin() returns boolean
language sql stable security definer set search_path = public as $$ select coalesce(fs_role() = 'admin', false) $$;

create or replace function fs_is_staff() returns boolean
language sql stable security definer set search_path = public as $$ select fs_role() is not null $$;

create or replace function fs_setting(p_key text, p_default text default null) returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select nullif(value,'') from fs_settings where key = p_key), p_default) $$;

create or replace function fs_back_days() returns integer
language sql stable security definer set search_path = public as $$
  select greatest(0, least(7, coalesce(fs_setting('sales_back_days','2')::int, 2))) $$;

create or replace function fs_money(n numeric) returns text
language sql immutable set search_path = '' as $$ select to_char(round(coalesce(n,0)), 'FM999,999,999,990') $$;

-- Telegram sender (does nothing until a bot token and chat id are saved in Settings)
create or replace function fs_tg(msg text) returns void
language plpgsql security definer set search_path = public as $$
declare tok text := fs_setting('telegram_bot_token'); chats text := fs_setting('telegram_chat_id'); c text;
begin
  if tok is null or chats is null then return; end if;
  foreach c in array string_to_array(replace(chats,' ',''), ',') loop
    if c <> '' then
      perform net.http_post(
        url := 'https://api.telegram.org/bot' || tok || '/sendMessage',
        body := jsonb_build_object('chat_id', c, 'text', left(msg, 4000)),
        headers := '{"Content-Type":"application/json"}'::jsonb);
    end if;
  end loop;
exception when others then raise notice 'Telegram send failed: %', sqlerrm;
end $$;

-- Price change log
create or replace function fs_price_log() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.sell_price is distinct from old.sell_price or new.min_price is distinct from old.min_price then
    insert into fs_price_history(item_id, old_price, new_price, old_min, new_min)
    values (new.id, old.sell_price, new.sell_price, old.min_price, new.min_price);
  end if;
  return new;
end $$;
drop trigger if exists fs_items_price_log on fs_items;
create trigger fs_items_price_log after update on fs_items for each row execute function fs_price_log();

-- ---------- Actions the apps call ----------

-- First person to run this becomes the owner (only works while there is no owner yet)
create or replace function fs_claim_owner(p_username text, p_full_name text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Log in first'; end if;
  if exists (select 1 from fs_staff where role = 'admin') then raise exception 'The owner account is already set up'; end if;
  insert into fs_staff(id, username, full_name, role) values (auth.uid(), lower(p_username), p_full_name, 'admin');
end $$;

create or replace function fs_admin_set_password(p_user uuid, p_password text) returns void
language plpgsql security definer set search_path = public, extensions, auth as $$
begin
  if not fs_is_admin() then raise exception 'Only management can do this'; end if;
  if length(coalesce(p_password,'')) < 6 then raise exception 'Password must be at least 6 characters'; end if;
  if not exists (select 1 from fs_staff where id = p_user) then raise exception 'Not a store user'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now() where id = p_user;
end $$;

create or replace function fs_record_sale(p jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_role text := fs_role();
  v_id uuid := coalesce(nullif(p->>'id','')::uuid, gen_random_uuid());
  v_date date := coalesce(nullif(p->>'sale_date','')::date, fs_today());
  v_total numeric := 0; v_paid numeric := 0;
  r jsonb; it fs_items%rowtype; v_qty int; v_price numeric; v_amt numeric;
  v_lines text := ''; v_pays text := ''; v_low text := ''; v_who text; v_acc text; v_carp text;
begin
  if v_role is null then raise exception 'Not allowed — please log in again'; end if;
  if exists (select 1 from fs_sales where id = v_id) then return v_id; end if;   -- already uploaded (offline retry)
  if v_date > fs_today() then raise exception 'The sale date cannot be in the future'; end if;
  if v_role = 'sales' and v_date < fs_today() - fs_back_days() then
    raise exception 'Sales can only fill in sales up to % days back. Ask management.', fs_back_days();
  end if;
  if jsonb_typeof(p->'items') is distinct from 'array' or jsonb_array_length(p->'items') = 0 then
    raise exception 'Add at least one item';
  end if;

  insert into fs_sales(id, sale_date, customer_name, customer_phone, note, delivery_status, entered_late, created_by)
  values (v_id, v_date, nullif(trim(p->>'customer_name'),''), nullif(trim(p->>'customer_phone'),''),
          nullif(trim(p->>'note'),''), coalesce(nullif(p->>'delivery_status',''),'delivered'),
          v_date < fs_today(), auth.uid());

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
    values (v_id, it.id, v_qty, v_price, it.sell_price, it.cost_price);
    update fs_items set stock = stock - v_qty where id = it.id;
    insert into fs_stock_moves(item_id, qty, kind, sale_id, move_date, carpenter_id)
    values (it.id, -v_qty, 'sale', v_id, v_date, it.carpenter_id);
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
  if v_paid > v_total then
    raise exception 'Payments (%) are more than the total (%)', fs_money(v_paid), fs_money(v_total);
  end if;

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

-- Customer pays the rest of a balance later
create or replace function fs_add_payment(p_sale uuid, p_account bigint, p_amount numeric, p_date date default null) returns void
language plpgsql security definer set search_path = public as $$
declare s fs_sales%rowtype; v_paid numeric; v_date date := coalesce(p_date, fs_today()); v_acc text;
begin
  select * into s from fs_sales where id = p_sale for update;
  if not found or s.status <> 'ok' then raise exception 'Sale not found'; end if;
  if not (fs_is_admin() or (fs_role() = 'sales' and s.created_by = auth.uid())) then raise exception 'Not allowed'; end if;
  if coalesce(p_amount,0) <= 0 then raise exception 'Enter an amount'; end if;
  select coalesce(sum(amount),0) into v_paid from fs_payments where sale_id = p_sale and status = 'ok';
  if v_paid + p_amount > s.total then raise exception 'That is more than the balance (%)', fs_money(s.total - v_paid); end if;
  insert into fs_payments(sale_id, paid_on, account_id, amount) values (p_sale, v_date, p_account, p_amount);
  select name into v_acc from fs_accounts where id = p_account;
  if fs_setting('tg_each_sale','1') = '1' then
    perform fs_tg('💵 Balance payment ' || fs_money(p_amount) || ' → ' || coalesce(v_acc,'?')
      || coalesce(E'\nCustomer: ' || s.customer_name, '') || E'\nStill owed: ' || fs_money(s.total - v_paid - p_amount));
  end if;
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
  update fs_payments set status = 'void' where sale_id = p_sale;
  update fs_sales set status = 'void', void_reason = p_reason, voided_by = auth.uid(), voided_at = now() where id = p_sale;
  perform fs_tg('❌ Sale cancelled (' || to_char(s.sale_date,'DD Mon') || ', ' || fs_money(s.total) || '): ' || p_reason);
end $$;

create or replace function fs_restock(p_item bigint, p_qty int, p_unit_cost numeric, p_account bigint, p_note text, p_date date default null) returns void
language plpgsql security definer set search_path = public as $$
declare it fs_items%rowtype;
begin
  if not fs_is_admin() then raise exception 'Only management can restock'; end if;
  if coalesce(p_qty,0) <= 0 then raise exception 'Quantity must be at least 1'; end if;
  select * into it from fs_items where id = p_item for update;
  if not found then raise exception 'Item not found'; end if;
  update fs_items set stock = stock + p_qty, cost_price = coalesce(p_unit_cost, cost_price) where id = p_item;
  insert into fs_stock_moves(item_id, qty, kind, unit_cost, total_cost, carpenter_id, account_id, move_date, note)
  values (p_item, p_qty, 'restock', coalesce(p_unit_cost, it.cost_price), p_qty * coalesce(p_unit_cost, it.cost_price),
          it.carpenter_id, p_account, coalesce(p_date, fs_today()), nullif(trim(p_note),''));
end $$;

create or replace function fs_adjust_stock(p_item bigint, p_new_stock int, p_note text) returns void
language plpgsql security definer set search_path = public as $$
declare it fs_items%rowtype;
begin
  if not fs_is_admin() then raise exception 'Only management can change stock'; end if;
  if p_new_stock is null or p_new_stock < 0 then raise exception 'Stock cannot be below 0'; end if;
  select * into it from fs_items where id = p_item for update;
  if not found then raise exception 'Item not found'; end if;
  if p_new_stock = it.stock then return; end if;
  update fs_items set stock = p_new_stock where id = p_item;
  insert into fs_stock_moves(item_id, qty, kind, move_date, note, carpenter_id)
  values (p_item, p_new_stock - it.stock, 'adjust', fs_today(), coalesce(nullif(trim(p_note),''),'Stock count'), it.carpenter_id);
end $$;

-- ---------- Reports (used by Telegram and the "send report" button) ----------
create or replace function fs_period_report(d1 date, d2 date, title text) returns text
language plpgsql stable security definer set search_path = public as $$
declare
  v_cnt int; v_total numeric; v_cost numeric; v_recv numeric; v_exp numeric; v_rest numeric; v_owed numeric;
  acc text; top text; low text; missed text; v_late int;
begin
  select count(*), coalesce(sum(total),0), count(*) filter (where entered_late)
    into v_cnt, v_total, v_late from fs_sales where sale_date between d1 and d2 and status = 'ok';
  select coalesce(sum(si.qty * si.unit_cost),0) into v_cost
    from fs_sale_items si join fs_sales s on s.id = si.sale_id where s.sale_date between d1 and d2 and s.status = 'ok';
  select coalesce(sum(amount),0) into v_recv from fs_payments where paid_on between d1 and d2 and status = 'ok';
  select coalesce(string_agg('   ' || a.name || ': ' || fs_money(x.s), E'\n' order by a.sort, a.id), '   —') into acc
    from (select account_id, sum(amount) s from fs_payments where paid_on between d1 and d2 and status = 'ok' group by account_id) x
    join fs_accounts a on a.id = x.account_id;
  select coalesce(sum(amount),0) into v_exp from fs_expenses where exp_date between d1 and d2;
  select coalesce(sum(total_cost),0) into v_rest from fs_stock_moves where kind = 'restock' and account_id is not null and move_date between d1 and d2;
  select coalesce(string_agg('• ' || q || ' × ' || nm, E'\n' order by q desc), '—') into top from (
    select i.name || coalesce(' (' || c.name || ')', '') nm, sum(si.qty) q
    from fs_sale_items si join fs_sales s on s.id = si.sale_id join fs_items i on i.id = si.item_id
    left join fs_carpenters c on c.id = i.carpenter_id
    where s.sale_date between d1 and d2 and s.status = 'ok' group by 1 order by 2 desc limit 10) t;
  select coalesce(string_agg('• ' || nm || ' — ' || stock || ' left', E'\n' order by stock), '') into low from (
    select i.name || coalesce(' (' || c.name || ')', '') nm, i.stock
    from fs_items i left join fs_carpenters c on c.id = i.carpenter_id
    where i.active and i.sell_price > 0 and i.stock <= i.reorder_level order by i.stock limit 20) t;
  select string_agg(to_char(g::date,'DD Mon'), ', ') into missed
    from generate_series(d1::timestamp, least(d2, fs_today())::timestamp, interval '1 day') g
    where not exists (select 1 from fs_sales s where s.sale_date = g::date and s.status = 'ok');
  select coalesce(sum(b),0) into v_owed from (
    select s.total - coalesce((select sum(amount) from fs_payments p where p.sale_id = s.id and p.status = 'ok'),0) b
    from fs_sales s where s.status = 'ok') t where b > 0;

  return '📊 ' || fs_setting('store_name','Furniture Store') || ' — ' || title || E'\n'
    || case when d1 = d2 then to_char(d1,'DD Mon YYYY') else to_char(d1,'DD Mon') || ' – ' || to_char(d2,'DD Mon YYYY') end
    || E'\n\nSales: ' || v_cnt || '  |  Total: ' || fs_money(v_total) || ' birr'
    || case when v_late > 0 then E'\n(' || v_late || ' entered late)' else '' end
    || E'\nGross profit: ' || fs_money(v_total - v_cost)
    || E'\n\nMoney received: ' || fs_money(v_recv) || E'\n' || acc
    || E'\nExpenses: ' || fs_money(v_exp) || E'\nPaid to carpenters for stock: ' || fs_money(v_rest)
    || E'\nNet cash: ' || fs_money(v_recv - v_exp - v_rest)
    || E'\n\nSold:\n' || top
    || case when missed is not null then E'\n\n⚠️ No sales recorded on: ' || missed else '' end
    || case when low <> '' then E'\n\n🔻 Needs restocking:\n' || low else '' end
    || case when v_owed > 0 then E'\n\n💳 Customers still owe: ' || fs_money(v_owed) else '' end;
end $$;

create or replace function fs_send_report(p_from date, p_to date) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not fs_is_admin() then raise exception 'Only management'; end if;
  if fs_setting('telegram_bot_token') is null then raise exception 'Add the Telegram bot in Settings first'; end if;
  perform fs_tg(fs_period_report(p_from, p_to, case when p_from = p_to then 'Daily report' else 'Report' end));
end $$;

create or replace function fs_tg_test() returns void
language plpgsql security definer set search_path = public as $$
begin
  if not fs_is_admin() then raise exception 'Only management'; end if;
  if fs_setting('telegram_bot_token') is null or fs_setting('telegram_chat_id') is null then
    raise exception 'Save the bot token and chat id first'; end if;
  perform fs_tg('✅ ' || fs_setting('store_name','Furniture Store') || ': Telegram is connected.');
end $$;

create or replace function fs_tg_last() returns jsonb
language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  if not fs_is_admin() then raise exception 'Only management'; end if;
  execute 'select to_jsonb(x) from (select status_code, content, error_msg, created from net._http_response order by created desc limit 1) x' into r;
  return r;
exception when others then return jsonb_build_object('error', sqlerrm);
end $$;

-- Scheduled sends (Addis time 22:30 nightly, Sunday 22:40 weekly, 1st of month 08:00 for last month)
create or replace function fs_cron_daily() returns void language plpgsql security definer set search_path = public as $$
begin if fs_setting('tg_nightly','1') = '1' then perform fs_tg(fs_period_report(fs_today(), fs_today(), 'Daily report')); end if; end $$;
create or replace function fs_cron_weekly() returns void language plpgsql security definer set search_path = public as $$
begin if fs_setting('tg_weekly','1') = '1' then perform fs_tg(fs_period_report(fs_today() - 6, fs_today(), 'Weekly report')); end if; end $$;
create or replace function fs_cron_monthly() returns void language plpgsql security definer set search_path = public as $$
declare d1 date := (date_trunc('month', fs_today()) - interval '1 month')::date;
begin if fs_setting('tg_monthly','1') = '1' then perform fs_tg(fs_period_report(d1, (date_trunc('month', fs_today()) - interval '1 day')::date, 'Monthly report')); end if; end $$;

do $$ begin
  perform cron.schedule('fs-daily-report',   '30 19 * * *', 'select public.fs_cron_daily()');
  perform cron.schedule('fs-weekly-report',  '40 19 * * 0', 'select public.fs_cron_weekly()');
  perform cron.schedule('fs-monthly-report', '0 5 1 * *',   'select public.fs_cron_monthly()');
exception when others then raise notice 'Scheduled reports not set up: %', sqlerrm;
end $$;

-- ---------- Views ----------
-- What the Sales app sees (no cost prices; only items with a price)
create or replace function fs_catalog_rows()
returns table(id bigint, name text, category text, size text, material text, variant text, carpenter_id bigint,
              carpenter_name text, sell_price numeric, min_price numeric, stock integer)
language sql stable security definer set search_path = public as $$
  select i.id, i.name, i.category, i.size, i.material, i.variant, i.carpenter_id, c.name,
         i.sell_price, coalesce(i.min_price, i.sell_price), i.stock
  from fs_items i left join fs_carpenters c on c.id = i.carpenter_id
  where i.active and i.sell_price > 0 and fs_is_staff() $$;
drop view if exists fs_catalog;
create view fs_catalog with (security_invoker = true) as select * from fs_catalog_rows();

create or replace view fs_sale_lines with (security_invoker = true) as
  select s.id as sale_id, s.sale_date, s.status, s.created_by, s.entered_late, s.customer_name,
         si.item_id, i.name as item_name, i.category, i.size, i.material, i.variant, i.carpenter_id,
         si.qty, si.unit_price, si.list_price, si.unit_cost, si.qty * si.unit_price as line_total
  from fs_sale_items si join fs_sales s on s.id = si.sale_id join fs_items i on i.id = si.item_id;

create or replace view fs_sale_balances with (security_invoker = true) as
  select s.id, s.sale_date, s.customer_name, s.customer_phone, s.total, s.delivery_status, s.created_by,
         coalesce(sum(p.amount) filter (where p.status = 'ok'), 0) as paid,
         s.total - coalesce(sum(p.amount) filter (where p.status = 'ok'), 0) as balance
  from fs_sales s left join fs_payments p on p.sale_id = s.id
  where s.status = 'ok' group by s.id;

create or replace view fs_account_balances with (security_invoker = true) as
  select a.id, a.name, a.kind, a.sort, a.active, a.opening_balance,
    coalesce((select sum(amount) from fs_payments p where p.account_id = a.id and p.status = 'ok'),0) as received,
    coalesce((select sum(amount) from fs_expenses e where e.account_id = a.id),0) as expenses,
    coalesce((select sum(total_cost) from fs_stock_moves m where m.account_id = a.id and m.kind = 'restock'),0) as restock_paid,
    coalesce((select sum(amount) from fs_transfers t where t.to_account = a.id),0) as transfers_in,
    coalesce((select sum(amount) from fs_transfers t where t.from_account = a.id),0) as transfers_out
  from fs_accounts a;

-- ---------- Security (who can see and change what) ----------
alter table fs_staff enable row level security;
alter table fs_carpenters enable row level security;
alter table fs_items enable row level security;
alter table fs_accounts enable row level security;
alter table fs_sales enable row level security;
alter table fs_sale_items enable row level security;
alter table fs_payments enable row level security;
alter table fs_stock_moves enable row level security;
alter table fs_expenses enable row level security;
alter table fs_transfers enable row level security;
alter table fs_settings enable row level security;
alter table fs_price_history enable row level security;

do $$ declare t text; begin
  foreach t in array array['fs_staff','fs_carpenters','fs_items','fs_accounts','fs_sales','fs_sale_items','fs_payments',
                           'fs_stock_moves','fs_expenses','fs_transfers','fs_settings','fs_price_history'] loop
    execute format('drop policy if exists %I on %I', t || '_admin', t);
    execute format('create policy %I on %I for all to authenticated using (fs_is_admin()) with check (fs_is_admin())', t || '_admin', t);
    execute format('revoke all on %I from anon', t);
  end loop;
end $$;

drop policy if exists fs_staff_self on fs_staff;
create policy fs_staff_self on fs_staff for select to authenticated using (id = auth.uid());

drop policy if exists fs_accounts_read on fs_accounts;
create policy fs_accounts_read on fs_accounts for select to authenticated using (fs_is_staff());

-- Sales staff see only their own sales, and only for the days they are allowed to fill in
drop policy if exists fs_sales_own on fs_sales;
create policy fs_sales_own on fs_sales for select to authenticated
  using (created_by = auth.uid() and fs_is_staff() and sale_date >= fs_today() - fs_back_days());
drop policy if exists fs_sale_items_own on fs_sale_items;
create policy fs_sale_items_own on fs_sale_items for select to authenticated
  using (exists (select 1 from fs_sales s where s.id = sale_id));
drop policy if exists fs_payments_own on fs_payments;
create policy fs_payments_own on fs_payments for select to authenticated
  using (exists (select 1 from fs_sales s where s.id = sale_id));

revoke all on fs_catalog, fs_sale_lines, fs_sale_balances, fs_account_balances from anon;
grant select on fs_catalog, fs_sale_lines, fs_sale_balances, fs_account_balances to authenticated;

-- Internal functions: nobody calls these directly from an app
revoke execute on function fs_tg(text) from public, anon, authenticated;
revoke execute on function fs_period_report(date, date, text) from public, anon, authenticated;
revoke execute on function fs_cron_daily() from public, anon, authenticated;
revoke execute on function fs_cron_weekly() from public, anon, authenticated;
revoke execute on function fs_cron_monthly() from public, anon, authenticated;
revoke execute on function fs_price_log() from public, anon, authenticated;
revoke execute on function fs_setting(text, text) from public, anon, authenticated;   -- keeps the Telegram token private
revoke execute on function fs_back_days(), fs_is_admin(), fs_is_staff(), fs_role(), fs_catalog_rows() from public, anon;
grant execute on function fs_back_days(), fs_is_admin(), fs_is_staff(), fs_role(), fs_catalog_rows() to authenticated;
-- App actions: logged-in users only (each one checks the role itself)
revoke execute on function fs_claim_owner(text, text) from public, anon;
revoke execute on function fs_admin_set_password(uuid, text) from public, anon;
revoke execute on function fs_record_sale(jsonb) from public, anon;
revoke execute on function fs_add_payment(uuid, bigint, numeric, date) from public, anon;
revoke execute on function fs_void_sale(uuid, text) from public, anon;
revoke execute on function fs_restock(bigint, int, numeric, bigint, text, date) from public, anon;
revoke execute on function fs_adjust_stock(bigint, int, text) from public, anon;
revoke execute on function fs_send_report(date, date) from public, anon;
revoke execute on function fs_tg_test() from public, anon;
revoke execute on function fs_tg_last() from public, anon;
grant execute on function fs_claim_owner(text, text), fs_admin_set_password(uuid, text), fs_record_sale(jsonb),
  fs_add_payment(uuid, bigint, numeric, date), fs_void_sale(uuid, text), fs_restock(bigint, int, numeric, bigint, text, date),
  fs_adjust_stock(bigint, int, text), fs_send_report(date, date), fs_tg_test(), fs_tg_last() to authenticated;

-- Done. Next: Authentication → Sign In / Providers → Email → turn OFF "Confirm email".
