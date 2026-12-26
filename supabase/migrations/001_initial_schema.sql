-- =============================================================================
-- Ayurvedic E-Commerce Store - Complete Production Schema (Supabase Postgres)
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Helper: Updated-at trigger & Admin check
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 2. Profiles (extends auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  email text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 3. Site Settings (singleton row id = 1)
-- -----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  brand_name text not null default 'SRI VISHNU AYURVEDIC HEALTH CARE',
  logo_url text default '/logo.jpeg',
  round_logo_url text default '/logo-round.jpeg',
  use_image_logo boolean not null default true,
  whatsapp_number text not null default '919494049060',
  announcement_text text not null default 'Free shipping on orders above Rs. 799 | Authentic Ayurvedic Formulations',
  announcement_enabled boolean not null default true,
  free_shipping_threshold numeric(10, 2) not null default 799,
  default_shipping_fee numeric(10, 2) not null default 60,
  primary_color text not null default '#9CAF88',
  accent_color text not null default '#5F7A4F',
  header_color text not null default '#3F5238',
  warm_accent_color text not null default '#C98A3D',
  show_best_sellers boolean not null default true,
  show_new_arrivals boolean not null default true,
  show_concern_section boolean not null default true,
  show_dosha_section boolean not null default true,
  show_doctor_strip boolean not null default true,
  doctor_name text not null default 'Our Ayurvedic Team',
  doctor_qualifications text not null default 'Traditional Care & Customer Support',
  doctor_bio text not null default 'Practicing classical Ayurveda with a focus on individualized Prakriti assessment, authentic herbal formulations, and sustainable daily regimen guidance.',
  doctor_image_url text,
  clinic_address text not null default 'Clinic Address Line 1, City, State - PIN',
  clinic_email text not null default 'clinic@example.com',
  clinic_hours text not null default 'Mon - Sat: 9:30 AM - 7:00 PM',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Categories (with sub-category support), Taxonomy & Custom Filter Attributes
-- -----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  parent_id uuid references public.categories(id) on delete set null,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.health_concerns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  display_order integer not null default 0,
  is_active boolean not null default true
);

create table if not exists public.doshas (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  display_order integer not null default 0,
  is_active boolean not null default true
);

create table if not exists public.product_forms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  display_order integer not null default 0,
  is_active boolean not null default true
);

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  is_active boolean not null default true
);

-- Dynamic Custom Filter Attributes (Admin can add any filter type + values + category scope)
create table if not exists public.filter_attributes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.filter_attribute_values (
  id uuid primary key default gen_random_uuid(),
  attribute_id uuid not null references public.filter_attributes(id) on delete cascade,
  value text not null,
  slug text not null,
  display_order integer not null default 0,
  unique (attribute_id, slug)
);

create table if not exists public.filter_attribute_categories (
  attribute_id uuid not null references public.filter_attributes(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (attribute_id, category_id)
);

-- -----------------------------------------------------------------------------
-- 5. Products, Variants & Images
-- -----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  short_description text,
  description text,
  ingredients text,
  dosage_usage text,
  benefits text,
  precautions text,
  gst_percent numeric(5, 2) not null default 12 check (gst_percent >= 0 and gst_percent <= 28),
  tags text[] not null default '{}',
  category_id uuid references public.categories(id) on delete set null,
  brand_id uuid references public.brands(id) on delete set null,
  form_id uuid references public.product_forms(id) on delete set null,
  is_featured boolean not null default false,
  is_best_seller boolean not null default false,
  is_new_arrival boolean not null default false,
  is_active boolean not null default true,
  avg_rating numeric(3, 2) not null default 0,
  review_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  label text not null,
  sku text unique,
  price numeric(10, 2) not null check (price >= 0),
  mrp numeric(10, 2) not null check (mrp >= 0),
  stock integer not null default 0 check (stock >= 0),
  weight_grams integer not null default 100 check (weight_grams >= 0),
  is_default boolean not null default false,
  display_order integer not null default 0,
  is_active boolean not null default true
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt_text text,
  display_order integer not null default 0
);

create table if not exists public.product_health_concerns (
  product_id uuid not null references public.products(id) on delete cascade,
  concern_id uuid not null references public.health_concerns(id) on delete cascade,
  primary key (product_id, concern_id)
);

create table if not exists public.product_doshas (
  product_id uuid not null references public.products(id) on delete cascade,
  dosha_id uuid not null references public.doshas(id) on delete cascade,
  primary key (product_id, dosha_id)
);

create table if not exists public.product_filter_values (
  product_id uuid not null references public.products(id) on delete cascade,
  value_id uuid not null references public.filter_attribute_values(id) on delete cascade,
  primary key (product_id, value_id)
);

-- -----------------------------------------------------------------------------
-- 6. Banners (Home Carousel)
-- -----------------------------------------------------------------------------
create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  cta_label text default 'Shop Now',
  cta_href text default '/products',
  image_url text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 7. Reviews, Wishlists & Addresses
-- -----------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  author_name text not null,
  rating integer not null check (rating between 1 and 5),
  title text,
  comment text not null,
  is_verified_purchase boolean not null default false,
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.refresh_product_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_product_id uuid;
begin
  target_product_id := coalesce(new.product_id, old.product_id);
  update public.products p
  set
    avg_rating = coalesce((
      select round(avg(r.rating)::numeric, 2)
      from public.reviews r
      where r.product_id = target_product_id and r.is_approved = true
    ), 0),
    review_count = (
      select count(*)
      from public.reviews r
      where r.product_id = target_product_id and r.is_approved = true
    )
  where p.id = target_product_id;
  return null;
end;
$$;

drop trigger if exists trg_reviews_refresh_rating on public.reviews;
create trigger trg_reviews_refresh_rating
  after insert or update or delete on public.reviews
  for each row execute function public.refresh_product_rating();

create table if not exists public.wishlists (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  address_line text not null,
  pincode text not null,
  city text not null,
  state text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 8. Coupons, Pincodes & Shipping Rules
-- -----------------------------------------------------------------------------
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('percent', 'flat')),
  discount_value numeric(10, 2) not null check (discount_value > 0),
  min_order_amount numeric(10, 2) not null default 0,
  max_discount_amount numeric(10, 2),
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.serviceable_pincodes (
  pincode text primary key,
  city text,
  state text,
  estimated_days integer not null default 4,
  shipping_override numeric(10, 2),
  is_serviceable boolean not null default true
);

create table if not exists public.shipping_rules (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  rule_type text not null check (rule_type in ('amount', 'weight', 'pincode_prefix')),
  min_value numeric(10, 2) not null default 0,
  max_value numeric(10, 2),
  pincode_prefix text,
  shipping_fee numeric(10, 2) not null default 60,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 9. Orders & Order Items (WhatsApp Manual Order Flow + Courier/Payment/Invoice)
-- -----------------------------------------------------------------------------
create sequence if not exists public.order_number_seq start 1;

create or replace function public.generate_order_number()
returns text
language plpgsql
as $$
declare
  seq_val bigint;
  yr text;
begin
  seq_val := nextval('public.order_number_seq');
  yr := to_char(now(), 'YYYY');
  return 'ORD-' || yr || '-' || lpad(seq_val::text, 4, '0');
end;
$$;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default public.generate_order_number(),
  user_id uuid references auth.users(id) on delete set null,
  status text not null default 'Pending - WhatsApp' check (
    status in (
      'Pending - WhatsApp',
      'Confirmed',
      'Payment Received',
      'Packed',
      'Shipped',
      'Delivered',
      'Cancelled',
      'Returned'
    )
  ),
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  address text not null,
  pincode text not null,
  city text not null,
  state text not null,
  notes text,
  internal_notes text,
  payment_method text check (payment_method in ('UPI', 'Bank transfer', 'COD', 'Cash')),
  courier_name text,
  tracking_id text,
  coupon_code text,
  subtotal numeric(10, 2) not null,
  discount_amount numeric(10, 2) not null default 0,
  shipping_amount numeric(10, 2) not null default 0,
  total numeric(10, 2) not null,
  stock_deducted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  variant_label text not null,
  sku text,
  gst_percent numeric(5, 2) not null default 12,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null,
  line_total numeric(10, 2) not null
);

-- Reduce stock ONLY when an order transitions to 'Confirmed' (or 'Payment Received' if confirmed directly)
create or replace function public.handle_order_confirmation_stock()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status in ('Confirmed', 'Payment Received')
     and old.status = 'Pending - WhatsApp'
     and new.stock_deducted = false then
    update public.product_variants pv
    set stock = greatest(0, pv.stock - oi.quantity)
    from public.order_items oi
    where oi.order_id = new.id
      and oi.variant_id = pv.id;

    new.stock_deducted := true;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_orders_deduct_stock on public.orders;
create trigger trg_orders_deduct_stock
  before update on public.orders
  for each row execute function public.handle_order_confirmation_stock();

-- -----------------------------------------------------------------------------
-- 10. Consultations & Static Pages
-- -----------------------------------------------------------------------------
create table if not exists public.consultation_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  patient_name text not null,
  phone text not null,
  email text,
  health_concern text not null,
  preferred_time text not null,
  notes text,
  status text not null default 'Pending' check (status in ('Pending', 'Scheduled', 'Completed', 'Cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.static_pages (
  slug text primary key,
  title text not null,
  content text not null,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_static_pages_updated_at on public.static_pages;
create trigger trg_static_pages_updated_at
  before update on public.static_pages
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 11. Indexes
-- -----------------------------------------------------------------------------
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_active on public.products(is_active);
create index if not exists idx_variants_product on public.product_variants(product_id);
create index if not exists idx_reviews_product on public.reviews(product_id);
create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_number on public.orders(order_number);
create index if not exists idx_orders_status on public.orders(status);

-- -----------------------------------------------------------------------------
-- 12. Row Level Security (RLS)
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.categories enable row level security;
alter table public.health_concerns enable row level security;
alter table public.doshas enable row level security;
alter table public.product_forms enable row level security;
alter table public.brands enable row level security;
alter table public.filter_attributes enable row level security;
alter table public.filter_attribute_values enable row level security;
alter table public.filter_attribute_categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.product_health_concerns enable row level security;
alter table public.product_doshas enable row level security;
alter table public.product_filter_values enable row level security;
alter table public.banners enable row level security;
alter table public.reviews enable row level security;
alter table public.wishlists enable row level security;
alter table public.addresses enable row level security;
alter table public.coupons enable row level security;
alter table public.serviceable_pincodes enable row level security;
alter table public.shipping_rules enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.consultation_requests enable row level security;
alter table public.static_pages enable row level security;

-- Public read access for storefront data
create policy "Public read site_settings" on public.site_settings for select using (true);
create policy "Public read categories" on public.categories for select using (is_active = true or public.is_admin());
create policy "Public read health_concerns" on public.health_concerns for select using (is_active = true or public.is_admin());
create policy "Public read doshas" on public.doshas for select using (is_active = true or public.is_admin());
create policy "Public read product_forms" on public.product_forms for select using (is_active = true or public.is_admin());
create policy "Public read brands" on public.brands for select using (is_active = true or public.is_admin());
create policy "Public read filter_attributes" on public.filter_attributes for select using (is_active = true or public.is_admin());
create policy "Public read filter_attribute_values" on public.filter_attribute_values for select using (true);
create policy "Public read filter_attribute_categories" on public.filter_attribute_categories for select using (true);
create policy "Public read products" on public.products for select using (is_active = true or public.is_admin());
create policy "Public read product_variants" on public.product_variants for select using (is_active = true or public.is_admin());
create policy "Public read product_images" on public.product_images for select using (true);
create policy "Public read product_health_concerns" on public.product_health_concerns for select using (true);
create policy "Public read product_doshas" on public.product_doshas for select using (true);
create policy "Public read product_filter_values" on public.product_filter_values for select using (true);
create policy "Public read banners" on public.banners for select using (is_active = true or public.is_admin());
create policy "Public read approved reviews" on public.reviews for select using (is_approved = true or public.is_admin());
create policy "Public read active coupons" on public.coupons for select using (is_active = true or public.is_admin());
create policy "Public read serviceable_pincodes" on public.serviceable_pincodes for select using (true);
create policy "Public read shipping_rules" on public.shipping_rules for select using (is_active = true or public.is_admin());
create policy "Public read static_pages" on public.static_pages for select using (true);

-- Customer self-service policies
create policy "Users view own profile" on public.profiles for select using (auth.uid() = id or public.is_admin());
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage own wishlist" on public.wishlists for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own addresses" on public.addresses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Authenticated users insert reviews" on public.reviews for insert with check (auth.uid() = user_id);
create policy "Users update own reviews" on public.reviews for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Orders: guests or signed-in users can place orders; signed-in users see their own orders
create policy "Anyone can create orders" on public.orders for insert with check (user_id is null or auth.uid() = user_id);
create policy "Users view own orders" on public.orders for select using (auth.uid() = user_id or public.is_admin());

create policy "Anyone can insert order items" on public.order_items for insert with check (true);
create policy "Users view own order items" on public.order_items for select using (
  exists (
    select 1 from public.orders o
    where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
  )
);

-- Consultation requests
create policy "Anyone can submit consultation" on public.consultation_requests for insert with check (user_id is null or auth.uid() = user_id);
create policy "Users view own consultations" on public.consultation_requests for select using (auth.uid() = user_id or public.is_admin());

-- Admin full management policies
create policy "Admin manage site_settings" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage health_concerns" on public.health_concerns for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage doshas" on public.doshas for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage product_forms" on public.product_forms for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage brands" on public.brands for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage filter_attributes" on public.filter_attributes for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage filter_attribute_values" on public.filter_attribute_values for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage filter_attribute_categories" on public.filter_attribute_categories for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage products" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage product_variants" on public.product_variants for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage product_images" on public.product_images for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage product_health_concerns" on public.product_health_concerns for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage product_doshas" on public.product_doshas for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage product_filter_values" on public.product_filter_values for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage banners" on public.banners for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage reviews" on public.reviews for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage coupons" on public.coupons for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage pincodes" on public.serviceable_pincodes for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage shipping_rules" on public.shipping_rules for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage orders" on public.orders for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage consultations" on public.consultation_requests for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage static_pages" on public.static_pages for all using (public.is_admin()) with check (public.is_admin());

-- Storage bucket for product images & banners
insert into storage.buckets (id, name, public)
values ('store-media', 'store-media', true)
on conflict (id) do nothing;

drop policy if exists "Public read store-media" on storage.objects;
create policy "Public read store-media"
  on storage.objects for select
  using (bucket_id = 'store-media');

drop policy if exists "Admin upload store-media" on storage.objects;
create policy "Admin upload store-media"
  on storage.objects for insert
  with check (bucket_id = 'store-media' and public.is_admin());

drop policy if exists "Admin delete store-media" on storage.objects;
create policy "Admin delete store-media"
  on storage.objects for delete
  using (bucket_id = 'store-media' and public.is_admin());
