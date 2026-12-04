'use server';

import { products } from '@/data/products';
import { calculateTotals, generateOrderId, getCourier, getProduct } from '@/lib/pricing';
import { addressText, mapAddress, mapCartItem, mapOrder } from '@/lib/supabase/mappers';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createOrderSchema } from '@/lib/validation';
import type { CheckResult, Order } from '@/lib/types';

async function currentUser() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Silakan masuk terlebih dahulu.');
  return { supabase, user };
}

/** Total dihitung ulang di server dari cart_items + data/products.ts; nilai dari klien tidak dipercaya. */
export async function createOrder(input: unknown): Promise<Order> {
  const parsed = createOrderSchema.parse(input);
  const { supabase, user } = await currentUser();

  const [profileResult, addressResult, cartResult] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    supabase.from('addresses').select('*').eq('id', parsed.addressId).eq('user_id', user.id).maybeSingle(),
    supabase.from('cart_items').select('*').eq('user_id', user.id),
  ]);

  if (profileResult.error) throw new Error(profileResult.error.message);
  if (addressResult.error) throw new Error(addressResult.error.message);
  if (cartResult.error) throw new Error(cartResult.error.message);
  if (!profileResult.data) throw new Error('Profil pengguna tidak ditemukan.');
  if (!addressResult.data) throw new Error('Alamat pengiriman tidak ditemukan.');

  const items = (cartResult.data ?? []).map(mapCartItem).filter((item) => getProduct(item.productId, products));
  if (items.length === 0) throw new Error('Keranjang kosong. Tambahkan produk terlebih dahulu.');

  const totals = calculateTotals({
    items,
    products,
    courierId: parsed.courierId,
    voucher: parsed.voucher,
  });
  const address = mapAddress(addressResult.data);
  const profileName = String((profileResult.data as Record<string, unknown>).full_name ?? '');
  const profilePhone = String((profileResult.data as Record<string, unknown>).phone ?? '');

  const customer = {
    name: address.recipient || profileName || (user.email ?? 'Pelanggan KARSA'),
    email: user.email ?? '',
    phone: address.phone || profilePhone,
    address: addressText(address),
    courierNote: parsed.courierNote || address.courierNote || undefined,
  };

  const id = generateOrderId();
  const orderRow = {
    id,
    user_id: user.id,
    status: 'menunggu_pembayaran',
    payment_method: parsed.paymentMethod,
    courier: getCourier(parsed.courierId).name,
    voucher: parsed.voucher ?? null,
    subtotal: totals.subtotal,
    shipping_cost: totals.shipping,
    total: totals.total,
    customer,
    check_count: 0,
  };

  const { error: orderError } = await supabase.from('orders').insert(orderRow);
  if (orderError) throw new Error(orderError.message);

  const { error: itemsError } = await supabase.from('order_items').insert(
    items.map((item) => ({
      order_id: id,
      product_id: item.productId,
      color: item.color,
      size: item.size,
      qty: item.qty,
      unit_price: getProduct(item.productId, products)!.price,
    })),
  );
  if (itemsError) throw new Error(itemsError.message);

  const { error: clearError } = await supabase.from('cart_items').delete().eq('user_id', user.id);
  if (clearError) throw new Error(clearError.message);

  const { data: savedOrder } = await supabase.from('orders').select('*').eq('id', id).maybeSingle();
  const { data: savedItems } = await supabase.from('order_items').select('*').eq('order_id', id);
  return mapOrder(savedOrder ?? orderRow, (savedItems ?? []).map(mapCartItem));
}

export async function checkPayment(orderId: string): Promise<CheckResult> {
  const { supabase } = await currentUser();
  const { data, error } = await supabase.rpc('check_payment', { p_order_id: orderId });
  if (error) throw new Error(error.message);
  const value = String(data ?? '');
  return value === 'lunas' || value === 'belum' || value === 'tidak_ditemukan'
    ? value
    : 'tidak_ditemukan';
}

export async function getOrder(orderId: string): Promise<Order | null> {
  const { supabase } = await currentUser();
  const { data: row, error } = await supabase.from('orders').select('*').eq('id', orderId).maybeSingle();
  if (error) throw new Error(error.message);
  if (!row) return null;
  const { data: itemRows, error: itemError } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', orderId);
  if (itemError) throw new Error(itemError.message);
  return mapOrder(row, (itemRows ?? []).map(mapCartItem));
}

export async function listOrders(): Promise<Order[]> {
  const { supabase } = await currentUser();
  const { data: rows, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  if (!rows || rows.length === 0) return [];

  const ids = rows.map((row) => String(row.id));
  const { data: itemRows, error: itemError } = await supabase
    .from('order_items')
    .select('*')
    .in('order_id', ids);
  if (itemError) throw new Error(itemError.message);

  return rows.map((row) =>
    mapOrder(
      row,
      (itemRows ?? [])
        .filter((item) => String(item.order_id) === String(row.id))
        .map(mapCartItem),
    ),
  );
}
