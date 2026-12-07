export type Category = 'atasan' | 'bawahan' | 'luaran' | 'aksesoris';

export type ProductVariant = {
  color: string;
  hex: string;
  sizes: { size: string; stock: number }[];
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  sku: string;
  category: Category;
  material: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  sold: number;
  labels: string[];
  images: string[];
  description: string;
  series: string;
  variants: ProductVariant[];
};

export type CartItem = {
  productId: string;
  color: string;
  size: string;
  qty: number;
};

export type PaymentMethod = 'va_bca' | 'qris' | 'va_lain' | 'kartu' | 'cod' | 'midtrans';

export type OrderStatus = 'menunggu_pembayaran' | 'dibayar' | 'kedaluwarsa';

export type Order = {
  id: string;
  userId?: string;
  createdAt: string;
  status: OrderStatus;
  items: CartItem[];
  voucher?: string;
  courier: string;
  shippingCost: number;
  paymentMethod: PaymentMethod;
  subtotal: number;
  total: number;
  paidAt?: string;
  paymentRef?: string;
  checkCount: number;
  paymentToken?: string;
  paymentRedirectUrl?: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    courierNote?: string;
  };
};

export type Totals = {
  subtotal: number;
  discount: number;
  shipping: number;
  packaging: number;
  taxIncluded: number;
  total: number;
  savings: number;
};

export type Profile = {
  id: string;
  fullName: string;
  phone: string | null;
  createdAt: string;
};

export type Address = {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  postalCode: string;
  courierNote?: string;
  isPrimary: boolean;
};

export type AccountData = {
  profile: Profile | null;
  addresses: Address[];
  cart: CartItem[];
  wishlist: string[];
};

export type PaymentSyncResult = 'dibayar' | 'menunggu_pembayaran' | 'kedaluwarsa' | 'gagal' | 'tidak_ditemukan';
