export const MIDTRANS_SERVER_KEY = process.env.MIDTRANS_SERVER_KEY?.trim() ?? '';
/**
 * Dashboard Midtrans (sandbox & production) memisahkan "Signature Secret Key"
 * dari Server Key. Bila tersedia, pakai nilai ini untuk verifikasi signature.
 * Bila tidak, webhook akan memverifikasi lewat Status API (lihat route notify).
 */
export const MIDTRANS_SIGNATURE_SECRET_KEY = process.env.MIDTRANS_SIGNATURE_SECRET_KEY?.trim() ?? '';
export const MIDTRANS_CLIENT_KEY = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY?.trim() ?? '';
export const MIDTRANS_IS_PRODUCTION = process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === 'true';

/** Snap JS URL mengikuti mode sandbox/production. */
export const MIDTRANS_SNAP_JS = MIDTRANS_IS_PRODUCTION
  ? 'https://app.midtrans.com/snap/snap.js'
  : 'https://app.sandbox.midtrans.com/snap/snap.js';

export const MIDTRANS_API_BASE = MIDTRANS_IS_PRODUCTION
  ? 'https://api.midtrans.com'
  : 'https://api.sandbox.midtrans.com';

/** Snap (popup/redirection) memakai host app.*, berbeda dari Core API host api.*. */
export const MIDTRANS_SNAP_BASE = MIDTRANS_IS_PRODUCTION
  ? 'https://app.midtrans.com'
  : 'https://app.sandbox.midtrans.com';

export function isMidtransConfigured() {
  return Boolean(MIDTRANS_SERVER_KEY && MIDTRANS_CLIENT_KEY);
}

export function requireMidtransServerConfig() {
  if (!MIDTRANS_SERVER_KEY || !MIDTRANS_CLIENT_KEY) {
    throw new Error(
      'Midtrans belum dikonfigurasi. Isi MIDTRANS_SERVER_KEY dan NEXT_PUBLIC_MIDTRANS_CLIENT_KEY di .env.local.',
    );
  }
  return {
    serverKey: MIDTRANS_SERVER_KEY,
    clientKey: MIDTRANS_CLIENT_KEY,
    isProduction: MIDTRANS_IS_PRODUCTION,
  };
}
