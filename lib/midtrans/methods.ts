import type { PaymentMethod } from '@/lib/types';

/**
 * Metode pembayaran yang boleh dipilih dari halaman KARSA.
 * Kartu debit/kredit, COD, paylater, dan e-wallet sengaja tidak diaktifkan.
 */
export type MidtransPaymentChannel = 'qris' | 'va';

/** Nilai `enabled_payments` Midtrans untuk tiap channel. */
export const MIDTRANS_ENABLED_PAYMENTS: Record<MidtransPaymentChannel, string[]> = {
  qris: ['other_qris'],
  va: ['bank_transfer'],
};

export const MIDTRANS_CHANNEL_LABELS: Record<MidtransPaymentChannel, string> = {
  qris: 'QRIS',
  va: 'Virtual Account',
};

export function isMidtransPaymentChannel(value: unknown): value is MidtransPaymentChannel {
  return value === 'qris' || value === 'va';
}

export function channelFromOrderMethod(method: PaymentMethod): MidtransPaymentChannel | null {
  if (method === 'qris') return 'qris';
  if (method === 'va_lain') return 'va';
  return null;
}

/** Petakan `payment_type` Midtrans ke pilihan metode di halaman pembayaran. */
export function channelFromPaymentType(paymentType?: string | null): MidtransPaymentChannel | null {
  if (paymentType === 'qris') return 'qris';
  // Mandiri bill payment memakai tipe echannel, tetap termasuk Virtual Account.
  if (paymentType === 'bank_transfer' || paymentType === 'echannel') return 'va';
  return null;
}
