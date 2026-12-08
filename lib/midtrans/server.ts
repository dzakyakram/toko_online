import crypto from 'node:crypto';
import {
  requireMidtransServerConfig,
  MIDTRANS_API_BASE,
  MIDTRANS_SIGNATURE_SECRET_KEY,
  MIDTRANS_SNAP_BASE,
} from '@/lib/midtrans/config';

type SnapTransaction = {
  orderId: string;
  grossAmount: number;
  customer: { name: string; email: string; phone?: string };
  items: { id: string; name: string; price: number; quantity: number }[];
  /** Batasi metode yang tampil di Snap, mis. `['other_qris']` atau `['bank_transfer']`. */
  enabledPayments?: string[];
  expiry?: { start_time: string; unit: 'minutes'; duration: number };
};

type SnapResponse = { token: string; redirect_url: string };

function authHeader(serverKey: string) {
  return `Basic ${Buffer.from(`${serverKey}:`).toString('base64')}`;
}

/** Membuat transaksi Snap. Nominal/gross_amount ditentukan server (total order). */
export async function createSnapTransaction(payload: SnapTransaction): Promise<SnapResponse> {
  const { serverKey } = requireMidtransServerConfig();
  const customerDetails: Record<string, string> = {
    first_name: payload.customer.name.slice(0, 50),
    email: payload.customer.email,
  };
  if (payload.customer.phone) customerDetails.phone = payload.customer.phone;

  const body = {
    transaction_details: {
      order_id: payload.orderId,
      gross_amount: payload.grossAmount,
    },
    credit_card: { secure: true },
    expiry: payload.expiry ?? { unit: 'hours', duration: 24 },
    customer_details: customerDetails,
    item_details: payload.items.map((item) => ({
      id: item.id.slice(0, 50),
      price: item.price,
      quantity: item.quantity,
      name: item.name.slice(0, 50),
    })),
    ...(payload.enabledPayments && payload.enabledPayments.length > 0
      ? { enabled_payments: payload.enabledPayments }
      : {}),
  };

  const res = await fetch(`${MIDTRANS_SNAP_BASE}/snap/v1/transactions`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: authHeader(serverKey),
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok || typeof data.token !== 'string') {
    const errorMessages = data.error_messages;
    const message =
      (Array.isArray(errorMessages) && typeof errorMessages[0] === 'string' && errorMessages[0]) ||
      (typeof data.message === 'string' && data.message) ||
      'Gagal membuat transaksi Midtrans.';
    throw new Error(String(message));
  }
  return { token: data.token as string, redirect_url: String(data.redirect_url ?? '') };
}

/**
 * Batalkan sesi Snap yang belum menghasilkan transaksi, supaya `order_id` bisa
 * dipakai lagi untuk metode pembayaran lain. Token yang sudah batal/kedaluwarsa
 * dianggap sukses agar alur ganti metode tetap mulus.
 */
export async function cancelSnapTransaction(token: string): Promise<void> {
  const { serverKey } = requireMidtransServerConfig();
  const res = await fetch(
    `${MIDTRANS_SNAP_BASE}/snap/v1/transactions/${encodeURIComponent(token)}/cancel`,
    {
      method: 'POST',
      headers: { Accept: 'application/json', Authorization: authHeader(serverKey) },
      cache: 'no-store',
    },
  );
  if (res.ok || res.status === 404) return;

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  const errorMessages = data.error_messages;
  const message =
    (Array.isArray(errorMessages) && typeof errorMessages[0] === 'string' && errorMessages[0]) ||
    (typeof data.message === 'string' && data.message) ||
    'Gagal membatalkan sesi pembayaran sebelumnya.';
  if (/already canceled|token not found|not found/i.test(message)) return;
  throw new Error(String(message));
}

export type MidtransStatus = {
  order_id: string;
  transaction_status: string;
  fraud_status?: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  payment_type?: string;
  transaction_id?: string;
  settlement_time?: string;
  transaction_time?: string;
};

/**
 * Verifikasi signature_key notifikasi Midtrans (SHA512).
 * Dashboard Midtrans memakai "Signature Secret Key" yang terpisah dari Server Key;
 * bila env tersebut belum diisi, fallback ke Server Key (perilaku lama).
 */
export function verifyMidtransSignature(payload: MidtransStatus): boolean {
  const { serverKey } = requireMidtransServerConfig();
  const secret = MIDTRANS_SIGNATURE_SECRET_KEY || serverKey;
  const raw = `${payload.order_id}${payload.status_code}${payload.gross_amount}${secret}`;
  const expected = crypto.createHash('sha512').update(raw).digest('hex');
  const given = payload.signature_key ?? '';
  const expectedBuffer = Buffer.from(expected, 'utf8');
  const givenBuffer = Buffer.from(given, 'utf8');
  if (expectedBuffer.length !== givenBuffer.length) return false;
  return crypto.timingSafeEqual(expectedBuffer, givenBuffer);
}

/** Ambil status transaksi langsung dari Midtrans (fallback/sinkronisasi). */
export async function fetchMidtransStatus(orderId: string): Promise<MidtransStatus> {
  const data = await fetchMidtransStatusOrNull(orderId);
  if (!data) {
    throw new Error('Transaksi Midtrans belum dibuat. Klik "Lanjutkan Pembayaran" terlebih dahulu.');
  }
  return data;
}

/** Seperti `fetchMidtransStatus`, tetapi mengembalikan null bila transaksi belum ada. */
export async function fetchMidtransStatusOrNull(orderId: string): Promise<MidtransStatus | null> {
  const { serverKey } = requireMidtransServerConfig();
  const res = await fetch(`${MIDTRANS_API_BASE}/v2/${encodeURIComponent(orderId)}/status`, {
    headers: { Accept: 'application/json', Authorization: authHeader(serverKey) },
    cache: 'no-store',
  });
  if (res.status === 404) return null;

  const data = (await res.json().catch(() => ({}))) as MidtransStatus & { status_message?: string };
  if (!res.ok) {
    throw new Error(data.status_message || 'Gagal mengambil status Midtrans.');
  }
  return data;
}

export function mapMidtransStatus(
  payload: Pick<MidtransStatus, 'transaction_status' | 'fraud_status'>,
): 'dibayar' | 'kedaluwarsa' | 'pending' | 'gagal' {
  const { transaction_status: status, fraud_status: fraud } = payload;
  if (status === 'capture') return fraud === 'accept' ? 'dibayar' : 'pending';
  if (status === 'settlement') return 'dibayar';
  if (status === 'pending') return 'pending';
  if (status === 'expire') return 'kedaluwarsa';
  if (status === 'cancel' || status === 'deny' || status === 'failure') return 'gagal';
  return 'pending';
}

/**
 * Midtrans mengirim waktu dalam zona WIB (UTC+7) tanpa offset, mis. "2026-12-07 21:24:05".
 * Ubah ke ISO UTC agar tersimpan benar di kolom timestamptz.
 */
export function midtransTimeToIso(value?: string | null): string | null {
  if (!value) return null;
  const normalized = value.trim().replace(' ', 'T');
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(normalized)) return null;
  const withOffset = /[+-]\d{2}:\d{2}$|Z$/.test(normalized) ? normalized : `${normalized}+07:00`;
  const parsed = new Date(withOffset);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}
