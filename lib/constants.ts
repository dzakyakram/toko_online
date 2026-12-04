import type { Category, PaymentMethod } from '@/lib/types';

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

export const PAYMENT_METHODS: { id: PaymentMethod; name: string; description: string; available?: boolean }[] = [
  { id: 'va_bca', name: 'Virtual Account BCA', description: 'Transfer ke nomor VA BCA', available: true },
  { id: 'qris', name: 'QRIS', description: 'Scan QR dengan aplikasi pembayaran', available: true },
  { id: 'va_lain', name: 'Virtual Account Lainnya', description: 'Mandiri, BNI, dan BRI' },
  { id: 'kartu', name: 'Kartu Kredit / Debit', description: 'Tampilan demo saja' },
  { id: 'cod', name: 'Bayar di Tempat (COD)', description: 'Tampilan demo saja' },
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

/**
 * Kredensial akun demo yang dibuat di Supabase.
 * Dipakai hanya oleh tombol "Masuk sebagai akun demo" dan panduan setup,
 * bukan sebagai identitas pengguna tetap di aplikasi.
 */
export const DEMO_ACCOUNT = {
  name: 'Artika Wibowo',
  email: 'artika.wibowo@example.com',
  password: 'KarsaDemo2026',
  phone: '081288991234',
  address: {
    label: 'Rumah',
    street: 'Jl. Kemang Raya No. 24, RT 03/RW 05, Kel. Bangka',
    city: 'Jakarta Selatan',
    province: 'DKI Jakarta',
    postalCode: '12730',
  },
};
