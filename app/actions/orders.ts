'use server';

import { products } from '@/data/products';
import { calculateTotals, generateOrderId, getCourier, getProduct } from '@/lib/pricing';
import { addressText, mapAddress, mapCartItem, mapOrder } from '@/lib/supabase/mappers';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createOrderSchema } from '@/lib/validation';
import {
  cancelSnapTransaction,
  createSnapTransaction,
  fetchMidtransStatus,
  fetchMidtransStatusOrNull,
  mapMidtransStatus,
  midtransTimeToIso,
} from '@/lib/midtrans/server';
import {
  MIDTRANS_ENABLED_PAYMENTS,
  channelFromOrderMethod,
  channelFromPaymentType,
  isMidtransPaymentChannel,
  type MidtransPaymentChannel,
} from '@/lib/midtrans/methods';
import { isOrderExpired, paymentWindowMs, remainingPaymentMs } from '@/lib/orders';
import type { Order, PaymentSyncResult } from '@/lib/types';

async function currentUser() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Silakan masuk terlebih dahulu.');
  return { supabase, user };
}

async function loadOrderOwned(supabase: ReturnType<typeof createSupabaseServerClient>, orderId: string) {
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

const INACTIVE_MIDTRANS_STATUSES = new Set(['expire', 'cancel', 'deny', 'failure']);

/**
 * Buat transaksi Midtrans Snap untuk order yang sudah ada. Nominal = total order (server).
 * Pesanan lama tanpa metode spesifik masih bisa memilih di halaman pembayaran.
 */
export async function createMidtransPayment(
  orderId: string,
  legacyChannel?: MidtransPaymentChannel,
): Promise<{ token: string; redirectUrl: string }> {
  const { supabase } = await currentUser();
  const order = await loadOrderOwned(supabase, orderId);
  if (!order) throw new Error('Pesanan tidak ditemukan.');
  if (order.status === 'dibayar') throw new Error('Pesanan ini sudah dibayar.');
  if (order.status === 'kedaluwarsa' || isOrderExpired(order)) {
    throw new Error('Batas waktu pembayaran sudah lewat. Silakan buat pesanan baru.');
  }

  const checkoutChannel = channelFromOrderMethod(order.paymentMethod);
  if (order.paymentToken && (checkoutChannel || !legacyChannel)) {
    return { token: order.paymentToken, redirectUrl: order.paymentRedirectUrl ?? '' };
  }

  const channel = checkoutChannel ?? legacyChannel;
  if (!isMidtransPaymentChannel(channel)) throw new Error('Pilih QRIS atau Virtual Account terlebih dahulu.');
  if (order.paymentToken) {
    const existing = await fetchMidtransStatusOrNull(order.id);
    if (existing && !INACTIVE_MIDTRANS_STATUSES.has(existing.transaction_status)) {
      if (channelFromPaymentType(existing.payment_type) === channel) {
        return { token: order.paymentToken, redirectUrl: order.paymentRedirectUrl ?? '' };
      }
      throw new Error('Metode pembayaran pesanan ini sudah ditetapkan. Lanjutkan pembayaran yang sudah dibuat.');
    }
    await cancelSnapTransaction(order.paymentToken);
  }

  if (checkoutChannel && remainingPaymentMs(order) < 21_000) {
    throw new Error('Waktu tersisa tidak cukup untuk memulai pembayaran. Silakan buat pesanan baru.');
  }

  // Kirim satu baris item agar gross_amount selalu persis sama dengan total order (sumber kebenaran).
  const snap = await createSnapTransaction({
    orderId: order.id,
    grossAmount: order.total,
    customer: { name: order.customer.name, email: order.customer.email, phone: order.customer.phone },
    items: [
      {
        id: order.id,
        name: `Pesanan KARSA (${order.items.reduce((a, i) => a + i.qty, 0)} item)`,
        price: order.total,
        quantity: 1,
      },
    ],
    enabledPayments: MIDTRANS_ENABLED_PAYMENTS[channel],
    ...(checkoutChannel && {
      expiry: {
        start_time: `${new Date(order.createdAt).toISOString().slice(0, 19).replace('T', ' ')} +0000`,
        unit: 'minutes',
        duration: paymentWindowMs(order.paymentMethod) / 60_000,
      },
    }),
  });

  const { error } = await supabase.rpc('set_order_payment_token', {
    p_order_id: order.id,
    p_token: snap.token,
    p_redirect_url: snap.redirect_url,
  });
  if (error) throw new Error(error.message);
  return { token: snap.token, redirectUrl: snap.redirect_url };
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

/** Sinkronkan status dari Midtrans (server-side) lalu terapkan lewat RPC. */
export async function syncPaymentStatus(orderId: string): Promise<PaymentSyncResult> {
  const { supabase } = await currentUser();
  const order = await loadOrderOwned(supabase, orderId);
  if (!order) return 'tidak_ditemukan';
  if (order.status === 'dibayar') return 'dibayar';
  if (order.status === 'kedaluwarsa') return 'kedaluwarsa';

  const status = await fetchMidtransStatus(orderId);
  const gross = Math.round(Number(status.gross_amount));
  if (!Number.isFinite(gross) || gross !== order.total) {
    throw new Error('Nominal pembayaran dari Midtrans tidak sesuai dengan total pesanan.');
  }
  const mapped = mapMidtransStatus(status);
  if (mapped === 'pending' || mapped === 'gagal') return mapped === 'gagal' ? 'gagal' : 'menunggu_pembayaran';

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.rpc('apply_payment_result', {
    p_order_id: orderId,
    p_status: mapped,
    p_payment_ref: status.transaction_id ?? null,
    p_paid_at: midtransTimeToIso(status.settlement_time ?? status.transaction_time),
    p_expected_total: order.total,
  });
  if (error) throw new Error(error.message);
  const value = String(data ?? '');
  if (value === 'dibayar') return 'dibayar';
  if (value === 'kedaluwarsa') return 'kedaluwarsa';
  return 'menunggu_pembayaran';
}

export async function getOrder(orderId: string): Promise<Order | null> {
  const { supabase } = await currentUser();
  return loadOrderOwned(supabase, orderId);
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

