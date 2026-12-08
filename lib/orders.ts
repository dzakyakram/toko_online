import type { Order, PaymentMethod } from '@/lib/types';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/** Jendela pembayaran per metode, termasuk pesanan lama. */
const PAYMENT_WINDOWS: Partial<Record<PaymentMethod, number>> = {
  midtrans: 24 * HOUR,
  qris: 30 * MINUTE,
  va_bca: 24 * HOUR,
  va_lain: 24 * HOUR,
};

/** Jendela pembayaran; metode lain memakai 24 jam sebagai fallback. */
export function paymentWindowMs(method: PaymentMethod): number {
  return PAYMENT_WINDOWS[method] ?? 24 * HOUR;
}

export function paymentDeadline(order: Pick<Order, 'createdAt' | 'paymentMethod'>): number {
  return new Date(order.createdAt).getTime() + paymentWindowMs(order.paymentMethod);
}

/** Sisa waktu dalam milidetik, tidak pernah negatif. */
export function remainingPaymentMs(
  order: Pick<Order, 'createdAt' | 'paymentMethod'>,
  now = Date.now(),
): number {
  return Math.max(0, paymentDeadline(order) - now);
}

/**
 * Pesanan dianggap kedaluwarsa bila masih menunggu pembayaran dan batas
 * waktunya sudah lewat. Status ini untuk tampilan; status final di database
 * (`kedaluwarsa`) juga bisa masuk dari webhook Midtrans.
 */
export function isOrderExpired(
  order: Pick<Order, 'createdAt' | 'paymentMethod' | 'status'>,
  now = Date.now(),
): boolean {
  if (order.status === 'kedaluwarsa') return true;
  if (order.status !== 'menunggu_pembayaran') return false;
  return remainingPaymentMs(order, now) <= 0;
}
