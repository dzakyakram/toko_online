import type { Order, PaymentMethod } from '@/lib/types';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/** Batas waktu pembayaran simulasi per metode. */
const PAYMENT_WINDOWS: Partial<Record<PaymentMethod, number>> = {
  qris: 30 * MINUTE,
  va_bca: 24 * HOUR,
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
 * waktunya sudah lewat. Status ini hanya untuk tampilan; kolom `status` di
 * database tetap `menunggu_pembayaran` karena pembayaran hanya simulasi.
 */
export function isOrderExpired(
  order: Pick<Order, 'createdAt' | 'paymentMethod' | 'status'>,
  now = Date.now(),
): boolean {
  if (order.status !== 'menunggu_pembayaran') return false;
  const deadline = paymentDeadline(order);
  if (Number.isNaN(deadline)) return false;
  return now > deadline;
}
