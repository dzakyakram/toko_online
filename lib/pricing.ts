import { COURIERS, VOUCHERS } from '@/lib/constants';
import { formatRupiah } from '@/lib/format';
import type { CartItem, Order, Product, Totals } from '@/lib/types';

export const DEFAULT_COURIER_ID = 'promo';
export const DEFAULT_SHIPPING_COST = 22000;
export const FREE_SHIPPING_THRESHOLD = 500000;

export function getProduct(productId: string, products: Product[]): Product | undefined {
  return products.find((product) => product.id === productId);
}

export function countCartQuantity(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.qty, 0);
}

export function getCourier(courierId: string) {
  return COURIERS.find((courier) => courier.id === courierId) ?? COURIERS[0];
}

/**
 * Satu-satunya sumber perhitungan harga. Dipakai keranjang, checkout,
 * pembayaran, dan konfirmasi supaya total selalu identik.
 */
export function calculateTotals({
  items,
  products,
  courierId = DEFAULT_COURIER_ID,
  voucher,
}: {
  items: CartItem[];
  products: Product[];
  courierId?: string;
  voucher?: string;
}): Totals {
  let subtotal = 0;
  let compareAtTotal = 0;

  for (const item of items) {
    const product = getProduct(item.productId, products);
    if (!product) continue;
    subtotal += product.price * item.qty;
    compareAtTotal += (product.compareAtPrice ?? product.price) * item.qty;
  }

  const shippingBase = getCourier(courierId).price;
  const voucherData = voucher ? VOUCHERS[voucher as keyof typeof VOUCHERS] : undefined;
  const discount =
    voucherData?.type === 'percent' ? Math.round(subtotal * (voucherData.value ?? 0)) : 0;
  const shipping =
    voucherData?.type === 'free_shipping' && courierId === DEFAULT_COURIER_ID ? 0 : shippingBase;
  const total = Math.max(0, subtotal - discount + shipping);

  return {
    subtotal,
    discount,
    shipping,
    packaging: 0,
    // PPN 11% sudah termasuk di harga; hanya ditampilkan, tidak ditambahkan.
    taxIncluded: Math.round(total - total / 1.11),
    total,
    savings: Math.max(0, compareAtTotal - subtotal) + discount + (shippingBase - shipping),
  };
}

/** Ringkasan pembayaran memakai angka snapshot pesanan, bukan harga produk saat ini. */
export function totalsFromOrder(order: Pick<Order, 'subtotal' | 'shippingCost' | 'total'>): Totals {
  const discount = Math.max(0, order.subtotal + order.shippingCost - order.total);
  return {
    subtotal: order.subtotal,
    discount,
    shipping: order.shippingCost,
    packaging: 0,
    taxIncluded: Math.round(order.total - order.total / 1.11),
    total: order.total,
    savings: discount,
  };
}

export function formatShipping(shipping: number): string {
  return shipping === 0 ? 'Gratis' : formatRupiah(shipping);
}

export function generateOrderId(date = new Date()): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yy = String(date.getFullYear()).slice(-2);
  const suffix = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `KRS-DEMO-${dd}${mm}${yy}-${suffix}`;
}

export function generatePaymentRef(): string {
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `PAY-DEMO-${suffix}`;
}
