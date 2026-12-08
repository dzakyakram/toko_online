import { z } from 'zod';

export const signInSchema = z.object({
  email: z.string().trim().email('Masukkan alamat email yang valid.'),
  password: z.string().min(8, 'Kata sandi minimal 8 karakter.'),
});

export const signUpSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Nama minimal 2 karakter.')
    .max(60, 'Nama maksimal 60 karakter.'),
  email: z.string().trim().email('Masukkan alamat email yang valid.'),
  phone: z
    .string()
    .trim()
    .regex(/^(\+62|08)[0-9]{7,11}$/, 'Nomor WhatsApp harus diawali +62 atau 08, 9–13 digit.'),
  password: z
    .string()
    .min(8, 'Kata sandi minimal 8 karakter.')
    .regex(/[a-zA-Z]/, 'Kata sandi harus memuat huruf.')
    .regex(/[0-9]/, 'Kata sandi harus memuat angka.'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Konfirmasi kata sandi tidak sama.',
  path: ['confirmPassword'],
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Nama minimal 2 karakter.').max(60, 'Nama maksimal 60 karakter.'),
  phone: z
    .string()
    .trim()
    .regex(/^(\+62|08)[0-9]{7,11}$/, 'Nomor WhatsApp harus diawali +62 atau 08, 9–13 digit.'),
});

export const addressSchema = z.object({
  label: z.string().trim().min(2, 'Label alamat minimal 2 karakter.'),
  recipient: z.string().trim().min(2, 'Nama penerima minimal 2 karakter.'),
  phone: z
    .string()
    .trim()
    .regex(/^(\+62|08)[0-9]{7,11}$/, 'Nomor WhatsApp harus diawali +62 atau 08, 9–13 digit.'),
  street: z.string().trim().min(5, 'Alamat jalan minimal 5 karakter.'),
  city: z.string().trim().min(2, 'Kota wajib diisi.'),
  province: z.string().trim().min(2, 'Provinsi wajib diisi.'),
  postalCode: z.string().trim().regex(/^[0-9]{5}$/, 'Kode pos harus 5 digit.'),
  courierNote: z.string().trim().max(200, 'Catatan kurir maksimal 200 karakter.').optional(),
  isPrimary: z.boolean().optional(),
});

const checkoutPaymentSchema = z.enum(['qris', 'va_lain']);
export type CheckoutPaymentMethod = z.infer<typeof checkoutPaymentSchema>;

export const createOrderSchema = z.object({
  addressId: z.string().uuid('Pilih alamat pengiriman terlebih dahulu.'),
  courierId: z.string().min(1, 'Pilih kurir terlebih dahulu.'),
  paymentMethod: checkoutPaymentSchema,
  voucher: z.string().optional(),
  courierNote: z.string().trim().max(200, 'Catatan kurir maksimal 200 karakter.').optional(),
});

/** ?next= hanya boleh berupa jalur internal, bukan //host atau URL absolut. */
export function safeNextPath(value: string | null | undefined, fallback = '/akun') {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return fallback;
  }
  return value;
}

export function firstZodError(error: z.ZodError) {
  return error.issues[0]?.message ?? 'Data yang kamu masukkan tidak valid.';
}
