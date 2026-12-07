import type { Address, CartItem, Order, OrderStatus, PaymentMethod, Profile } from '@/lib/types';

type Row = Record<string, unknown>;

const text = (value: unknown) => (typeof value === 'string' ? value : '');
const optionalText = (value: unknown) => (typeof value === 'string' && value.length > 0 ? value : undefined);
const number = (value: unknown) => (typeof value === 'number' ? value : Number(value ?? 0));
const boolean = (value: unknown) => value === true;

export function mapProfile(row: Row | null): Profile | null {
  if (!row) return null;
  return {
    id: text(row.id),
    fullName: text(row.full_name),
    phone: optionalText(row.phone) ?? null,
    createdAt: text(row.created_at),
  };
}

export function mapAddress(row: Row): Address {
  return {
    id: text(row.id),
    label: text(row.label),
    recipient: text(row.recipient),
    phone: text(row.phone),
    street: text(row.street),
    city: text(row.city),
    province: text(row.province),
    postalCode: text(row.postal_code),
    courierNote: optionalText(row.courier_note),
    isPrimary: boolean(row.is_primary),
  };
}

export function addressText(address: Address | null | undefined) {
  if (!address) return '';
  return [address.street, address.city, address.province, address.postalCode].filter(Boolean).join(', ');
}

export function mapCartItem(row: Row): CartItem {
  return {
    productId: text(row.product_id),
    color: text(row.color),
    size: text(row.size),
    qty: number(row.qty),
  };
}

export function mapOrder(row: Row, items: CartItem[]): Order {
  const customer = (row.customer ?? {}) as Row;
  return {
    id: text(row.id),
    userId: optionalText(row.user_id),
    createdAt: text(row.created_at),
    status: text(row.status) as OrderStatus,
    items,
    voucher: optionalText(row.voucher),
    courier: text(row.courier),
    shippingCost: number(row.shipping_cost),
    paymentMethod: text(row.payment_method) as PaymentMethod,
    subtotal: number(row.subtotal),
    total: number(row.total),
    paidAt: optionalText(row.paid_at),
    paymentRef: optionalText(row.payment_ref),
    checkCount: number(row.check_count),
    paymentToken: optionalText(row.payment_token),
    paymentRedirectUrl: optionalText(row.payment_redirect_url),
    customer: {
      name: text(customer.name),
      email: text(customer.email),
      phone: text(customer.phone),
      address: text(customer.address),
      courierNote: optionalText(customer.courierNote ?? customer.courier_note),
    },
  };
}
