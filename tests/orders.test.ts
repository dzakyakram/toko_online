import { describe, expect, it } from 'vitest';
import { isOrderExpired, paymentDeadline, paymentWindowMs, remainingPaymentMs } from '@/lib/orders';
import type { Order } from '@/lib/types';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const createdAt = '2026-01-01T00:00:00.000Z';
const created = new Date(createdAt).getTime();

function order(
  overrides: Partial<Pick<Order, 'createdAt' | 'paymentMethod' | 'status'>> = {},
) {
  return {
    createdAt,
    paymentMethod: 'va_bca' as const,
    status: 'menunggu_pembayaran' as const,
    ...overrides,
  };
}

describe('paymentWindowMs', () => {
  it('memakai 30 menit untuk QRIS dan 24 jam untuk VA BCA / Midtrans', () => {
    expect(paymentWindowMs('qris')).toBe(30 * MINUTE);
    expect(paymentWindowMs('va_bca')).toBe(24 * HOUR);
    expect(paymentWindowMs('va_lain')).toBe(24 * HOUR);
    expect(paymentWindowMs('midtrans')).toBe(24 * HOUR);
  });
});

describe('paymentDeadline', () => {
  it('menambahkan jendela pembayaran ke waktu pesanan dibuat', () => {
    expect(paymentDeadline(order({ paymentMethod: 'qris' }))).toBe(created + 30 * MINUTE);
    expect(paymentDeadline(order({ paymentMethod: 'va_bca' }))).toBe(created + 24 * HOUR);
  });
});

describe('isOrderExpired', () => {
  it('QRIS kedaluwarsa setelah 30 menit', () => {
    const qris = order({ paymentMethod: 'qris' });
    expect(isOrderExpired(qris, created + 29 * MINUTE)).toBe(false);
    expect(isOrderExpired(qris, created + 30 * MINUTE)).toBe(true);
    expect(isOrderExpired(qris, created + 30 * MINUTE + 1)).toBe(true);
  });

  it('VA BCA dan Midtrans kedaluwarsa setelah 24 jam', () => {
    const va = order({ paymentMethod: 'va_bca' });
    expect(isOrderExpired(va, created + 23 * HOUR)).toBe(false);
    expect(isOrderExpired(va, created + 24 * HOUR + 1)).toBe(true);
    expect(isOrderExpired(order({ paymentMethod: 'midtrans' }), created + 24 * HOUR + 1)).toBe(true);
  });

  it('pesanan yang sudah dibayar tidak dihitung kedaluwarsa, status kedaluwarsa tetap kedaluwarsa', () => {
    expect(isOrderExpired(order({ status: 'dibayar' }), created + 48 * HOUR)).toBe(false);
    expect(isOrderExpired(order({ status: 'kedaluwarsa' }), created)).toBe(true);
  });

  it('mengabaikan tanggal yang tidak valid', () => {
    expect(isOrderExpired(order({ createdAt: 'bukan-tanggal' }), created)).toBe(false);
  });
});

describe('remainingPaymentMs', () => {
  it('mengembalikan sisa waktu dan tidak pernah negatif', () => {
    const qris = order({ paymentMethod: 'qris' });
    expect(remainingPaymentMs(qris, created + 10 * MINUTE)).toBe(20 * MINUTE);
    expect(remainingPaymentMs(qris, created + 31 * MINUTE)).toBe(0);
  });
});
