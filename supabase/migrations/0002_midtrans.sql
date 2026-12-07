-- Migrasi Midtrans: kolom token pembayaran dan RPC sinkronisasi status.
-- Status pesanan tetap hanya berubah lewat fungsi RPC (SECURITY DEFINER),
-- bukan lewat update langsung dari klien.

alter table public.orders add column if not exists payment_token text;
alter table public.orders add column if not exists payment_redirect_url text;

-- Simpan token Snap milik pesanan sendiri (dipanggil dari server action user).
create or replace function public.set_order_payment_token(
  p_order_id text,
  p_token text,
  p_redirect_url text default null
) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.orders
    set payment_token = p_token,
        payment_redirect_url = coalesce(p_redirect_url, payment_redirect_url)
  where id = p_order_id and user_id = auth.uid();
  if not found then
    raise exception 'Pesanan tidak ditemukan.';
  end if;
end; $$;

-- Terapkan hasil pembayaran yang sudah diverifikasi server (webhook/sync).
-- Hanya boleh dipanggil oleh service_role; lihat REVOKE di bawah.
create or replace function public.apply_payment_result(
  p_order_id text,
  p_status text,
  p_payment_ref text default null,
  p_paid_at timestamptz default null,
  p_expected_total int default null
) returns text
language plpgsql security definer set search_path = public as $$
declare
  o public.orders;
  next_status text;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then return 'tidak_ditemukan'; end if;

  if p_expected_total is not null and o.total <> p_expected_total then
    raise exception 'Nominal pembayaran tidak sesuai dengan total pesanan.';
  end if;

  next_status := case
    when p_status = 'dibayar' then 'dibayar'
    when p_status = 'kedaluwarsa' then 'kedaluwarsa'
    else null
  end;

  -- Status 'gagal'/'pending' tidak mengubah baris; pembayaran bisa dicoba lagi.
  if next_status is null then
    return o.status;
  end if;

  -- Idempoten: status final tidak diturunkan.
  if o.status = 'dibayar' then
    return 'dibayar';
  end if;
  if o.status = 'kedaluwarsa' and next_status = 'dibayar' then
    return 'kedaluwarsa';
  end if;

  update public.orders
    set status = next_status,
        paid_at = case when next_status = 'dibayar' then coalesce(p_paid_at, now()) else paid_at end,
        payment_ref = coalesce(p_payment_ref, payment_ref)
  where id = p_order_id;

  return next_status;
end; $$;

-- Fungsi baru dibuat dengan EXECUTE untuk PUBLIC secara default.
-- Cabut dulu agar tidak bisa dipanggil lewat PostgREST oleh anon/authenticated.
revoke all on function public.set_order_payment_token(text, text, text) from public, anon;
grant execute on function public.set_order_payment_token(text, text, text) to authenticated;

revoke all on function public.apply_payment_result(text, text, text, timestamptz, int) from public, anon, authenticated;
grant execute on function public.apply_payment_result(text, text, text, timestamptz, int) to service_role;

-- Simulasi lama tidak dipakai lagi. Kunci aksesnya agar tidak ada yang bisa
-- menandai pesanan lunas tanpa pembayaran nyata.
revoke all on function public.check_payment(text) from public, anon, authenticated;
