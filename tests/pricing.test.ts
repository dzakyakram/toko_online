import { describe, expect, it } from 'vitest';
import { getProductBySlug, products } from '@/data/products';
import {
  calculateTotals,
  countCartQuantity,
  formatShipping,
  generateOrderId,
  generatePaymentRef,
  totalsFromOrder,
} from '@/lib/pricing';
import type { CartItem } from '@/lib/types';

const shirt = getProductBySlug('karsa-linen-oversized-shirt')!; // Rp 349.000
const trousers = getProductBySlug('pleated-studio-trousers')!; // Rp 389.000

const twoItems: CartItem[] = [
  { productId: shirt.id, color: 'Olive Grey', size: 'M', qty: 1 },
  { productId: trousers.id, color: trousers.variants[0].color, size: 'M', qty: 1 },
];

describe('calculateTotals (PRD bagian 9 dan 15)', () => {
  it('dua item dengan KARSAFREESHIP bertotal Rp 738.000', () => {
    const totals = calculateTotals({ items: twoItems, products, voucher: 'KARSAFREESHIP' });
    expect(totals.subtotal).toBe(738000);
    expect(totals.shipping).toBe(0);
    expect(totals.total).toBe(738000);
  });

  it('tanpa voucher ongkir reguler Rp 22.000 ditambahkan', () => {
    const totals = calculateTotals({ items: twoItems, products });
    expect(totals.shipping).toBe(22000);
    expect(totals.total).toBe(738000 + 22000);
  });

  it('KARSAFREESHIP hanya menggratiskan kurir promo, kurir lain tetap berbayar', () => {
    const reguler = calculateTotals({ items: twoItems, products, courierId: 'reguler', voucher: 'KARSAFREESHIP' });
    const instant = calculateTotals({ items: twoItems, products, courierId: 'instant', voucher: 'KARSAFREESHIP' });
    expect(reguler.shipping).toBe(18000);
    expect(instant.shipping).toBe(35000);
  });

  it('KARSA10 memberi diskon 10% dari subtotal', () => {
    const totals = calculateTotals({ items: twoItems, products, voucher: 'KARSA10' });
    expect(totals.discount).toBe(73800);
    expect(totals.total).toBe(738000 - 73800 + 22000);
  });

  it('kode voucher yang salah tidak mengubah total', () => {
    const base = calculateTotals({ items: twoItems, products });
    const wrong = calculateTotals({ items: twoItems, products, voucher: 'SALAHKODE' });
    expect(wrong.total).toBe(base.total);
    expect(wrong.discount).toBe(0);
  });

  it('total berubah mengikuti jumlah item', () => {
    const items: CartItem[] = [{ ...twoItems[0], qty: 3 }];
    expect(calculateTotals({ items, products, voucher: 'KARSAFREESHIP' }).total).toBe(349000 * 3);
  });

  it('PPN 11% hanya ditampilkan (sudah termasuk), tidak menambah total', () => {
    const totals = calculateTotals({ items: twoItems, products, voucher: 'KARSAFREESHIP' });
    expect(totals.taxIncluded).toBe(Math.round(738000 - 738000 / 1.11));
    expect(totals.total).toBe(totals.subtotal - totals.discount + totals.shipping);
  });

  it('keranjang kosong menghasilkan subtotal 0', () => {
    expect(calculateTotals({ items: [], products, voucher: 'KARSAFREESHIP' }).subtotal).toBe(0);
  });

  it('item dengan productId yang tidak dikenal diabaikan', () => {
    const items: CartItem[] = [{ productId: 'tidak-ada', color: 'x', size: 'M', qty: 2 }];
    expect(calculateTotals({ items, products }).subtotal).toBe(0);
  });
});

describe('totalsFromOrder (snapshot pembayaran)', () => {
  it('memakai subtotal, ongkir, dan total tersimpan', () => {
    const totals = totalsFromOrder({ subtotal: 738000, shippingCost: 22000, total: 686200 });
    expect(totals.subtotal).toBe(738000);
    expect(totals.shipping).toBe(22000);
    expect(totals.discount).toBe(73800);
    expect(totals.total).toBe(686200);
    expect(totals.taxIncluded).toBe(Math.round(686200 - 686200 / 1.11));
  });

  it('konsisten dengan hasil perhitungan saat checkout', () => {
    const before = calculateTotals({ items: twoItems, products, voucher: 'KARSAFREESHIP' });
    const snapshot = totalsFromOrder({
      subtotal: before.subtotal,
      shippingCost: before.shipping,
      total: before.total,
    });
    expect({ ...snapshot, savings: before.savings }).toMatchObject({
      subtotal: before.subtotal,
      discount: before.discount,
      shipping: before.shipping,
      total: before.total,
    });
  });
});

describe('fungsi bantu pricing', () => {
  it('countCartQuantity menjumlahkan seluruh kuantitas', () => {
    expect(countCartQuantity([{ ...twoItems[0], qty: 2 }, { ...twoItems[1], qty: 3 }])).toBe(5);
    expect(countCartQuantity([])).toBe(0);
  });

  it('formatShipping menampilkan Gratis untuk 0', () => {
    expect(formatShipping(0)).toBe('Gratis');
    expect(formatShipping(22000)).toBe('Rp 22.000');
  });

  it('format ID pesanan KRS-DEMO-DDMMYY-XXX', () => {
    expect(generateOrderId(new Date(2026, 10, 24))).toMatch(/^KRS-DEMO-241126-[A-Z0-9]{1,3}$/);
  });

  it('format referensi pembayaran PAY-DEMO-XXXXXX', () => {
    expect(generatePaymentRef()).toMatch(/^PAY-DEMO-[A-Z0-9]{1,6}$/);
  });
});
