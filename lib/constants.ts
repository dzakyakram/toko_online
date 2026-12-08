import type { Category, PaymentMethod } from '@/lib/types';
import type { CheckoutPaymentMethod } from '@/lib/validation';

export const CATEGORIES: { id: Category; name: string; description: string }[] = [
  { id: 'atasan', name: 'Atasan & Kemeja', description: 'Potongan ringan untuk iklim tropis.' },
  { id: 'bawahan', name: 'Bawahan & Celana', description: 'Siluet jatuh yang nyaman seharian.' },
  { id: 'aksesoris', name: 'Aksesoris & Tas', description: 'Detail kecil yang melengkapi gaya.' },
];

export const CATEGORY_LABELS: Record<Category, string> = {
  atasan: 'Atasan & Kemeja',
  bawahan: 'Bawahan & Celana',
  luaran: 'Luaran & Jaket',
  aksesoris: 'Aksesoris & Tas',
};

export const SIZES = ['S', 'M', 'L', 'XL'];

export const COLORS = [
  { name: 'Olive Grey', hex: '#8A8D76' },
  { name: 'Natural', hex: '#D8CBB4' },
  { name: 'Terracotta', hex: '#B15B3D' },
  { name: 'Hitam', hex: '#2B2A27' },
  { name: 'Navy', hex: '#334154' },
  { name: 'Sage', hex: '#9AA891' },
  { name: 'Cream', hex: '#E9DFC9' },
  { name: 'Cokelat', hex: '#6E5844' },
];

export const COURIERS = [
  { id: 'promo', name: 'Promo Bebas Ongkir Reguler', description: 'Estimasi 2–3 hari · gratis dengan voucher', price: 22000 },
  { id: 'reguler', name: 'SiCepat / JNE Reguler', description: 'Estimasi 2–4 hari', price: 18000 },
  { id: 'instant', name: 'GoSend / GrabExpress', description: 'Estimasi 2–4 jam (dalam kota)', price: 35000 },
  { id: 'cargo', name: 'J&T Cargo', description: 'Estimasi 4–6 hari', price: 25000 },
];

export const PAYMENT_METHODS: ({
  name: string;
  description: string;
} & ({ id: CheckoutPaymentMethod; available: true } | {
  id: Exclude<PaymentMethod, CheckoutPaymentMethod>;
  available: false;
}))[] = [
  {
    id: 'qris',
    name: 'QRIS',
    description: 'Scan QR dengan aplikasi e-wallet atau mobile banking.',
    available: true,
  },
  {
    id: 'va_lain',
    name: 'Virtual Account (Semua Bank)',
    description: 'Pilih BCA, Mandiri, BNI, BRI, Permata, CIMB, atau bank lain yang tersedia.',
    available: true,
  },
  { id: 'kartu', name: 'Kartu Kredit / Debit', description: 'Pembayaran dengan kartu', available: false },
  { id: 'cod', name: 'Bayar di Tempat (COD)', description: 'Bayar saat pesanan diterima', available: false },
];

export const VOUCHERS = {
  KARSAFREESHIP: { type: 'free_shipping' as const, label: 'Gratis Ongkir' },
  KARSA10: { type: 'percent' as const, label: 'Diskon 10%', value: 0.1 },
};

export type VoucherCode = keyof typeof VOUCHERS;

export const STUDIO_ADDRESS =
  'Jl. Brigjen Katamso Gg. Lampu I No.167, Kampung Baru, Medan Maimun, Medan City, North Sumatra 20218';

/** Titik pinned di Google Maps untuk lokasi toko. */
export const STUDIO_COORDINATES = { lat: 3.5596666627475066, lng: 98.68544690616882 };
export const STUDIO_MAP_POINT = `${STUDIO_COORDINATES.lat},${STUDIO_COORDINATES.lng}`;

