-- Migrasi awal KARSA — skema akun, alamat, keranjang, wishlist, dan pesanan.
-- Sesuai Rancangan-Fitur-Login-KARSA.md bagian 6.1–6.4.

-- ============================================================================
-- 6.1 Skema database: tabel-tabel publik
-- ============================================================================

-- Profil pengguna, satu baris per akun auth.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  created_at timestamptz not null default now()
);

-- Daftar alamat pengiriman milik pengguna.
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  recipient text not null,
  phone text not null,
  street text not null,
  city text not null,
  province text not null,
  postal_code char(5) not null,
  courier_note text,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

-- Keranjang belanja per akun; kombinasi produk, warna, dan ukuran unik.
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  color text not null,
  size text not null,
  qty int not null check (qty > 0),
  unique (user_id, product_id, color, size)
);

-- Wishlist per akun.
create table if not exists public.wishlist_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  primary key (user_id, product_id)
);

-- Pesanan beserta snapshot data pelanggan dan status pembayaran.
create table if not exists public.orders (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'menunggu_pembayaran'
    check (status in ('menunggu_pembayaran', 'dibayar', 'kedaluwarsa')),
  payment_method text not null,
  courier text not null,
  voucher text,
  subtotal int not null,
  shipping_cost int not null,
  total int not null,
  customer jsonb not null,
  check_count int not null default 0,
  payment_ref text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- Baris produk di dalam pesanan.
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(id) on delete cascade,
  product_id text not null,
  color text not null,
  size text not null,
  qty int not null,
  unit_price int not null
);

-- ============================================================================
-- 6.2 Profil otomatis saat daftar
-- ============================================================================

-- Buat profil baru setiap kali akun auth.users ditambahkan.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'full_name', ''),
          new.raw_user_meta_data->>'phone');
  return new;
end; $$;

-- Pasang kembali trigger agar migrasi dapat dijalankan ulang.
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- 6.3 Row Level Security
-- ============================================================================

-- Aktifkan RLS pada seluruh tabel publik.
alter table public.profiles       enable row level security;
alter table public.addresses      enable row level security;
alter table public.cart_items     enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;

-- Pengguna hanya mengakses profilnya sendiri.
drop policy if exists "profil sendiri" on public.profiles;
create policy "profil sendiri" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- Pengguna hanya mengakses alamatnya sendiri.
drop policy if exists "alamat sendiri" on public.addresses;
create policy "alamat sendiri" on public.addresses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Pengguna hanya mengakses keranjangnya sendiri.
drop policy if exists "keranjang sendiri" on public.cart_items;
create policy "keranjang sendiri" on public.cart_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Pengguna hanya mengakses wishlistnya sendiri.
drop policy if exists "wishlist sendiri" on public.wishlist_items;
create policy "wishlist sendiri" on public.wishlist_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Pesanan hanya bisa dilihat dan dibuat oleh pemiliknya; sengaja tanpa kebijakan update.
drop policy if exists "lihat pesanan sendiri" on public.orders;
create policy "lihat pesanan sendiri" on public.orders
  for select using (auth.uid() = user_id);

drop policy if exists "buat pesanan sendiri" on public.orders;
create policy "buat pesanan sendiri" on public.orders
  for insert with check (auth.uid() = user_id);

-- Item pesanan hanya bisa dilihat dan dibuat jika pesanannya milik pengguna.
drop policy if exists "lihat item pesanan sendiri" on public.order_items;
create policy "lihat item pesanan sendiri" on public.order_items
  for select using (exists (
    select 1 from public.orders o
    where o.id = order_id and o.user_id = auth.uid()));

drop policy if exists "buat item pesanan sendiri" on public.order_items;
create policy "buat item pesanan sendiri" on public.order_items
  for insert with check (exists (
    select 1 from public.orders o
    where o.id = order_id and o.user_id = auth.uid()));

-- ============================================================================
-- 6.4 Simulasi pembayaran lewat fungsi
-- ============================================================================

-- Cek pembayaran: klik pertama "belum", klik kedua "lunas" beserta bukti bayar.
create or replace function public.check_payment(p_order_id text) returns text
language plpgsql security definer set search_path = public as $$
declare o public.orders;
begin
  select * into o from public.orders
    where id = p_order_id and user_id = auth.uid();
  if not found then return 'tidak_ditemukan'; end if;
  if o.status = 'dibayar' then return 'lunas'; end if;
  if o.check_count + 1 >= 2 then
    update public.orders
      set check_count = check_count + 1, status = 'dibayar',
          paid_at = now(), payment_ref = 'PAY-DEMO-' || upper(substr(md5(random()::text), 1, 6))
      where id = p_order_id;
    return 'lunas';
  end if;
  update public.orders set check_count = check_count + 1 where id = p_order_id;
  return 'belum';
end; $$;

-- Izinkan klien memanggil fungsi tersebut lewat RPC Supabase.
grant execute on function public.check_payment(text) to authenticated;

-- ============================================================================
-- 6.5 Hak akses tabel untuk peran authenticated
-- ============================================================================

-- RLS membatasi baris yang boleh diakses; GRANT membuka akses tabel dasarnya.
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.addresses to authenticated;
grant select, insert, update, delete on public.cart_items to authenticated;
grant select, insert, update, delete on public.wishlist_items to authenticated;
grant select, insert on public.orders to authenticated;
grant select, insert on public.order_items to authenticated;
