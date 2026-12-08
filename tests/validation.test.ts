import { describe, expect, it } from 'vitest';
import {
  addressSchema,
  createOrderSchema,
  safeNextPath,
  signInSchema,
  signUpSchema,
} from '@/lib/validation';

describe('validasi autentikasi', () => {
  it('menerima email dan kata sandi yang valid', () => {
    expect(signInSchema.safeParse({ email: 'artika@example.com', password: 'Karsa2026' }).success).toBe(true);
  });

  it('menolak email yang tidak valid', () => {
    expect(signInSchema.safeParse({ email: 'bukan-email', password: 'Karsa2026' }).success).toBe(false);
  });

  it('menolak kata sandi tanpa angka saat daftar', () => {
    const result = signUpSchema.safeParse({
      fullName: 'Artika Wibowo',
      email: 'artika@example.com',
      phone: '081288991234',
      password: 'tanpaangka',
      confirmPassword: 'tanpaangka',
    });
    expect(result.success).toBe(false);
  });

  it('menerima nomor WhatsApp +62 dan 08', () => {
    const base = {
      fullName: 'Artika Wibowo',
      email: 'artika@example.com',
      password: 'Karsa2026',
      confirmPassword: 'Karsa2026',
    };
    expect(signUpSchema.safeParse({ ...base, phone: '081288991234' }).success).toBe(true);
    expect(signUpSchema.safeParse({ ...base, phone: '+6281288991234' }).success).toBe(true);
  });
});

describe('validasi alamat', () => {
  it('menerima alamat lengkap dengan kode pos lima digit', () => {
    const result = addressSchema.safeParse({
      label: 'Rumah',
      recipient: 'Artika Wibowo',
      phone: '081288991234',
      street: 'Jl. Kemang Raya No. 24',
      city: 'Jakarta Selatan',
      province: 'DKI Jakarta',
      postalCode: '12730',
      isPrimary: true,
    });
    expect(result.success).toBe(true);
  });

  it('menolak kode pos yang bukan lima digit', () => {
    const result = addressSchema.safeParse({
      label: 'Rumah',
      recipient: 'Artika Wibowo',
      phone: '081288991234',
      street: 'Jl. Kemang Raya No. 24',
      city: 'Jakarta Selatan',
      province: 'DKI Jakarta',
      postalCode: '1273',
    });
    expect(result.success).toBe(false);
  });
});

describe('validasi pesanan', () => {
  it('hanya menerima metode pembayaran yang tersedia', () => {
    const checkout = {
      addressId: '8f14e45f-ceea-4b7a-9f14-e45fceea7b8a',
      courierId: 'promo',
    };
    for (const paymentMethod of ['qris', 'va_lain']) {
      expect(createOrderSchema.safeParse({ ...checkout, paymentMethod }).success).toBe(true);
    }
    for (const paymentMethod of ['midtrans', 'va_bca', 'kartu', 'cod']) {
      expect(createOrderSchema.safeParse({ ...checkout, paymentMethod }).success).toBe(false);
    }
  });
});

describe('safeNextPath', () => {
  it('menerima jalur internal', () => {
    expect(safeNextPath('/checkout')).toBe('/checkout');
    expect(safeNextPath('/pesanan?tab=baru')).toBe('/pesanan?tab=baru');
  });

  it('menolak URL eksternal dan protocol-relative', () => {
    expect(safeNextPath('https://jahat.example')).toBe('/akun');
    expect(safeNextPath('//jahat.example')).toBe('/akun');
    expect(safeNextPath('/\\jahat.example')).toBe('/akun');
    expect(safeNextPath(null)).toBe('/akun');
  });
});
