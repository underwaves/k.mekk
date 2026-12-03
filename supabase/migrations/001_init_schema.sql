-- SAIKO commission: Initial Database Schema & Row Level Security (Step 1)
-- Run this migration in Supabase SQL Editor or via Supabase CLI.

create extension if not exists pgcrypto;

-- ============================================================================
-- 1. Shop Admins (maps Supabase Auth users who own/manage the shop)
-- ============================================================================
create table if not exists public.shop_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.shop_admins enable row level security;

-- Helper function to check whether the current authenticated user is a shop admin
create or replace function public.is_shop_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.shop_admins
    where user_id = auth.uid()
  );
$$;

drop policy if exists "shop_admins_self_read" on public.shop_admins;
create policy "shop_admins_self_read"
  on public.shop_admins
  for select
  using (user_id = auth.uid());

-- ============================================================================
-- 2. Shared Trigger Function for updated_at
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ============================================================================
-- 3. Shop Settings (singleton row: id = 1)
-- ============================================================================
create table if not exists public.shop_settings (
  id smallint primary key default 1 check (id = 1),
  name text not null default 'SAIKO commission',
  description text not null default 'ร้านรับวาดรูปคอมมิชชั่น เลือกแบบงาน ส่งเรฟ แล้วติดตามคิวได้ในเว็บเดียว',
  fb_name text not null default 'Mekk Natthanicha',
  fb_url text not null default '',
  ig text not null default 'ssaikocms.official',
  logo_url text not null default '',
  hero_url text not null default '',
  is_open boolean not null default true,
  theme text not null default 'berry' check (theme in ('berry', 'lilac', 'mint', 'sky', 'night', 'custom')),
  custom_color text not null default '#ef7f9f' check (custom_color ~ '^#[0-9a-fA-F]{6}$'),
  qr_url text not null default '',
  pay_note text not null default 'ชื่อบัญชีและช่องทางโอน (ร้านกรอกในหลังบ้าน)',
  terms text not null default E'ชำระเงินก่อนเริ่มงาน\nแก้ไขภาพร่างได้ 2 ครั้ง\nใช้งานส่วนตัวเท่านั้น หากใช้เชิงพาณิชย์กรุณาแจ้งก่อน',
  updated_at timestamptz not null default now()
);

alter table public.shop_settings enable row level security;

drop trigger if exists trg_shop_settings_updated_at on public.shop_settings;
create trigger trg_shop_settings_updated_at
  before update on public.shop_settings
  for each row execute function public.set_updated_at();

drop policy if exists "shop_settings_public_read" on public.shop_settings;
create policy "shop_settings_public_read"
  on public.shop_settings
  for select
  using (true);

drop policy if exists "shop_settings_admin_write" on public.shop_settings;
create policy "shop_settings_admin_write"
  on public.shop_settings
  for all
  using (public.is_shop_admin())
  with check (public.is_shop_admin());

insert into public.shop_settings (id)
values (1)
on conflict (id) do nothing;

-- ============================================================================
-- 4. Commission Types (Menu / Pricing)
-- ============================================================================
create table if not exists public.commission_types (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 60),
  price integer not null check (price >= 0),
  note text not null default '' check (char_length(note) <= 200),
  image_url text not null default '',
  storage_path text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_commission_types_sort
  on public.commission_types (sort_order, created_at);

alter table public.commission_types enable row level security;

drop trigger if exists trg_commission_types_updated_at on public.commission_types;
create trigger trg_commission_types_updated_at
  before update on public.commission_types
  for each row execute function public.set_updated_at();

drop policy if exists "commission_types_public_read" on public.commission_types;
create policy "commission_types_public_read"
  on public.commission_types
  for select
  using (is_active = true or public.is_shop_admin());

drop policy if exists "commission_types_admin_write" on public.commission_types;
create policy "commission_types_admin_write"
  on public.commission_types
  for all
  using (public.is_shop_admin())
  with check (public.is_shop_admin());

-- ============================================================================
-- 5. Portfolio Works
-- ============================================================================
create table if not exists public.works (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 50),
  category text not null check (char_length(trim(category)) between 1 and 30),
  image_url text not null,
  storage_path text,
  is_demo boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_works_created_at
  on public.works (created_at desc);

alter table public.works enable row level security;

drop policy if exists "works_public_read" on public.works;
create policy "works_public_read"
  on public.works
  for select
  using (true);

drop policy if exists "works_admin_write" on public.works;
create policy "works_admin_write"
  on public.works
  for all
  using (public.is_shop_admin())
  with check (public.is_shop_admin());

-- ============================================================================
-- 6. Orders (Admin-only direct access; customers interact via server functions)
--    status: -1 ยกเลิก, 0 รอตรวจสลิป, 1 รอคิว, 2 ร่างภาพ, 3 ลงสี, 4 ส่งงานแล้ว
-- ============================================================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  customer_name text not null check (char_length(trim(customer_name)) between 1 and 30),
  contact text not null check (char_length(trim(contact)) between 1 and 80),
  commission_type_id uuid references public.commission_types(id) on delete set null,
  type_name text not null,
  price integer not null check (price >= 0),
  detail text not null check (char_length(trim(detail)) between 1 and 1500),
  refs jsonb not null default '[]'::jsonb
    check (jsonb_typeof(refs) = 'array' and jsonb_array_length(refs) <= 4),
  slip jsonb
    check (slip is null or jsonb_typeof(slip) = 'object'),
  paid boolean not null default false,
  status smallint not null default 0 check (status in (-1, 0, 1, 2, 3, 4)),
  delivered jsonb not null default '[]'::jsonb
    check (jsonb_typeof(delivered) = 'array' and jsonb_array_length(delivered) <= 6),
  shop_note text not null default '' check (char_length(shop_note) <= 1000),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Business rule: must confirm payment before moving status above 0
  constraint orders_paid_before_progress check (status <= 0 or paid = true)
);

create index if not exists idx_orders_status_created
  on public.orders (status, created_at desc);

alter table public.orders enable row level security;

-- Enforce: checking "paid" while status is 0 automatically advances status to 1
create or replace function public.enforce_order_rules()
returns trigger
language plpgsql
as $$
begin
  if new.status = 0 and new.paid = true then
    new.status := 1;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_orders_rules on public.orders;
create trigger trg_orders_rules
  before insert or update on public.orders
  for each row execute function public.enforce_order_rules();

drop policy if exists "orders_admin_only" on public.orders;
create policy "orders_admin_only"
  on public.orders
  for all
  using (public.is_shop_admin())
  with check (public.is_shop_admin());

-- ============================================================================
-- 7. Reviews (1 review per completed order; requires shop approval to display)
-- ============================================================================
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid unique references public.orders(id) on delete set null,
  order_code text,
  display_name text not null check (char_length(trim(display_name)) between 1 and 30),
  stars smallint not null check (stars between 1 and 5),
  content text not null check (char_length(trim(content)) between 1 and 400),
  approved boolean not null default false,
  reply text not null default '' check (char_length(reply) <= 500),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_reviews_approved_created
  on public.reviews (approved, created_at desc);

alter table public.reviews enable row level security;

drop trigger if exists trg_reviews_updated_at on public.reviews;
create trigger trg_reviews_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

drop policy if exists "reviews_public_approved_read" on public.reviews;
create policy "reviews_public_approved_read"
  on public.reviews
  for select
  using (approved = true or public.is_shop_admin());

drop policy if exists "reviews_admin_write" on public.reviews;
create policy "reviews_admin_write"
  on public.reviews
  for all
  using (public.is_shop_admin())
  with check (public.is_shop_admin());

-- ============================================================================
-- 8. Rate-Limit Tracking Table (used by Edge Functions for queue code lookup)
-- ============================================================================
create table if not exists public.lookup_rate_limits (
  key text primary key,
  attempts integer not null default 0,
  window_start timestamptz not null default now(),
  blocked_until timestamptz
);

alter table public.lookup_rate_limits enable row level security;
-- No public policies: accessible only by service_role / SECURITY DEFINER functions.

-- ============================================================================
-- 9. Public Queue RPC (masks customer name & hides contact/code/private files)
-- ============================================================================
create or replace function public.get_public_queue()
returns table (
  masked_name text,
  type_name text,
  status smallint,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    case
      when o.customer_name like 'ตัวอย่าง%' then o.customer_name
      else left(o.customer_name, 2) || '***'
    end as masked_name,
    o.type_name,
    o.status,
    o.created_at
  from public.orders o
  where o.status >= 0 and o.status < 4
  order by o.status desc, o.created_at desc;
$$;

revoke all on function public.get_public_queue() from public;
grant execute on function public.get_public_queue() to anon, authenticated;
